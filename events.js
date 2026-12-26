// Badges hang from their hooks like small pendulums: scrolling, swiping and the mouse set them swinging. Nothing runs once they are still.
(() => {
const rail = document.querySelector('#rail'), box = document.querySelector('#events'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, tags = [...rail.children].map((li, i) => ({ li, a: 0, v: 0, y: 0, vy: 0, in: calm, wait: .1 + i * .07, len: .85 + (i * 37 % 10) / 28 }));
if (!calm) {
  let run = 0, near = false, last = 0, sy = scrollY, sx = 0, quiet = 0;
  for (const t of tags) { t.y = -520; t.li.style.transform = 'translateY(-520px)'; }
  const step = dt => { let busy = false;
    for (const t of tags) {
      if (!t.in) { if ((t.wait -= dt) > 0) { busy = true; continue; } t.in = true; t.v = (t.len - 1) * 3; }
      for (let n = 0; n < 2; n++) { const h = dt / 2; t.vy += (-t.y * 90 - t.vy * 11) * h; t.y += t.vy * h; t.v += (-Math.sin(t.a) * 34 / t.len - t.v * 1.25) * h; t.a = Math.max(-.5, Math.min(.5, t.a + t.v * h)); }
      if (Math.abs(t.a) + Math.abs(t.v) * .2 > .002 || Math.abs(t.y) + Math.abs(t.vy) > .5) busy = true; else { t.a = t.v = t.y = t.vy = 0; }
      t.li.style.transform = `translate3d(0,${t.y.toFixed(1)}px,0) rotate(${t.a.toFixed(4)}rad)`;
    } return busy; };
  const loop = ms => { const dt = Math.min(.033, (ms - last) / 1000 || .016); last = ms; run = near && step(dt) ? requestAnimationFrame(loop) : 0; };
  const wake = () => { if (!run && near) { last = performance.now(); run = requestAnimationFrame(loop); } };
  new IntersectionObserver(e => { near = e[0].isIntersecting; wake(); }, { threshold: 0, rootMargin: '0px 0px -12% 0px' }).observe(rail);
  const push = (t, v) => { if (t.in) { t.v = Math.max(-3.2, Math.min(3.2, t.v + v)); } };
  addEventListener('scroll', () => { const d = scrollY - sy; sy = scrollY; if (!near) return; tags.forEach((t, i) => push(t, Math.max(-60, Math.min(60, d)) * .0042 * (i % 2 ? 1 : -1) * t.len)); wake(); }, { passive: true });
  rail.addEventListener('scroll', () => { const d = rail.scrollLeft - sx; sx = rail.scrollLeft; for (const t of tags) push(t, Math.max(-50, Math.min(50, d)) * .014 * t.len); wake(); }, { passive: true });
  rail.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const li = e.target.closest('li'), t = tags.find(q => q.li === li); if (t) { push(t, -Math.max(-30, Math.min(30, e.movementX)) * .035); wake(); } });
  self.events = { step, tags, settle() { for (const t of tags) { t.in = true; t.a = t.v = t.y = t.vy = 0; } step(.001); } };
}
// Each row of badges hangs from its own rail
const bars = () => { rail.parentNode.querySelectorAll('.bar').forEach(b => b.remove()); for (const y of new Set(tags.map(t => t.li.offsetTop))) { const b = document.createElement('i'); b.className = 'bar'; b.style.top = y + 2 + 'px'; box.insertBefore(b, rail); } };
bars(); if (self.ResizeObserver) new ResizeObserver(bars).observe(rail);

// Certificates open full size, with the project they belong to
const view = document.querySelector('#cert'), pic = view.querySelector('img'), words = view.querySelector('p'), link = view.querySelector('a'), all = [...box.querySelectorAll('[data-cert]')]; let at = 0;
const show = i => { at = (i + all.length) % all.length; const b = all[at], name = b.querySelector('b').textContent, prize = b.querySelector('em'), more = b.querySelector('.low span') || b.querySelector('span'), date = b.closest('#shelf') ? more.textContent.slice(name.length) : more.textContent, go = b.dataset.go;
  pic.src = `certs/${b.dataset.cert}.webp`; pic.alt = `Certificate: ${name}, Pramath Sherlekar`; words.replaceChildren(Object.assign(document.createElement('b'), { textContent: name }), (prize ? prize.textContent + ', ' : '') + date); link.hidden = !go; if (go) { link.href = '#' + go; link.textContent = 'See ' + b.querySelector('strong').textContent; } };
all.forEach((b, i) => b.addEventListener('click', () => { show(i); view.showModal(); view.scrollTop = 0; }));
view.addEventListener('click', e => { const s = e.target.dataset.step; if (e.target === view || e.target === link || s === '0') view.close(); else if (s) show(at + +s); });
view.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
})();
