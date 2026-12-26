import { REDUCED, clamp, lerp, ease } from './shared.js';
const $ = (id) => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const back = (t) => { const c = 1.7; t = clamp(t); return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };

/* ---------- itsjath, one sticky note per pixel ---------- */
const GLYPH = {
  i: '#|.|#|#|#|#|#', t: '.#.|.#.|###|.#.|.#.|.#.|.##', s: '....|....|.###|#...|.##.|...#|###.', j: '..#|...|..#|..#|..#|..#|..#|##.',
  a: '....|....|.##.|...#|.###|#..#|.###', h: '#...|#...|###.|#..#|#..#|#..#|#..#',
};
class NoteWord {
  constructor(el) {
    this.el = el; this.px = [];
    'itsjath'.split('').forEach((ch, li) => GLYPH[ch].split('|').forEach((row, r) => [...row].forEach((c, col) => {
      if (c !== '#') return;
      const n = document.createElement('i');
      n.style.setProperty('--c', li < 3 ? '#fff' : 'var(--yellow)'); el.append(n);
      this.px.push({ n, li, r, col, rot: rnd(-5, 5), x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0, d: Math.random() });
    })));
    this.mouse = null; this.blow = 0; this.on = false;
    addEventListener('pointermove', (e) => { const b = el.getBoundingClientRect(); this.mouse = { x: e.clientX - b.left, y: e.clientY - b.top }; if (this.on) this.wake(); }, { passive: true });
  }
  layout(w, maxCell = 99, line = false) {
    const two = innerWidth < 760 && !line, W = [1, 3, 4, 3, 4, 3, 4], cell = Math.min(w / (two ? 17 : 28), maxCell);
    let x = 0; const at = W.map((k, i) => { if (two && i === 3) x = 0; const v = x; x += k + 1; return v; });
    this.h = cell * (two ? 15.5 : 8); this.cell = cell; this.el.style.height = this.h + 'px'; this.el.style.width = cell * (two ? 17 : 28) + 'px';
    this.px.forEach((p) => { p.hx = (at[p.li] + p.col) * cell; p.hy = (p.r + (two && p.li > 2 ? 7.5 : 0)) * cell; p.n.style.width = p.n.style.height = cell * 0.94 + 'px'; });
  }
  scatter() { this.px.forEach((p) => { p.x = rnd(-300, innerWidth); p.y = rnd(-500, 900); p.a = rnd(-200, 200); }); }
  settle() { this.px.forEach((p) => { p.x = p.hx; p.y = p.hy; p.a = p.rot; }); this.draw(); }
  wake() { if (!this.raf) this.raf = requestAnimationFrame(() => this.step()); }
  step() {
    this.raf = 0; let busy = false; const R = this.cell * 2.6;
    for (const p of this.px) {
      const b = ease(clamp(this.blow * 1.7 - p.d * 0.7));
      const tx = p.hx + b * innerWidth * (0.3 + p.d * 0.8), ty = p.hy - b * innerHeight * (0.7 + p.d * 0.6), ta = p.rot + b * (p.d - 0.3) * 500;
      const k = 0.05 + p.d * 0.05 + b * 0.2;
      p.vx += (tx - p.x) * k; p.vy += (ty - p.y) * k; p.va += (ta - p.a) * k;
      if (this.mouse && !b) {
        const dx = p.x + this.cell / 2 - this.mouse.x, dy = p.y + this.cell / 2 - this.mouse.y, d = Math.hypot(dx, dy) || 1;
        if (d < R) { const f = (1 - d / R) * this.cell * 0.16; p.vx += (dx / d) * f; p.vy += (dy / d) * f; p.va += (dx / d) * f * 1.6; }
      }
      p.vx *= 0.78; p.vy *= 0.78; p.va *= 0.8; p.x += p.vx; p.y += p.vy; p.a += p.va;
      if (Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.va) > 0.08) busy = true;
    }
    this.draw(); if (busy && this.on) this.wake();
  }
  draw() { for (const p of this.px) p.n.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.a.toFixed(1)}deg)`; }
}
const word = new NoteWord($('word')), word2 = new NoteWord($('word2'));
word.on = true;

/* ---------- the mess, then the proof on each folder ---------- */
const NOTES = [ // folder, the panic, the small print, row in the folder, kind of paper, picture
  ['call', 'Did ANYONE call them back??', 'it’s been four days', 0, 'sticky', 'phone'],
  ['ops', 'Which spreadsheet is the REAL one', 'final_v7 or final_USE_THIS??', 0, 'ledger', 'sheet'],
  ['devs', 'idk, only Sam knows the password', 'oh. you can’t reach him?', 0, 'sticky', 'lock'],
  ['agents', 'SERVER’S DOWN SERVER’S DOWN', '', 0, 'printer', 'server'],
  ['agents', 'Did the AI just email EVERYONE??', '“Hi {first_name}”', 1, 'index', 'robot'],
  ['call', 'Why does our website say we’re CLOSED', 'we are very much open', 1, 'torn', 'site'],
  ['ops', 'Budget was 400. We spent WHAT??', '', 1, 'torn', 'receipt'],
  ['devs', 'We’re double booked. AGAIN.', 'who’s calling them?', 1, 'legal', 'calendar'],
  ['ops', 'WAIT. They wanted the quote YESTERDAY?', '', 2, 'ledger', 'quote'],
  ['devs', 'Dave quit. Dave did ALL of this', 'did he write it down?', 2, 'coffee', 'box'],
  ['agents', 'How did we miss this email??', 'they sent it last Tuesday', 2, 'sticky', 'mail'],
  ['call', 'Three people saw our ad. THREE.', '', 2, 'sticky', 'chart'],
];
const GRIP = { phone: ['clip', '#e23d68'], server: ['binder'], sheet: ['clip', '#2f7fe6'], robot: ['tape'], calendar: ['binder'], quote: ['clip', '#f08a1c'], lock: ['tape'], chart: ['clip', '#2f7fe6'] };
const KINDS = ['call', 'ops', 'devs', 'agents'], labels = [...document.querySelectorAll('#labels li')];
const POS = [[0,.03,-7],[.52,-.02,5],[1,.05,-4],[.12,.3,5],[.56,.36,-6],[.98,.33,6],[.03,.64,-4],[.47,.68,7],[1,.63,-6],[.16,.97,6],[.6,1,-4],[1.02,.95,5]]; // the pile, as fractions of its own corner of the desk
const LIGHT = [4, 9, 2, 6, 1, 8, 3, 11, 0, 7, 5, 10]; // the order the notes take turns
const desk = $('desk'), stage = $('stage');
let box = {}, tuck = 0.5, W, H, sw, sh, phone, z = 20, deskP = 0;
const slips = NOTES.map(([k, t, sm, row, paper, pic], i) => {
  const art = `<svg class="pic" aria-hidden="true"><use href="#p-${pic}"/></svg>`;
  const gp = GRIP[pic], grip = !gp ? '' : gp[0] === 'tape' ? '<i class="grip grip--tape"></i>' : `<svg class="grip grip--${gp[0]}" style="--g:${gp[1] || ''}" aria-hidden="true"><use href="#${gp[0]}"/></svg>`;
  const el = document.createElement('div'); el.className = 'note p-' + paper; el.dataset.kind = k;
  el.innerHTML = `<div class="front"><p class="hand">${t}</p>${sm ? `<p class="hand sm">${sm}</p>` : ''}${art}${grip}</div><div class="fix">${art}</div>`; $('slips').append(el);
  const s = { el, i, ox: 0, oy: 0, vx: 0, vy: 0, col: KINDS.indexOf(k), row, n: KINDS.indexOf(k) * 3 + row };
  el.style.zIndex = 5 + i;
  el.addEventListener('pointerdown', (e) => { if (deskP > 0.02) return; s.held = { x: e.clientX - s.ox, y: e.clientY - s.oy }; s.vx = s.vy = 0; light(s.i); z = Math.min(55, z + 1); el.style.zIndex = z; el.setPointerCapture(e.pointerId); wake(); });
  el.addEventListener('pointermove', (e) => { if (!s.held) return; const nx = e.clientX - s.held.x, ny = e.clientY - s.held.y; s.vx = nx - s.ox; s.vy = ny - s.oy; s.ox = nx; s.oy = ny; wake(); });
  const drop = () => { s.held = null; s.vx = clamp(s.vx, -45, 45); s.vy = clamp(s.vy, -45, 45); wake(); };
  el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
  return s;
});
const bits = (n, on) => Array.from({ length: n }, (_, i) => `<i${on === i ? ' class="on"' : ''}></i>`).join('');
const PROOF = [ // number, what it means for you, stamp, the picture on the folder, how wide the number is
  ['54,000,000+', 'times people showed up for something I made', '#1 trending', '<div class="ev ev--yt"><img src="/img/yt-gravy.webp" alt=""><img src="/img/yt-denis.webp" alt=""></div>', 0.188],
  ['Every $', 'tracked in one app I built', '', '<div class="ev ev--app"><img src="/img/app-card.webp" alt=""><img src="/img/app-budget.webp" alt=""></div>', 0.25],
  ['100+', 'people I’ve led across 15+ projects', '', `<div class="ev ev--team">${bits(100)}</div>`, 0.315],
  ['144,000+', 'messages my AI keeps track of, so nothing gets forgotten', '', `<div class="ev ev--msgs">${bits(24, 9)}<p>Nobody’s tested the new website yet. Want me to ask Mia?</p></div>`, 0.236],
];
const lips = labels.map((l, i) => { const n = document.createElement('div'), [a, b, s, ev, size] = PROOF[i]; n.className = 'lip'; n.innerHTML = `${ev}<b style="font-size:calc(var(--fw) * ${size})">${a}</b><span>${b}</span>${s ? `<em class="stamp">${s}</em>` : ''}`; $('slips').append(n); return n; });
function measure() {
  const mess = document.querySelector('.mess'); W = mess.clientWidth; H = mess.clientHeight; phone = W < 760; // the sorted board sits one screen below the mess
  const pad = parseFloat(getComputedStyle($('intro')).left), cols = phone ? 2 : 4, gx = phone ? 12 : 26, gy = phone ? 3 : 6;
  const top = phone ? 214 : Math.max(H * 0.26, 176), bands = phone ? 2 : 1, tab = phone ? 28 : Math.max(H * 0.05, 34), bandH = (H - top - (phone ? 4 : 30)) / bands;
  const fw = (W - pad * 2 - gx * (cols - 1)) / cols, ins = phone ? 7 : 16, fh = bandH - tab - (phone ? 10 : 0);
  sw = fw - (phone ? 10 : 24); sh = phone ? Math.min(sw * 0.62, 100) : Math.min(sw * 0.65, H * 0.22);
  stage.style.setProperty('--sw', Math.min(sw, sh * 1.62) + 'px'); stage.style.setProperty('--tab', tab + 'px'); stage.style.setProperty('--fw', Math.min(fw, fh * 0.95) + 'px');
  tuck = 0.36; const peek = ins + sh * tuck * 0.96; // three papers stick out of each folder, the cover holds the proof
  const spot = (c) => [pad + (c % cols) * (fw + gx), top + Math.floor(c / cols) * bandH + tab];
  labels.forEach((l, c) => { const [x, y] = spot(c); Object.assign(l.style, { left: x + 'px', top: y + 'px', width: fw + 'px', height: fh + 'px' }); Object.assign(lips[c].style, { left: x - 3 + 'px', top: H + y + peek + 'px', width: fw + 6 + 'px', height: fh - peek + 4 + 'px' }); });
  slips.forEach((s) => { const [x, y] = spot(s.col); s.el.style.width = sw + 'px'; s.el.style.height = sh + 'px'; s.tx = x + fw * (0.2 + 0.3 * s.row) - sw / 2; s.ty = H + y + ins + (sh * tuck) / 2 - sh / 2; });
  slips.forEach(({ el }) => { // shrink the writing until it all fits on its paper
    const f = el.firstChild, last = f.querySelectorAll('.hand'), end = last[last.length - 1], room = f.clientHeight * (el.classList.contains('p-torn') ? 0.87 : 0.94); let k = 1;
    do { el.style.setProperty('--fit', k); k -= 0.04; } while (end.offsetTop + end.offsetHeight > room && k > 0.5);
  });
  document.querySelectorAll('.ev--app').forEach((e) => { const [a, b] = e.children, fit = () => { b.hidden = false; const top = (x) => x.offsetTop + x.offsetWidth * x.naturalHeight / x.naturalWidth; if (top(b) - a.offsetTop > e.clientHeight) b.hidden = true; }; Promise.all([a, b].map((i) => i.decode().catch(() => {}))).then(fit); }); // only whole screenshots
  word.layout(W, phone ? 8.5 : 11, true);
  box = phone ? { x: -sw * 0.12, y: H * 0.56, w: W - sw * 0.72, h: H * 0.44 - sh * 0.75 } : { x: W * 0.56, y: H * 0.125, w: W * 0.44 - sw * 0.7, h: H * 0.875 - sh * 0.74 };
  word2.layout(W - pad * 2);
}
const born = performance.now(); let raf = 0, last = born, tidy = false, tidyAt = -1e4;
function wake() { if (!raf) raf = requestAnimationFrame(frame); }
$('cleanit').addEventListener('click', () => { tidy = true; tidyAt = performance.now(); wake(); $('clean').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' }); });
function frame(now) {
  raf = 0; let busy = false; const dt = Math.min((now - last) / 1000, 0.05); last = now;
  // scrolling past the mess sorts it, coming back to the top messes it up again
  if (scrollY > H * 0.3) tidy = true; else if (scrollY < H * 0.08 && now - tidyAt > 1500) tidy = false;
  const goal = tidy ? 1 : 0; deskP = REDUCED ? goal : clamp(deskP + (tidy ? dt / 3 : -dt / 1.1)); if (deskP !== goal) busy = true;
  const p = deskP; $('slips').classList.toggle('done', p > 0.05);
  const age = REDUCED ? 9 : (now - born) / 1000; if (age < 2.6) busy = true;
  const small = 0.86;
  slips.forEach((s) => {
    const [x, y, r] = POS[s.i], fx = box.x + x * box.w, fy = box.y + y * box.h;
    if (!s.held) {
      if (Math.abs(s.vx) > 0.2 || Math.abs(s.vy) > 0.2) { s.ox += s.vx; s.oy += s.vy; s.vx *= 0.9; s.vy *= 0.9; busy = true; }
      const bx = clamp(s.ox, -fx - sw * 0.3, W - sw * 0.7 - fx), by = clamp(s.oy, -fy - sh * 0.3, H - sh * 0.7 - fy);
      if (bx !== s.ox) { s.ox = bx; s.vx *= -0.5; } if (by !== s.oy) { s.oy = by; s.vy *= -0.5; }
    }
    const inn = back((age - 0.7 - s.i * 0.09) / 0.45); // slapped down one at a time
    const t = ease(clamp((p - 0.08 - s.n * 0.018) / 0.15)) // one column fills, then the next
     , lift = Math.sin(t * Math.PI);
    const f = back((p - 0.56 - (s.row * 4 + s.col) * 0.02) / 0.09);
    s.el.style.opacity = clamp((age - 0.7 - s.i * 0.09) * 12);
    s.el.style.transform = `perspective(1400px) translate3d(${lerp(fx + s.ox, s.tx, t)}px,${lerp(fy + s.oy, s.ty, t) - lift * 60}px,${lift * 60}px) rotateZ(${lerp(r, (s.row - 1) * 5, t)}deg) rotateY(${f * 180}deg) scale(${lerp(small, tuck, t) * lerp(1.9, 1, inn)})`;
  });
  labels.forEach((l, c) => { const k = (p - 0.02 - c * 0.054) / 0.07, y = `translateY(${(1 - back(k)) * 90}px)`; l.style.opacity = lips[c].style.opacity = clamp(k * 5); l.style.transform = lips[c].style.transform = y; });
  if (busy) wake();
}

/* the pile sits in the dark and one note at a time gets the light, so nobody feels they have to read them all */
let lit = -1, turnAt = 0, hovering = false;
function reach(s) { // slide a lit note in from the edge so all of it shows
  const [x, y, r] = POS[s.i], a = Math.abs(r) * Math.PI / 180, k = 0.86 * 1.2 / 2, hw = (sw * Math.cos(a) + sh * Math.sin(a)) * k + 14, hh = (sh * Math.cos(a) + sw * Math.sin(a)) * k + 14;
  const cx = box.x + x * box.w + s.ox + sw / 2, cy = box.y + y * box.h + s.oy + sh / 2;
  s.el.style.setProperty('--px', (clamp(cx, hw, W - hw) - cx) / 0.86 + 'px'); s.el.style.setProperty('--py', (Math.min(cy, H - hh) - cy) / 0.86 + 'px');
}
function light(i) {
  reach(slips[i]);
  if (i === lit) return; slips.forEach((s) => { const on = s.i === i; if (s.el.classList.toggle('lit', on)) s.el.style.zIndex = 40; else if (s.i === lit) s.el.style.zIndex = 5 + s.i; }); lit = i;
}
light(LIGHT[0]);
slips.forEach((s) => { s.el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && deskP < 0.02) { hovering = true; light(s.i); } }); s.el.addEventListener('pointerleave', () => { hovering = false; }); });
if (!REDUCED) setInterval(() => { if (hovering || deskP > 0.02 || scrollY > H * 0.5 || document.hidden) return; turnAt = (turnAt + 1) % LIGHT.length; light(LIGHT[turnAt]); }, 2600);

/* ---------- proof ---------- */
const seen = (el, fn, threshold = 0.3) => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { threshold }).observe(el);
// things arrive as you reach them and tip off the wall as you pass; nothing needs extra scrolling to finish
document.querySelectorAll('.proof h2, .rest h2, .padstack > h2, .pad-area h2, .lead, .board li').forEach((el) => el.classList.add('rise'));
document.querySelectorAll('.board li').forEach((el, i) => el.style.setProperty('--d', (i % 4) * 0.06 + 's'));
const flow = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); e.target.classList.remove('away'); }
  else if (e.boundingClientRect.top < 0) e.target.classList.add('in', 'away');
}), { rootMargin: '-9% 0px -7% 0px' });
document.querySelectorAll('.slap, .rise').forEach((el) => flow.observe(el));
const full = (n) => Math.round(n).toLocaleString('en-US');
function countUp(el, to, ms) { if (REDUCED) { el.textContent = full(to) + '+'; return; } const t0 = performance.now(); (function f(now) { const t = clamp((now - t0) / ms); el.textContent = full(to * (1 - (1 - t) ** 3)) + (t === 1 ? '+' : ''); if (t < 1) requestAnimationFrame(f); })(t0); }
seen(document.querySelector('.plays h3'), () => countUp($('count'), 54e6, 1600));
// my video passes the others one by one, knocking each down a spot
const climb = $('climb'), rows = [...$('rows').children], me = rows.pop(); let climbing = false;
const place = (n) => { me.style.setProperty('--at', n); rows.forEach((r, i) => r.style.setProperty('--at', i < n ? i : i + 1)); };
async function goUp() {
  if (climbing) return; climbing = true; climb.classList.remove('won'); place(5); await new Promise((r) => setTimeout(r, REDUCED ? 0 : 650));
  for (let n = 4; n >= 0; n--) { place(n); if (!REDUCED) { rows[n].classList.remove('bump'); void rows[n].offsetWidth; rows[n].classList.add('bump'); } await new Promise((r) => setTimeout(r, REDUCED ? 0 : 230 + n * 55)); }
  climb.classList.add('won'); climbing = false;
}
place(REDUCED ? 0 : 5); if (REDUCED) climb.classList.add('won'); else seen(climb, goUp, 0.45);
$('again').addEventListener('click', goUp);
new IntersectionObserver(([e]) => { e.isIntersecting && !REDUCED ? $('reel').play().catch(() => {}) : $('reel').pause(); }).observe($('reel'));
if (REDUCED) { $('reel').controls = true; $('reel').preload = 'metadata'; }

/* ---------- the pad: peel a note by its corner, or pick a tab ---------- */
const pst = $('padstage'), sheets = [...document.querySelectorAll('.sheet')], tabs = [...document.querySelectorAll('.tabs button')], corner = $('corner');
sheets.forEach((s, i) => {
  s.style.setProperty('--c', s.dataset.c); tabs[i].style.setProperty('--c', s.dataset.c); s.face = s.querySelector('.sheet__face');
  s.cast = Object.assign(document.createElement('div'), { className: 'sheet__cast' }); s.flap = Object.assign(document.createElement('div'), { className: 'sheet__flap' }); s.append(s.cast, s.flap);
});
const DX = 0.56, DY = 0.8285, ANG = (Math.atan2(DX, -DY) * 180) / Math.PI, REST = 78;
function half(poly, c, keep) { // clip a polygon to one side of the fold
  const out = [], f = ([x, y]) => (x * DX + y * DY - c) * keep;
  poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], fa = f(a), fb = f(b); if (fa <= 0) out.push(a); if (fa * fb < 0) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } });
  return out;
}
const poly = (pts) => (pts.length > 2 ? `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})` : 'polygon(0 0,0 0,0 0)');
let cur = 0, nxt = 1, fold = 0, pw = 0, ph = 0, M = 0, pr = 0; // fold = how far the crease has travelled from the corner
function drawPad() {
  const box = [[0, 0], [pw, 0], [pw, ph], [0, ph]], c = M - fold, gone = half(box, c, -1), k = clamp(fold / M), s = sheets[cur];
  sheets.forEach((o, i) => { o.style.visibility = i === cur || i === nxt ? 'visible' : 'hidden'; o.style.zIndex = i === cur ? 3 : i === nxt ? 2 : 1; o.inert = i !== cur; if (i !== cur) { o.face.style.clipPath = ''; o.flap.style.clipPath = o.cast.style.clipPath = 'polygon(0 0,0 0,0 0)'; } });
  s.face.style.clipPath = poly(half(box, c, 1));
  s.flap.style.clipPath = poly(gone.map(([x, y]) => { const q = 2 * (x * DX + y * DY - c); return [x - q * DX, y - q * DY]; }));
  s.flap.style.background = `linear-gradient(${ANG}deg, ${s.dataset.b} ${c - 260}px, #fff ${c - 46}px, ${s.dataset.b} ${c}px)`;
  s.cast.style.clipPath = poly(gone);
  s.cast.style.background = `linear-gradient(${ANG}deg, rgb(0 0 0 / .42) ${c}px, transparent ${c + 40 + 130 * Math.sin(k * Math.PI)}px)`;
}
function foldTo(to, ms, done) {
  cancelAnimationFrame(pr); const from = fold, t0 = performance.now(); if (REDUCED) ms = 0;
  (function f(now) { const t = ms ? clamp((now - t0) / ms) : 1; fold = lerp(from, to, t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2); drawPad(); t < 1 ? (pr = requestAnimationFrame(f)) : done?.(); })(t0);
}
const intros = {}; // each toy plays itself the first time its note is on top
function arrive() { const id = sheets[cur].id; tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === cur); t.tabIndex = i === cur ? 0 : -1; }); if (padSeen && intros[id]) { const f = intros[id]; delete intros[id]; f(); } }
let padSeen = false, turning = false;
function turn(n) {
  if (turning || n === cur) return; turning = true; nxt = n;
  foldTo(M + 20, 700, () => { cur = nxt; nxt = (cur + 1) % sheets.length; fold = 0; turning = false; drawPad(); foldTo(REST, 260); arrive(); });
}
tabs.forEach((t, i) => { t.addEventListener('click', () => turn(i)); t.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (i + d + tabs.length) % tabs.length; tabs[n].focus(); turn(n); } }); });
let grab = null;
corner.addEventListener('pointerenter', () => { if (!turning && !grab) foldTo(REST * 1.6, 180); });
corner.addEventListener('pointerleave', () => { if (!turning && !grab) foldTo(REST, 180); });
corner.addEventListener('pointerdown', (e) => { if (turning) return; grab = { x: e.clientX, y: e.clientY, moved: false }; corner.setPointerCapture(e.pointerId); });
corner.addEventListener('pointermove', (e) => {
  if (!grab) return; if (Math.hypot(e.clientX - grab.x, e.clientY - grab.y) > 6) grab.moved = true; if (!grab.moved) return;
  cancelAnimationFrame(pr); const b = pst.getBoundingClientRect(); fold = clamp((M - ((e.clientX - b.left) * DX + (e.clientY - b.top) * DY)) / 2, 0, M); drawPad();
});
const letGo = () => { if (!grab) return; const g = grab; grab = null; if (g.moved) fold > M * 0.2 ? turn(nxt) : foldTo(REST, 300); };
corner.addEventListener('pointerup', letGo); corner.addEventListener('pointercancel', letGo);
let dragged = false; corner.addEventListener('pointermove', () => { if (grab?.moved) dragged = true; });
corner.addEventListener('click', () => { if (dragged) { dragged = false; return; } turn(nxt); });
function sizePad() { pw = pst.clientWidth; ph = pst.clientHeight; M = pw * DX + ph * DY; if (!turning) { fold = REST; drawPad(); } }

/* approve one payment and the app does the rest */
const wait = (t) => new Promise((r) => setTimeout(r, REDUCED ? 0 : t));
const PAYS = [['Designer', 'New homepage', 6500], ['Photographer', 'Product photos', 2400], ['Designer', 'New homepage', 6500]];
const FULL = 40000, nav = [...$('hqnav').children]; let pi = 0, spent = 14000, busyPay = false;
const at = (n) => nav.forEach((x, i) => x.classList.toggle('on', i === n));
function showPay() {
  const [w, t, a] = PAYS[pi]; $('rwho').textContent = w; $('rwhat').textContent = t; $('ramt').textContent = '$' + full(a); at(2); $('req').querySelector('.stamp')?.remove(); $('approve').disabled = false;
  $('req').classList.remove('in'); void $('req').offsetWidth; $('req').classList.add('in'); budget();
}
function budget() { $('bfill').style.width = (spent / FULL) * 100 + '%'; $('bleft').textContent = `$${full(FULL - spent)} left`; }
async function log(n, text, bad) { at(n); const li = document.createElement('li'); li.className = bad ? 'bad' : ''; li.innerHTML = `<i>${bad ? '✕' : '✓'}</i>${text}`; $('feed').append(li); await wait(430); }
async function approve() {
  if (busyPay) return; busyPay = true; $('approve').disabled = true; $('approve').classList.remove('tapme'); $('feed').innerHTML = '';
  const [w, , a] = PAYS[pi], dup = pi === 2; await wait(150);
  if (dup) { await log(2, 'This one was already paid', true); $('req').insertAdjacentHTML('beforeend', '<span class="stamp hit">BLOCKED</span>'); await log(6, 'I got a message about it'); await log(7, 'Saved to the history'); }
  else { await log(2, 'Checked it isn’t a duplicate'); spent += a; budget(); await log(3, 'Budget updated'); await log(6, `${w} and the team told`); $('req').insertAdjacentHTML('beforeend', '<span class="stamp ok hit">PAID</span>'); await log(7, 'Saved to the history'); }
  await wait(dup ? 2600 : 1300); pi = (pi + 1) % 3; if (!pi) spent = 14000; showPay(); $('approve').classList.add('tapme'); busyPay = false;
}
$('approve').addEventListener('click', approve);

/* the launch: every creator stands on a pile of their own subscribers */
const fans = $('fans'), figs = [...fans.querySelectorAll('figure')], cc = $('crowd'), cx = cc.getContext('2d'); let cols = [], fr = 0;
const FC = ['#15140f', '#fff', '#c3121f', '#fff', '#ffd637', '#15140f'];
function layCrowd() {
  const w = cc.clientWidth, H0 = cc.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!w || !H0) return;
  cc.width = w * d; cc.height = H0 * d; cx.setTransform(d, 0, 0, d, 0, 0);
  const gap = w * 0.03, cw = (w - gap * 3) / 4, room = H0 - cw * 0.5625 - 16, pitch = Math.sqrt((cw * room) / 4190), nx = Math.floor(cw / pitch), step = cw / nx;
  cols = figs.map((f, i) => { const n = Math.round(f.dataset.n / 1e4), x = i * (cw + gap); f.style.left = x + 'px'; f.style.width = cw + 'px'; return { f, n, x, nx, step, h: Math.ceil(n / nx) * step, dots: Array.from({ length: n }, (_, k) => ({ x: x + (k % nx) * step, y: H0 - (Math.floor(k / nx) + 1) * step, c: FC[(Math.random() * 6) | 0], dx: rnd(-60, 60) })) }; });
  if (!fr) drawCrowd(1);
}
function drawCrowd(t) { // t runs 0 to 1, bottom rows land first
  cx.clearRect(0, 0, cc.clientWidth, cc.clientHeight);
  for (const c of cols) {
    let top = 0; const s = c.step * 0.74;
    for (let k = 0; k < c.n; k++) { const p = c.dots[k], u = clamp((t * 1.22 - (k / c.n) * 1) / 0.2); if (!u) break; const e = 1 - (1 - u) ** 2; if (u > 0.6) top = cc.clientHeight - p.y; cx.fillStyle = p.c; cx.fillRect(p.x + p.dx * (1 - e), p.y - 190 * (1 - e), s, s); }
    c.f.style.setProperty('--up', -top + 'px');
  }
}
function launchIt() {
  cancelAnimationFrame(fr); countUp($('subs'), 81e6, 2600); if (REDUCED) return drawCrowd(1); const t0 = performance.now();
  (function f(now) { const t = clamp((now - t0) / 2600); drawCrowd(t < 1 ? 1 - (1 - t) ** 1.6 : 1); fr = t < 1 ? requestAnimationFrame(f) : 0; })(t0);
}
$('go').addEventListener('click', launchIt);

/* Truboo: search the chat, pull the proof, answer */
const ASK = [
  [['#website', 'Leo: new site’s done!!'], ['#testing', 'Mia: the contact form still doesn’t send'], 'Not yet. The contact form isn’t sending, so I asked Leo to take a look.'],
  [['#sales, Tuesday', 'let’s quote them $9,500'], ['#sales, Thursday', 'ok going with $11,200, final'], '$11,200. It was $9,500 on Tuesday, then you changed it on Thursday.'],
  [['#legal', 'the contract is ready'], ['#legal', 'just waiting on you to sign it'], 'You are. It’s been waiting on your signature since Monday.'],
  [['#website', 'new site goes live Friday!!'], ['#testing', 'no messages since Monday'], 'Heads up. The new website goes live Friday and nobody’s tested it.'],
];
const pile = $('pile'), qs = [...document.querySelectorAll('.ask__qs button')]; let asking = 0;
pile.innerHTML = Array.from({ length: 60 }, () => `<i style="--w:${rnd(35, 85) | 0}%"></i>`).join('');
async function askIt(q) {
  const run = ++asking, bits = [...pile.children].filter((b) => b.offsetWidth), out = $('answer'), [a, b, says] = ASK[q];
  qs.forEach((x, i) => x.classList.toggle('on', i === q)); out.innerHTML = ''; $('askwho').textContent = q === 3 ? 'Nobody asked. It noticed.' : 'You asked'; $('askwho').classList.toggle('alert', q === 3); bits.forEach((x) => (x.className = ''));
  if (!REDUCED) for (let i = 0; i < bits.length + 8; i += 4) { bits.forEach((x, k) => x.classList.toggle('hot', k >= i - 8 && k < i)); await wait(38); if (run !== asking) return; }
  bits.forEach((x) => x.classList.remove('hot'));
  for (const [i, [ch, t]] of [a, b].entries()) { bits[(q * 13 + i * 17 + 7) % bits.length].classList.add('hit'); const p = document.createElement('p'); p.innerHTML = `<b>${ch}</b><br>${t}`; out.append(p); await wait(480); if (run !== asking) return; }
  const p = document.createElement('p'); p.className = 'says'; p.textContent = says; out.append(p);
  if (q !== 3) return;
  const yes = document.createElement('button'); yes.className = 'ask__yes tapme'; yes.textContent = 'Ask Mia to test it'; p.append(yes);
  yes.addEventListener('click', () => { yes.remove(); p.textContent = 'Done. I asked Mia, and I’ll check on it tomorrow.'; p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; });
}
$('self').addEventListener('click', () => askIt(3));
qs.forEach((b, i) => b.addEventListener('click', () => askIt(i)));

/* which ad works: loose notes become a chart */
// name, calls, how many of them bought, what they spent
const BARS = [['--pink', 'Flyers', 11, 2, 1800], ['--ledger', 'Google', 6, 5, 24600], ['--blue', 'Email', 4, 3, 5200], ['--yellow', 'Radio', 3, 1, 900]], area = $('bars'); let view = 0, turnNo = 0; // 0 a mess, 1 by calls, 2 by money
const bits2 = BARS.flatMap(([c, , n], col) => Array.from({ length: n }, (_, k) => { const el = document.createElement('i'); el.style.setProperty('--c', `var(${c})`); area.append(el); return { el, col, k, x: Math.random(), y: Math.random(), r: rnd(-40, 40) }; }));
BARS.forEach(([, t], i) => area.insertAdjacentHTML('beforeend', `<b class="barname" style="left:${3 + i * 25}%">${t}</b><b class="barsum" style="left:${i * 25 - 0.5}%"></b>`));
function layBars() { area.classList.toggle('sorted', view > 0);
  const w = area.clientWidth, h = area.clientHeight, bw = w * 0.19, room = h - 112, floor = h - 30;
  bits2.forEach((b) => { const [, , n, won, sum] = BARS[b.col], bh = view === 2 ? Math.max((room * sum) / 24600 / won, 5) : room / 11, gone = view === 2 && b.k >= won;
    b.el.style.width = bw + 'px'; b.el.style.height = Math.max(bh - 3, 4) + 'px'; b.el.style.opacity = gone ? 0 : 1; b.el.style.transitionDelay = view === 1 && !REDUCED ? (b.k * 4 + b.col) * 0.018 + 's' : '0s';
    b.el.style.transform = view ? `translate(${w * (0.03 + b.col * 0.25)}px,${floor - (b.k + 1) * bh}px)` : `translate(${b.x * (w - bw)}px,${20 + b.y * (h - 70)}px) rotate(${b.r}deg)`; });
  area.querySelectorAll('.barsum').forEach((el, i) => { const [, , n, , sum] = BARS[i]; el.textContent = view === 2 ? '$' + full(sum) : n; el.style.bottom = 34 + (view === 2 ? (room * sum) / 24600 : (room * n) / 11) + 'px'; });
}
async function show(v) {
  const me = ++turnNo; view = v; area.querySelector('.stamp')?.remove(); layBars(); $('count2').textContent = v === 1 ? 'Follow the money' : 'Count the calls'; $('barsay').textContent = v === 1 ? 'Flyers got the most calls.' : 'Flyers got the most calls. Google made the most money.';
  await wait(v === 1 ? 1300 : 750); if (me !== turnNo) return;
  area.insertAdjacentHTML('beforeend', `<span class="stamp hit${v === 2 ? ' ok' : ''}" style="left:${v === 2 ? 23 : 0}%;top:0">${v === 1 ? 'MOST CALLS' : 'MOST MONEY'}</span>`); $('count2').classList.toggle('tapme', v === 1);
}
$('count2').addEventListener('click', () => show(view === 1 ? 2 : 1));

document.querySelectorAll('.who input').forEach((r) => r.addEventListener('change', () => { document.querySelector('#padform textarea').placeholder = r.dataset.ask; }));

/* ---------- wiring ---------- */
intros.ops = () => setTimeout(approve, 700);
intros.marketing = launchIt;
intros.agents = () => askIt(3); // it speaks first
intros.data = () => setTimeout(() => { if (!view) show(1); }, REDUCED ? 0 : 700);
function resize() { measure(); slips.forEach(reach); sizePad(); layCrowd(); layBars(); if (word.ready) word.settle(); if (word2.ready || REDUCED) word2.settle(); wake(); }
showPay(); resize(); arrive();
seen(pst, () => { padSeen = true; arrive(); }, 0.35);
REDUCED ? word.settle() : word.scatter(); word.ready = true; word.wake();
let lastW = innerWidth, lastH = innerHeight;
addEventListener('resize', () => { if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 120 && innerWidth < 760) return; lastW = innerWidth; lastH = innerHeight; resize(); });
addEventListener('load', resize); document.fonts?.ready.then(resize); document.fonts?.addEventListener('loadingdone', resize); // the handwriting font can land late
addEventListener('scroll', () => { wake(); document.body.classList.toggle('past', scrollY > innerHeight * 0.6); }, { passive: true });
new IntersectionObserver(([e]) => { word.on = e.isIntersecting; }).observe($('word'));
new IntersectionObserver(([e]) => { word2.on = e.isIntersecting; if (e.isIntersecting) { if (!word2.ready && !REDUCED) word2.scatter(); word2.ready = true; word2.wake(); } }, { threshold: 0.3 }).observe($('word2'));
