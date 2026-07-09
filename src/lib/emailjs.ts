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
