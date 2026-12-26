export const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// The note form. With an email key set up it sends from the page. Without one, or if sending fails, it opens the visitor's email app.
const TO = 'jatahonsi@gmail.com';
function openMail(form, name, text) {
  const small = form.querySelector('small'); small.innerHTML = `Nothing opened? <button type="button" class="copy">Copy your note</button> and send it to ${TO}.`;
  small.firstElementChild.onclick = (c) => navigator.clipboard.writeText(text).then(() => { c.target.textContent = 'Copied'; });
  location.href = `mailto:${TO}?subject=${encodeURIComponent('Note from ' + name)}&body=${encodeURIComponent(text)}`;
}
document.querySelectorAll('[data-pad]').forEach((form) =>
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = new FormData(form), name = d.get('from'), email = d.get('email');
    const text = [form.dataset.about, d.get('how'), d.get('business') && 'Business: ' + d.get('business'), d.get('msg'), [name, email].filter(Boolean).join('\n')].filter(Boolean).join('\n\n');
    if (!('sends' in form.dataset)) return openMail(form, name, text);
    const btn = form.querySelector('.btn'), label = btn.textContent, small = form.querySelector('small');
    btn.disabled = true; btn.textContent = 'Sending'; small.setAttribute('role', 'status');
    try {
      const r = await fetch('/api/note', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, email, text, website: d.get('website') }) });
      if (!r.ok) throw new Error(String(r.status));
      form.reset(); small.textContent = 'Got it. I’ll write back soon.'; btn.textContent = 'Sent';
    } catch { btn.textContent = label; openMail(form, name, text); }
    btn.disabled = false;
  }),
);

// the header gets out of the way while you read down, and comes back when you scroll up
let lastY = scrollY;
addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - lastY) < 6) return; document.body.classList.toggle('tuck', y > lastY && y > 200); lastY = y; }, { passive: true });
