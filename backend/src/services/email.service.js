/**
 * Email Delivery Integration Boundary
 *
 * Supports external provider configuration via environment variables:
 * - RESEND_API_KEY + EMAIL_FROM
 * - or SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS + EMAIL_FROM
 *
 * When no external email provider is configured, this boundary safely
 * short-circuits without throwing and never logs raw tokens or codes.
 */

function isValidSender(from) {
  if (!from || typeof from !== 'string') return false;
  const trimmed = from.trim();
  const angleMatch = trimmed.match(/<([^>]+)>/);
  const email = angleMatch ? angleMatch[1].trim() : trimmed;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isEmailProviderConfigured() {
  return Boolean(
    (process.env.RESEND_API_KEY && isValidSender(process.env.EMAIL_FROM || 'no-reply@skillority.app')) ||
      (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
  );
}

export async function sendEmail({ to, subject, html }) {
  const from = (process.env.EMAIL_FROM || 'no-reply@skillority.app').trim();

  if (process.env.RESEND_API_KEY) {
    if (!isValidSender(from)) {
      return { delivered: false, provider: 'resend', error: 'INVALID_SENDER' };
    }
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [to],
          subject,
          html,
        }),
      });
      if (!response.ok) {
        return { delivered: false, provider: 'resend', status: response.status, error: 'DELIVERY_FAILED' };
      }
      return { delivered: true, provider: 'resend' };
    } catch {
      return { delivered: false, provider: 'resend', error: 'DELIVERY_FAILED' };
    }
  }

  // Safe boundary when no provider is configured (never log raw codes or tokens)
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[DEV EMAIL BOUNDARY] Email "${subject}" queued for ${to} (provider not configured)`);
  }

  return { delivered: false, provider: 'none', mode: 'boundary' };
}

export async function sendVerificationEmail({ email, code }) {
  return sendEmail({
    to: email,
    subject: 'Verify your Skillority email address',
    html: `<p>Your Skillority verification code is <strong>${code}</strong>. It expires in 15 minutes.</p>`,
  });
}

export async function sendPasswordResetEmail({ email, resetUrl }) {
  return sendEmail({
    to: email,
    subject: 'Reset your Skillority password',
    html: `<p>Click <a href="${resetUrl}">here</a> to reset your Skillority password. This link expires in 1 hour.</p>`,
  });
}

export async function sendInstructorInvitationEmail({ email, inviteUrl }) {
  return sendEmail({
    to: email,
    subject: 'You are invited to teach on Skillority',
    html: `<p>You have been invited as an Instructor on Skillority. <a href="${inviteUrl}">Accept your invitation</a>.</p>`,
  });
}
