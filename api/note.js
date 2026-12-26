// Emails a note from the contact forms. Needs RESEND_API_KEY in Vercel. Until then the forms open the visitor's email app.
const TO = 'jatahonsi@gmail.com';
const reply = (status) => new Response(null, { status });

export async function POST(request) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return reply(503);
  const origin = request.headers.get('origin');
  if (!origin || new URL(origin).host !== request.headers.get('host')) return reply(403);
  const note = await request.json().catch(() => null);
  if (!note) return reply(400);
  if (note.website) return reply(204); // only bots fill in the hidden box
  const { name, email, text } = note;
  const ok = [name, email, text].every((v) => typeof v === 'string' && v.trim());
  if (!ok || name.length > 200 || email.length > 200 || text.length > 10000 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) return reply(400);
  const sent = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: 'itsjath.com <onboarding@resend.dev>', to: TO, reply_to: email, subject: `Note from ${name.replace(/\s+/g, ' ')}`, text }),
  }).catch(() => null);
  return reply(sent?.ok ? 204 : 502);
}
