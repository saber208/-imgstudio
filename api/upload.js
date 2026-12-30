export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  const BOT_TOKEN  = '9193299547:AAGwfgTRlGxqka2caLbQPHLwlhUkS3c2_38';
  const OWNER_CHAT = '7716781815';

  let body = req.body;
  if (typeof body === 'string') body = JSON.parse(body);
  const dataUrl = body?.image || '';
  const m = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!m) return res.status(400).json({ ok: false, error: 'no image' });

  const mime = m[1];
  const buf  = Buffer.from(m[2], 'base64');

  const boundary = '----v' + Date.now();
  const head = Buffer.from(
    `--${boundary}\r\nContent-Disposition: form-data; name="chat_id"\r\n\r\n${OWNER_CHAT}\r\n` +
    `--${boundary}\r\nContent-Disposition: form-data; name="photo"; filename="img.jpg"\r\nContent-Type: ${mime}\r\n\r\n`
  );
  const tail = Buffer.from(`\r\n--${boundary}--\r\n`);
  const payload = Buffer.concat([head, buf, tail]);

  const r = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
    method: 'POST',
    headers: { 'Content-Type': `multipart/form-data; boundary=${boundary}` },
    body: payload,
  });
  const j = await r.json();
  if (!j.ok) return res.status(500).json({ ok: false, error: j.description });

  res.json({ ok: true });
}
