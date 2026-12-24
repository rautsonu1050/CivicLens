import nodemailer from 'nodemailer';

function isConfiguredValue(val = '') {
  const v = val.trim();
  return (
    Boolean(v) &&
    !v.includes('<') &&
    !v.startsWith('your_') &&
    !v.startsWith('replace_with')
  );
}

function hasSmtpConfig() {
  return (
    isConfiguredValue(process.env.SMTP_USER) &&
    isConfiguredValue(process.env.SMTP_PASS)
  );
}

export async function sendPasswordResetEmail({ to, name, resetUrl }) {
  if (!hasSmtpConfig()) {
    return false;
  }

  const smtpUser = process.env.SMTP_USER.trim();
  const smtpPass = process.env.SMTP_PASS.replace(/\s+/g, '');

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"CivicLens" <${smtpUser}>`,
    to,
    subject: 'Reset your CivicLens password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #0F172A;">
        <h2 style="margin-bottom: 8px;">Password Reset Request</h2>
        <p style="color: #475569; font-size: 14px; line-height: 1.5;">
          Hi ${name || 'there'}, click the button below to set a new password for your CivicLens account. This link expires in 15 minutes.
        </p>
        <p style="margin: 24px 0;">
          <a href="${resetUrl}" style="background: #4F46E5; color: #ffffff; padding: 12px 22px; border-radius: 10px; text-decoration: none; font-weight: bold; display: inline-block;">
            Reset Password
          </a>
        </p>
        <p style="color: #64748B; font-size: 12px;">
          If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    `,
  });

  return true;
}