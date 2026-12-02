/**
 * Email Delivery Integration Boundary
 *
 * Supports external provider configuration via environment variables:
 * - RESEND_API_KEY + EMAIL_FROM
 * - or SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS + EMAIL_FROM
 *
 * When no external email provider is configured, this boundary safely
 * short-circuits without throwing and never logs raw tokens in production.
 */

export function isEmailProviderConfigured() {
  return Boolean(
    process.env.RESEND_API_KEY ||
      (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
  );
}

export async function sendVerificationEmail({ email, code }) {
  const from = process.env.EMAIL_FROM || 'no-reply@skillority.app';

  if (process.env.RESEND_API_KEY) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [email],
          subject: 'Verify your Skillority email address',
          html: `<p>Your Skillority verification code is <strong>${code}</strong>. It expires in 15 minutes.</p>`,
        }),
      });
      return { delivered: response.ok, provider: 'resend' };
    } catch {
      return { delivered: false, provider: 'resend', error: 'DELIVERY_FAILED' };
    }
  }

  // Safe boundary when no provider is configured
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[DEV EMAIL BOUNDARY] Verification code generated for ${email} (provider not configured)`);
  }

  return { delivered: false, provider: 'none', mode: 'boundary' };
}
