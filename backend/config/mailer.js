const nodemailer = require('nodemailer');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isSmtpConfigured() {
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();

  return Boolean(
    user &&
      pass &&
      user !== 'your_email@gmail.com' &&
      pass !== 'your_gmail_app_password'
  );
}

function createTransporter() {
  const port = Number(process.env.SMTP_PORT) || 587;
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: {
      user: (process.env.SMTP_USER || '').trim(),
      pass,
    },
  });
}

async function sendPasswordResetEmail({ to, username, resetUrl }) {
  const transporter = createTransporter();

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: 'Password Reset - Library Management System',
    text: `Hello ${username},\n\nYou requested a password reset for your Library Management System account. Open the link below to set a new password (valid for 15 minutes):\n\n${resetUrl}\n\nIf you did not request this, please ignore this email.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 20px; border: 1px solid #dbeafe; border-radius: 8px;">
        <h2 style="color: #1e3a8a; margin-top: 0;">Library Management System</h2>
        <p>Hello <strong>${escapeHtml(username)}</strong>,</p>
        <p>You requested a password reset. Click the button below to choose a new password. This link expires in <strong>15 minutes</strong>.</p>
        <p style="margin: 24px 0;">
          <a href="${resetUrl}" style="background-color: #2563eb; color: #ffffff; padding: 12px 20px; text-decoration: none; border-radius: 6px; font-weight: bold;">
            Reset Password
          </a>
        </p>
        <p style="font-size: 12px; color: #64748b;">Or copy and paste this URL into your browser:<br />${resetUrl}</p>
        <p style="font-size: 12px; color: #64748b;">If you did not request a password reset, you can safely ignore this email.</p>
      </div>
    `,
  });
}

module.exports = {
  isSmtpConfigured,
  sendPasswordResetEmail,
};
