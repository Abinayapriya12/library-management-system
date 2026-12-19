const bcrypt = require('bcrypt');
const pool = require('../config/db');

// Usage: node scripts/createAdmin.js <username> <email> <password>
async function run() {
  const [username, email, password] = process.argv.slice(2);

  if (!username || !email || !password) {
    console.error(
      'Usage: node scripts/createAdmin.js <username> <email> <password>'
    );
    process.exit(1);
  }

  if (password.length < 6 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    console.error(
      'Password must be at least 6 characters and contain both letters and numbers.'
    );
    process.exit(1);
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    const existing = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [normalizedEmail]
    );

    if (existing.rows.length > 0) {
      console.error('Error: This email is already registered.');
      process.exit(1);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (username, email, password, role)
       VALUES ($1, $2, $3, 'Admin')
       RETURNING id, username, email, role, created_at`,
      [username.trim(), normalizedEmail, hashedPassword]
    );

    console.log('Admin account created successfully:', result.rows[0]);
  } catch (err) {
    console.error('Failed to create admin:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

run();
