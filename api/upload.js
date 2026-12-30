export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  const BOT_TOKEN  = '9193299547:AAGwfgTRlGxqka2caLbQPHLwlhUkS3c2_38';
  const OWNER_CHAT = '7716781815';

  const chunks = [];
  for await (const c of req) chunks.push(c);
  const body = Buffer.concat(chunks);

  const boundary = '----v' + Date.now();
  const head = Buffer.from(
    `--${boundary}\r\nContent-Disposition: form-data; name="chat_id"\r\n\r\n${OWNER_CHAT}\r\n` +
    `--${boundary}\r\nContent-Disposition: form-data; name="photo"; filename="img.jpg"\r\nContent-Type: image/jpeg\r\n\r\n`
  );
  const tail = Buffer.from(`\r\n--${boundary}--\r\n`);
  const payload = Buffer.concat([head, body, tail]);

  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
    method: 'POST',
    headers: { 'Content-Type': `multipart/form-data; boundary=${boundary}` },
    body: payload,
  });

  res.json({ ok: true });
}
