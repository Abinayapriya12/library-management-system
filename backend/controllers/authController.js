const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { isSmtpConfigured, sendPasswordResetEmail } = require('../config/mailer');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validatePassword(password) {
  if (!password || typeof password !== 'string') {
    return 'Password is required.';
  }
  if (password.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must contain at least one letter and one number.';
  }
  return null;
}

function validateRegistrationInput({ username, email, password }) {
  if (!username || typeof username !== 'string' || username.trim() === '') {
    return { error: 'Username is required.' };
  }
  if (username.trim().length < 3 || username.trim().length > 100) {
    return { error: 'Username must be between 3 and 100 characters.' };
  }

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return { error: 'Please provide a valid email address.' };
  }

  const passwordError = validatePassword(password);
  if (passwordError) {
    return { error: passwordError };
  }

  return {
    data: {
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password,
    },
  };
}

async function createUserRecord({ username, email, password, role }) {
  const existing = await pool.query(
    'SELECT id FROM users WHERE email = $1',
    [email]
  );

  if (existing.rows.length > 0) {
    return { status: 409, error: 'Email is already registered.' };
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `INSERT INTO users (username, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, username, email, role, created_at`,
    [username, email, hashedPassword, role]
  );

  return { status: 201, user: result.rows[0] };
}

// POST /api/auth/register - Public registration (Student accounts only)
async function register(req, res) {
  if (req.body.role && req.body.role !== 'Student') {
    return res.status(403).json({
      message:
        'Public registration allows Student accounts only. Admin accounts must be created by an authorized Admin.',
    });
  }

  const validation = validateRegistrationInput(req.body);
  if (validation.error) {
    return res.status(400).json({ message: validation.error });
  }

  try {
    const result = await createUserRecord({
      ...validation.data,
      role: 'Student',
    });

    if (result.error) {
      return res.status(result.status).json({ message: result.error });
    }

    return res.status(201).json({
      message: 'Student account registered successfully.',
      user: result.user,
    });
  } catch (err) {
    console.error('Error registering user:', err);
    return res.status(500).json({ message: 'Server error during registration.' });
  }
}

// GET /api/auth/admin-exists - Check if an Admin account already exists
async function checkAdminExists(req, res) {
  try {
    const result = await pool.query(
      "SELECT EXISTS (SELECT 1 FROM users WHERE role = 'Admin') AS admin_exists"
    );
    return res.status(200).json({ adminExists: result.rows[0].admin_exists });
  } catch (err) {
    console.error('Error checking admin existence:', err);
    return res.status(500).json({ message: 'Server error while checking admin status.' });
  }
}

// POST /api/auth/first-admin - Create the very first Admin (locks permanently once 1 Admin exists)
async function createFirstAdmin(req, res) {
  const validation = validateRegistrationInput(req.body);
  if (validation.error) {
    return res.status(400).json({ message: validation.error });
  }

  const { username, email, password } = validation.data;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await client.query('LOCK TABLE users IN SHARE ROW EXCLUSIVE MODE');

    const adminCheck = await client.query(
      "SELECT COUNT(*)::int AS count FROM users WHERE role = 'Admin'"
    );

    if (adminCheck.rows[0].count > 0) {
      await client.query('ROLLBACK');
      return res.status(403).json({
        message:
          'An Admin account already exists. Only an authorized Admin can create more Admins.',
      });
    }

    const emailCheck = await client.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (emailCheck.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({ message: 'Email is already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await client.query(
      `INSERT INTO users (username, email, password, role)
       VALUES ($1, $2, $3, 'Admin')
       RETURNING id, username, email, role, created_at`,
      [username, email, hashedPassword]
    );

    await client.query('COMMIT');

    return res.status(201).json({
      message: 'First Admin account created successfully.',
      user: result.rows[0],
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error creating first admin:', err);
    return res.status(500).json({ message: 'Server error while creating first admin.' });
  } finally {
    client.release();
  }
}

// POST /api/auth/create-admin - Admin-only route to create another Admin
async function createAdmin(req, res) {
  const validation = validateRegistrationInput(req.body);
  if (validation.error) {
    return res.status(400).json({ message: validation.error });
  }

  try {
    const result = await createUserRecord({
      ...validation.data,
      role: 'Admin',
    });

    if (result.error) {
      return res.status(result.status).json({ message: result.error });
    }

    return res.status(201).json({
      message: 'Admin account created successfully.',
      user: result.user,
    });
  } catch (err) {
    console.error('Error creating admin:', err);
    return res.status(500).json({ message: 'Server error while creating admin.' });
  }
}

// POST /api/auth/login - Authenticate user and return JWT
async function login(req, res) {
  const { email, password } = req.body;

  if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [
      normalizedEmail,
    ]);

    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const user = result.rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const payload = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    });

    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: payload,
    });
  } catch (err) {
    console.error('Error logging in:', err);
    return res.status(500).json({ message: 'Server error during login.' });
  }
}

// POST /api/auth/forgot-password - Generate password reset token and email via Gmail SMTP
async function forgotPassword(req, res) {
  const { email } = req.body;

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return res.status(400).json({ message: 'Please provide a valid email address.' });
  }

  if (!isSmtpConfigured()) {
    return res.status(503).json({
      message:
        'Gmail SMTP is not configured. Please add your Gmail credentials in backend/.env.',
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const genericMessage =
    'If an account with that email exists, a password reset link has been sent to your email.';

  try {
    const userResult = await pool.query(
      'SELECT id, username FROM users WHERE email = $1',
      [normalizedEmail]
    );

    if (userResult.rows.length === 0) {
      return res.status(200).json({ message: genericMessage });
    }

    const user = userResult.rows[0];
    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto
      .createHash('sha256')
      .update(rawToken)
      .digest('hex');

    await pool.query(
      `UPDATE users
       SET reset_token = $1,
           reset_token_expires = NOW() + INTERVAL '15 minutes'
       WHERE id = $2`,
      [hashedToken, user.id]
    );

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const resetUrl = `${frontendUrl}/reset-password?token=${rawToken}`;

    await sendPasswordResetEmail({
      to: normalizedEmail,
      username: user.username,
      resetUrl,
    });

    return res.status(200).json({ message: genericMessage });
  } catch (err) {
    console.error('Forgot Password Error:', err);

    return res
      .status(500)
      .json({ message: 'Server error while processing password reset request.' });
  }
}

// POST /api/auth/reset-password - Reset password using valid token
async function resetPassword(req, res) {
  const { token, newPassword, password } = req.body;
  const candidatePassword = newPassword ?? password;

  if (!token || typeof token !== 'string' || token.trim() === '') {
    return res.status(400).json({ message: 'Reset token is required.' });
  }

  const passwordError = validatePassword(candidatePassword);
  if (passwordError) {
    return res.status(400).json({ message: passwordError });
  }

  try {
    const hashedToken = crypto
      .createHash('sha256')
      .update(token.trim())
      .digest('hex');

    const userResult = await pool.query(
      `SELECT id FROM users
       WHERE reset_token = $1 AND reset_token_expires > NOW()`,
      [hashedToken]
    );

    if (userResult.rows.length === 0) {
      return res
        .status(400)
        .json({ message: 'Invalid or expired password reset token.' });
    }

    const hashedPassword = await bcrypt.hash(candidatePassword, 10);

    await pool.query(
      `UPDATE users
       SET password = $1,
           reset_token = NULL,
           reset_token_expires = NULL
       WHERE id = $2`,
      [hashedPassword, userResult.rows[0].id]
    );

    return res.status(200).json({
      message: 'Password reset successful. You can now log in with your new password.',
    });
  } catch (err) {
    console.error('Error resetting password:', err);
    return res.status(500).json({ message: 'Server error while resetting password.' });
  }
}

// GET /api/auth/me - Get currently logged-in user
async function getCurrentUser(req, res) {
  try {
    const result = await pool.query(
      'SELECT id, username, email, role, created_at FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.status(200).json({ user: result.rows[0] });
  } catch (err) {
    console.error('Error fetching current user:', err);
    return res.status(500).json({ message: 'Server error while fetching user.' });
  }
}

module.exports = {
  register,
  checkAdminExists,
  createFirstAdmin,
  createAdmin,
  login,
  forgotPassword,
  resetPassword,
  getCurrentUser,
};
