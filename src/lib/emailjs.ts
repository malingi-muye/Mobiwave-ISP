import emailjs from '@emailjs/browser';

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID ?? '';
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID ?? '';
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY ?? '';

export async function sendEmail(
  to: string,
  subject: string,
  bodyHtml: string,
): Promise<boolean> {
  if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
    console.warn('EmailJS not configured — set VITE_EMAILJS_* env vars');
    return false;
  }

  // Primary: call our own API route (no CORS issues on Vercel)
  try {
    const res = await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, subject, bodyHtml }),
    });
    if (res.ok) return true;
    console.warn('API route failed, falling back to direct EmailJS SDK:', await res.text());
  } catch (e) {
    // API route not available (local dev without server)
    console.warn('API route unavailable, using direct EmailJS SDK:', e);
  }

  // Fallback: direct EmailJS SDK (works in local dev, may have CORS in production)
  try {
    const result = await emailjs.send(
      SERVICE_ID,
      TEMPLATE_ID,
      { to_email: to, subject, message_html: bodyHtml },
      PUBLIC_KEY,
    );
    return result.status === 200;
  } catch (err) {
    console.error('EmailJS send failed:', err);
    return false;
  }
}
