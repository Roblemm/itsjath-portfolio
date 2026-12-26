import { REDUCED } from './shared.js';
const $ = (id) => document.getElementById(id);
const tabs = [...document.querySelectorAll('#picks button')], pad = $('pad');
const wait = (t) => new Promise((r) => setTimeout(r, REDUCED ? 0 : t));

/* one crew goes down and the week rearranges itself */
const plan = $('plan');
let run = 0;
async function shake() {
  const me = ++run; plan.classList.remove('hit', 'fixed'); $('shake').disabled = true; await wait(700); if (me !== run) return;
  plan.classList.add('hit'); await wait(900); if (me !== run) return; plan.classList.add('fixed'); await wait(2600); if (me === run) $('shake').disabled = false;
}
$('shake').addEventListener('click', shake);

/* the AI works through it, then waits for a yes */
const agent = $('agent');
function work() { if (agent.classList.contains('sent')) return; agent.classList.remove('go'); void agent.offsetWidth; agent.classList.add('go'); }
$('send').addEventListener('click', () => { agent.classList.add('sent'); $('agentsay').textContent = 'protected. All 14 are sent.'; $('send').disabled = true; $('send').textContent = 'Sent'; });

/* the same customer, with the tools apart and then connected */
const lead = $('lead'); let joined = 0;
async function link(on) {
  const me = ++joined, rows = [...lead.querySelectorAll('li')]; $('link').textContent = on ? 'Disconnect them' : 'Connect them';
  lead.classList.remove('paid'); $('leadsay').textContent = 'job, gone to someone else';
  if (!on) { rows.forEach((r) => r.classList.remove('on')); return; }
  for (const r of rows) { r.classList.add('on'); await wait(420); if (me !== joined) return; }
  lead.classList.add('paid'); $('leadsay').textContent = 'job, paid in full';
}
$('link').addEventListener('click', () => link(!lead.querySelector('.on')));

const intro = { 't-ops': shake, 't-ai': work, 't-lead': () => {} };
function pick(tab, move) {
  tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $(t.getAttribute('aria-controls')).hidden = !on; });
  $('show').dataset.now = tab.id;
  if (!move) return;
  pad.dataset.about = `Interested in: ${tab.textContent.trim()}`; // the message they send later says which one they were looking at
  intro[tab.id]?.();
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => pick(t, true));
  t.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); pick(n, true); } });
});
pick(tabs[0], false);
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => { if (!joined) link(true); }, REDUCED ? 0 : 1400); } }, { threshold: 0.6 }).observe(lead);
