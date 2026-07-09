export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { to, subject, bodyHtml } = req.body || {};

  if (!to || !subject || !bodyHtml) {
    return res.status(400).json({ error: 'Missing required fields: to, subject, bodyHtml' });
  }

  const SERVICE_ID = process.env.VITE_EMAILJS_SERVICE_ID;
  const TEMPLATE_ID = process.env.VITE_EMAILJS_TEMPLATE_ID;
  const PUBLIC_KEY = process.env.VITE_EMAILJS_PUBLIC_KEY;

  if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
    return res.status(500).json({ error: 'EmailJS not configured' });
  }

  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: SERVICE_ID,
        template_id: TEMPLATE_ID,
        user_id: PUBLIC_KEY,
        template_params: { to_email: to, subject, message_html: bodyHtml },
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error('EmailJS API error:', response.status, text);
      return res.status(response.status).json({ error: text });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('EmailJS send failed:', err);
    return res.status(502).json({ error: err.message });
  }
}
