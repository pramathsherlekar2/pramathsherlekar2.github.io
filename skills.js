// Skills: round tokens with real weight. They drop into their trays, bump into each other, and can be picked up and thrown.
{
const box = document.querySelector('#skills'), trays = [...box.querySelectorAll('.tray')], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const $$ = q => box.querySelector(q), all_ = [...box.querySelectorAll('.tray li')];

// What each skill is for, and the projects whose code really uses it
const ALL = ['aarvi', 'unprocrastinate', 'datakriti', 'clearbalance'], SHOW = { aarvi: ['AARVI', '#2fc4b2'], unprocrastinate: ['Unprocrastinate', '#ff7f9c'], datakriti: ['DataKriti', '#b79cff'], clearbalance: ['ClearBalance', '#a9c78f'] };
const NOTES = {
  'Python': ['The language I use for data and machine learning.'], 'C++': ['My programming practicals at college are written in it.'],
  'HTML': ['The structure under every page I build.', ALL], 'CSS': ['Layout, colour and movement. In my projects I use Tailwind.', ALL], 'React': ['Every screen in my four projects is built with it.', ALL],
  'Node.js': ['Runs the server behind each project, with Express.', ALL], 'Supabase': ['Handles AARVI’s logins and the care plans families share.', ['aarvi']],
  'NumPy': ['Fast maths on grids of numbers, the heart of machine learning.'], 'Pandas': ['For cleaning up tables of data and asking them questions.'], 'Machine learning': ['Teaching computers from examples. Half of my AI security goal.'], 'Claude': ['The AI I build with. This website was made with it.'],
  'Git': ['Keeps every version of my code, so I can experiment safely.', ALL], 'GitHub': ['Where the code for all four projects lives.', ALL], 'VS Code': ['The editor I write and fix my code in.']
};
const flaps = Array.from({ length: 16 }, () => $$('.flaps').appendChild(document.createElement('b'))), drum = $$('.drum'), say = $$('#say'), where = $$('.where'), ABC = 'abcdefghijklmnopqrstuvwxyzABCDEFGHILMNPRS+'; let turn = 0, now = null;
function flip(word) {
  clearInterval(turn); const left = flaps.map((b, i) => (b.textContent || '') === (word[i] || '').trim() ? 0 : 3 + (i * 7 % 4) + (i >> 1)); let n = 0; if (calm) { flaps.forEach((b, i) => b.textContent = (word[i] || '').trim()); return; }
  turn = setInterval(() => { n++; let busy = false; flaps.forEach((b, i) => { if (!left[i]) return; busy = true; left[i]--; b.textContent = left[i] ? (i < word.length + 1 ? ABC[(n * 5 + i * 11) % ABC.length] : '') : (word[i] || '').trim(); b.className = 'f' + n % 2; }); if (!busy) clearInterval(turn); }, 75);
}
// Put one skill on the board
function pick(li, asked) {
  if (li === now) return; const word = li.querySelector('span').textContent, [text, used = []] = NOTES[word], tray = li.closest('.tray'), old = now; if (old) old.classList.remove('now'); now = li; li.classList.add('now');
  flip(word); say.setAttribute('aria-live', asked ? 'polite' : 'off'); say.textContent = text; if (asked) say.prepend(Object.assign(document.createElement('span'), { textContent: word + '. ', style: 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)' }));
  const link = (ids, words) => { const a = document.createElement('a'); a.href = '#' + ids[0]; for (const id of ids) { const i = document.createElement('i'); i.style.setProperty('--d', SHOW[id][1]); a.append(i); } a.append(words); return a; };
  where.replaceChildren(...(used.length ? [Object.assign(document.createElement('span'), { textContent: 'Used in' }), ...(used.length === 4 ? [link(used, 'all four projects')] : used.map(id => link([id], SHOW[id][0])))] : []));
  const pic = li.querySelector('img,svg').cloneNode(true); [...drum.children].forEach(o => { o.className.baseVal === undefined ? o.className = 'out' : o.setAttribute('class', 'out'); setTimeout(() => o.remove(), calm ? 0 : 500); }); if (!calm) pic.setAttribute('class', 'in'); drum.append(pic); if (!calm) { void pic.getBoundingClientRect(); pic.removeAttribute('class'); }
  for (const t of trays) t.classList.toggle('lit', calm && t === tray); if (calm) return;
  // The light runs along the pipe, the cogs click round one step, and the skill hops when it arrives
  const step = pick.n = (pick.n || 0) + 1; box.querySelectorAll('.cog').forEach((c, i) => c.style.transform = `rotate(${step * [360 / 14, -36, 20][i]}deg)`);
  const pipe = $$('.main'), dot = pipe.firstElementChild, wide = pipe.offsetWidth, arrive = () => { if (now !== li) return; tray.classList.add('lit'); if (self.skills && !asked) self.skills.hop(li); };
  if (!wide) return arrive(); const from = wide * .69 - 22, to = tray.offsetLeft + tray.offsetWidth / 2 - pipe.offsetLeft - 22; if (pick.run) pick.run.cancel(); const run = pick.run = dot.animate([{ transform: `translateX(${from}px)`, opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .88 }, { transform: `translateX(${to}px)`, opacity: 0 }], { duration: 260 + Math.abs(to - from) * .7, easing: 'cubic-bezier(.5,0,.6,1)' }); run.onfinish = arrive;
}
// Until someone picks a skill, the board shows them one after another
const hold = $$('.hold'), tour = { on: !calm, near: false, wait: 0, i: 0 }, order = [4, 9, 0, 6, 8, 11, 2, 7, 1, 13, 5, 3, 12, 10];
const chosen = li => { tour.wait = 14; pick(li, true); };
all_.forEach(li => { li.tabIndex = 0; li.addEventListener('click', () => chosen(li)); li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); chosen(li); if (self.skills) self.skills.hop(li); } }); });
hold.hidden = calm; hold.addEventListener('click', () => { tour.on = !tour.on; tour.wait = 0; hold.textContent = tour.on ? 'Pause' : 'Play'; });
new IntersectionObserver(e => { tour.near = e[0].isIntersecting; }, { threshold: .12 }).observe(box);
if (calm) pick(all_[4]); else setInterval(() => { if (!tour.near || document.hidden || !tour.on || box.querySelector('.board:hover,.board :focus-visible')) return; if (tour.wait-- > 0) return; tour.wait = 4; pick(all_[order[tour.i++ % order.length]]); }, 1000);

if (!calm) {
  box.classList.add('live'); const G = 2600, T0 = [];
  const all = trays.map((el, n) => { const pit = el.querySelector('ul'); return { el, pit, n, w: 0, h: 0, list: [...pit.children].map((li, i) => ({ li, i, n, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, r: 50, on: false, held: false, home: true, squash: 0, wait: 0 })) }; });
  const toks = all.flatMap(t => t.list); let seen = false, near = false, raf = 0, last = 0, drag = null, sy = scrollY; void T0;
  function measure() { for (const t of all) { const w = t.w, r = t.list[0].li.offsetWidth / 2; t.w = t.pit.clientWidth; t.h = t.pit.clientHeight; for (const k of t.list) { k.r = r; if (w && k.on) { k.x = Math.min(Math.max(k.x * t.w / w, r), t.w - r); k.y = Math.min(k.y, t.h - r); } } } }
  function drop() { measure(); let q = 0; for (const t of all) t.list.forEach((k, i) => { k.on = false; k.wait = .25 + t.n * .16 + i * .42; const lanes = Math.max(1, Math.floor(t.w / (k.r * 2))); void lanes; k.born = true; k.x = t.w / 2; k.y = 8; k.vx = ((i * 53 + t.n * 29) % 21 - 10) * 16; k.vy = 60; k.a = ((i * 71 + t.n * 17) % 41 - 20) * .03; k.va = k.vx * .02; q++; }); void q; }
  const wake = () => { if (!raf && near) { last = 0; raf = requestAnimationFrame(frame); } };
  function step(h) {
    for (const t of all) {
      for (const k of t.list) {
        if (k.wait > 0) { k.wait -= h; if (k.wait <= 0) k.on = true; else continue; }
        if (k.held) { const nx = drag.x, ny = drag.y; k.vx = k.vx * .7 + (nx - k.x) / h * .3; k.vy = k.vy * .7 + (ny - k.y) / h * .3; k.x = nx; k.y = ny; k.va = k.vx * .0016; k.a += (Math.max(-.5, Math.min(.5, k.vx * .0007)) - k.a) * .15; continue; }
        // Thrown out of its tray: it hops back in an arc
        if (k.x < k.r - 6 || k.x > t.w - k.r + 6) { k.home = false; }
        if (!k.home) { const mid = Math.min(Math.max(k.x, k.r), t.w - k.r); k.vx += ((mid - k.x) * 26 - k.vx * 5) * h; if (Math.abs(mid - k.x) < 3) { k.home = true; } else if (k.y > -k.r * 1.2) k.vy = Math.min(k.vy, -620); }
        k.vy += G * h; k.vx *= 1 - .35 * h; k.x += k.vx * h; k.y += k.vy * h; k.a += k.va * h; k.va += (-k.a * 60 - k.va * 5) * h; // weighted at the bottom, so logos end up upright
        if (k.y > t.h - k.r) { k.y = t.h - k.r; if (k.vy > 120) { k.squash = Math.min(1, k.vy / 1500); k.va += k.vx * .012; } k.vy = k.vy > 90 ? -k.vy * .46 : 0; k.vx *= .96; }
        if (k.home) { if (k.x < k.r) { k.x = k.r; k.vx = Math.abs(k.vx) * .5; } if (k.x > t.w - k.r) { k.x = t.w - k.r; k.vx = -Math.abs(k.vx) * .5; } }
      }
      for (let pass = 0; pass < 3; pass++) for (let i = 0; i < t.list.length; i++) for (let j = i + 1; j < t.list.length; j++) {
        const a = t.list[i], b = t.list[j]; if (!a.on || !b.on || a.born || b.born || !a.home || !b.home) continue; let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01; const min = a.r + b.r + 3; if (d >= min) continue; dx /= d; dy /= d;
        const push = (min - d) / 2, fa = a.held ? 0 : b.held ? 2 : 1, fb = b.held ? 0 : a.held ? 2 : 1; a.x -= dx * push * fa; a.y -= dy * push * fa; b.x += dx * push * fb; b.y += dy * push * fb;
        const v = (b.vx - a.vx) * dx + (b.vy - a.vy) * dy; if (v < 0) { const p = -v * (v < -90 ? 1.42 : 1) / 2; a.vx -= dx * p * fa; a.vy -= dy * p * fa; b.vx += dx * p * fb; b.vy += dy * p * fb; a.va -= dy * v * .0011; b.va += dy * v * .0011; if (v < -300) a.squash = b.squash = Math.min(.8, -v / 1500); }
      }
      for (const k of t.list) if (k.on && k.home && !k.held) { k.x = Math.min(Math.max(k.x, k.r), t.w - k.r); if (k.y > t.h - k.r) k.y = t.h - k.r; }
    }
  }
  function paint(h) { let busy = false; for (const k of toks) { let z = 1; if (k.born) { z = Math.min(1, .32 + Math.max(0, k.y - 8) / (k.r * 1.5)); if (z === 1) k.born = false; } k.squash = Math.max(0, k.squash - h * 5); const s = Math.sin(k.squash * Math.PI) * .16; k.li.style.transform = `translate3d(${(k.x - k.r).toFixed(1)}px,${(k.y - k.r + s * k.r).toFixed(1)}px,0) rotate(${k.a.toFixed(3)}rad) scale(${((1 + s) * z).toFixed(3)},${((1 - s) * z).toFixed(3)})`; k.li.style.visibility = k.on ? 'visible' : 'hidden'; if (k.wait > 0 || k.held || !k.home || Math.hypot(k.vx, k.vy) > 14 || Math.abs(k.va) > .06 || k.squash > 0) busy = true; } return busy; }
  let quiet = 0;
  function frame(ms) {
    raf = 0; const dt = last ? Math.min(.05, (ms - last) / 1000) : 1 / 60; last = ms; for (let left = dt; left > 0; left -= 1 / 240) step(Math.min(left, 1 / 240));
    quiet = paint(dt) ? 0 : quiet + 1; if (near && quiet < 20) raf = requestAnimationFrame(frame); // rests completely once everything has settled
  }
  new IntersectionObserver(e => { near = e[0].isIntersecting; if (near && !seen && e[0].intersectionRatio > .25) { seen = true; drop(); } if (near && seen) { quiet = 0; wake(); } else if (!near) { cancelAnimationFrame(raf); raf = 0; } }, { threshold: [0, .3] }).observe(box);
  addEventListener('resize', () => { if (seen) { measure(); quiet = 0; wake(); } });
  // Scrolling jolts the trays a little
  addEventListener('scroll', () => { const d = scrollY - sy; sy = scrollY; if (!near || !seen || Math.abs(d) < 34) return; for (const k of toks) if (k.on && !k.held && !k.born && k.y > 0) { k.vy -= Math.min(420, Math.abs(d) * 3.4) * (.6 + (k.i * 7 % 5) * .1); k.vx += ((k.i * 13 + k.n * 5) % 7 - 3) * 16; } quiet = 0; wake(); }, { passive: true });
  const local = (k, e) => { const r = all[k.n].pit.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  for (const k of toks) {
    k.li.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; e.preventDefault(); const [x, y] = local(k, e); k.li.setPointerCapture(e.pointerId); k.held = true; k.wait = 0; k.on = true; k.vx = k.vy = 0; drag = { k, ox: k.x - x, oy: k.y - y, x: k.x, y: k.y }; k.li.classList.add('held'); quiet = 0; wake(); });
    k.li.addEventListener('pointermove', e => { if (!k.held) return; const [x, y] = local(k, e); drag.x = x + drag.ox; drag.y = Math.min(y + drag.oy, all[k.n].h - k.r); quiet = 0; wake(); });
    const drop1 = () => { if (!k.held) return; k.held = false; k.home = true; drag = null; const s = Math.hypot(k.vx, k.vy), m = 2600; if (s > m) { k.vx *= m / s; k.vy *= m / s; } k.li.classList.remove('held'); quiet = 0; wake(); }; k.li.addEventListener('pointerup', drop1); k.li.addEventListener('pointercancel', drop1);
    k.li.addEventListener('click', () => { if (Math.hypot(k.vx, k.vy) < 200) { k.vy = -760; k.va = (k.i % 2 ? 1 : -1) * 13; quiet = 0; wake(); } }); // a tap makes it jump
  }
  // Pressing a heading tosses its whole tray in the air
  for (const t of all) t.el.querySelector('button').addEventListener('click', () => { t.list.forEach((k, i) => { k.vy = -900 - (i * 97 % 5) * 70; k.vx += (i - (t.list.length - 1) / 2) * 60; k.va = (i % 2 ? 1 : -1) * 11; }); quiet = 0; wake(); });
  self.skills = { settle() { seen = near = true; measure(); drop(); for (let i = 0; i < 240 * 9; i++) step(1 / 240); paint(1); }, toks, step, paint, pick, tour, hop(li) { const k = toks.find(q => q.li === li); if (k && k.on && !k.held && !k.born) { k.vy = -760; k.va = 9; quiet = 0; wake(); } } };
}
}
