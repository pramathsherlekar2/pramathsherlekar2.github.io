// Hover, tilt and depth for the page itself: the stretching name, the leaning cards and the menu marker.
const FX = (() => {
  const $ = q => document.querySelector(q), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const at = { x: -999, y: -999, inside: false }, near = (x, y, r) => clamp(1 - Math.hypot(at.x - x, at.y - y) / r);
  if (mouse) { addEventListener('pointermove', e => { at.x = e.clientX; at.y = e.clientY; at.inside = true; at.over = e.target; }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => { at.x = at.y = -999; at.inside = false; }); }

  // The name: letters widen and rise as the pointer comes close
  const letters = []; document.querySelectorAll('#name>span').forEach(s => { const word = s.textContent; s.textContent = ''; for (const c of word) { const b = document.createElement('b'); b.textContent = c; b.setAttribute('aria-hidden', 'true'); s.append(b); letters.push({ b, k: 0 }); } }); $('#name').setAttribute('aria-label', 'Pramath Sherlekar');
  const nameBox = () => $('#name').getBoundingClientRect();
  // Cards lean towards the pointer and catch a little light
  const cards = [...document.querySelectorAll('.job article,#contact>div')].map(el => ({ el, x: 0, y: 0, o: 0 }));
  // One marker slides between the menu links; it rests on the section being read
  const nav = $('nav'), links = [...nav.querySelectorAll('a')], mark = document.createElement('i'); nav.prepend(mark); let hot = null, now = null; const place = () => { const a = hot || now; mark.style.opacity = a ? 1 : 0; if (a) { mark.style.width = a.offsetWidth + 'px'; mark.style.transform = `translateX(${a.offsetLeft}px)`; } };
  links.forEach(a => { a.addEventListener('pointerenter', () => { hot = a; place(); }); a.addEventListener('focus', () => { hot = a; place(); }); a.addEventListener('blur', () => { hot = null; place(); }); }); nav.addEventListener('pointerleave', () => { hot = null; place(); }); addEventListener('resize', place);
  const layers = [...document.querySelectorAll('.say')].map(el => [...el.children]);

  return { at, near, mouse, calm,
    here(id, tint) { const a = links.find(l => l.hash === id) || null; if (nav.tint !== tint) { nav.tint = tint; nav.style.setProperty('--now', tint); } if (a !== now) { if (now) now.removeAttribute('aria-current'); now = a; if (a) a.setAttribute('aria-current', 'true'); place(); } },
    frame(dt, opening) {
      if (calm || !mouse) return; const k = 1 - Math.exp(-dt * 11);
      const zone = opening > .05 && nameBox(); if (zone && (letters.some(l => l.on) || (at.x > zone.left - 90 && at.x < zone.right + 90 && at.y > zone.top - 90 && at.y < zone.bottom + 90))) { const box = letters.map(l => l.b.getBoundingClientRect()); letters.forEach((l, i) => { const r = box[i], g = near(r.left + r.width / 2, r.top + r.height / 2, r.height * 2.1); l.k += (g * g * (3 - 2 * g) - l.k) * k; if (l.k > .004 || l.on) { l.on = l.k > .004; l.b.style.fontStretch = l.on ? `calc((var(--w,100) + ${(l.k * 46).toFixed(1)})*1%)` : ''; l.b.style.transform = l.on ? `translateY(${(-l.k * 7).toFixed(1)}px)` : ''; } }); }
      for (const c of cards) { const r = c.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; const over = at.inside && at.over && c.el.contains(at.over), px = clamp((at.x - r.left) / r.width), py = clamp((at.y - r.top) / r.height), fx = at.inside ? at.x / innerWidth - .5 : 0, fy = at.inside ? at.y / innerHeight - .5 : 0;
        c.x += ((over ? (px - .5) * 7 : fx * 2) - c.x) * k; c.y += ((over ? (.5 - py) * 5 : -fy * 1.5) - c.y) * k; c.o += ((over ? 1 : 0) - c.o) * k; const mv = `${c.x.toFixed(2)},${c.y.toFixed(2)},${c.o.toFixed(2)},${fx.toFixed(3)},${fy.toFixed(3)},${over ? px + py : 0}`; if (mv === c.mv) continue; c.mv = mv; c.el.style.transform = `perspective(1100px) translate3d(${(-fx * 9).toFixed(2)}px,${(-fy * 7).toFixed(2)}px,0) rotateX(${c.y.toFixed(2)}deg) rotateY(${c.x.toFixed(2)}deg)`; c.el.style.setProperty('--lx', (px * 100).toFixed(1) + '%'); c.el.style.setProperty('--ly', (py * 100).toFixed(1) + '%'); c.el.style.setProperty('--lo', c.o.toFixed(3)); }
    },
    // Heading and paragraph drift at different speeds, so the words sit in front of the sky
    sky(t, mx, my) { if (!calm) layers.forEach((kids, i) => { const d = clamp(t - i - .5, -1, 1); kids.forEach((e, n) => { const v = `translate3d(${(-mx * (n ? 7 : 16)).toFixed(1)}px,${(-d * (n ? 14 : 34) - my * (n ? 4 : 9)).toFixed(1)}px,0)`; if (e.was !== v) e.style.transform = e.was = v; }); }); }
  };
})();
