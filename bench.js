// The bench: sets the light and camera, and ties the scroll position to what the character does.
{
const $ = q => document.querySelector(q), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const name = $('#name'), opening = $('#top'), STEPS = 4;
const jobs = [...document.querySelectorAll('.job')].map(el => ({ el, title: el.querySelector('h2'), items: [...el.querySelectorAll('ol li')], progress: 0, enter: 0, active: 0, t: 0, grow: 0 }));

// Page behaviour that works even without 3D
const about = $('#about'), says = [...document.querySelectorAll('.say')], card = $('#contact'), skillBox = $('#skills');
let hero = 0, end = 0, sky = 0, line = 1e6, cover = 1e6;
// Where everything sits is measured once, and again only when the page itself changes size. Scrolling then costs almost nothing.
let V = innerHeight, pageW = 0; const spots = {};
function survey() { const y = scrollY, top = el => el.getBoundingClientRect().top + y; V = jobs[0].el.firstElementChild.offsetHeight; pageW = innerWidth; for (const j of jobs) { j.top = top(j.el); j.long = j.el.offsetHeight; } spots.skills = top(skillBox); spots.events = top($('#events')); spots.about = top(about); spots.aboutLong = about.offsetHeight; spots.card = top(card); }
function shut(j) { if (!j.open) return; j.open = false; j.sheet.classList.remove('open'); j.stack.setAttribute('aria-expanded', 'false'); }
function read() {
  const H = V, y = scrollY; hero = clamp(y / H); line = spots.about - y; end = ss(.6, .15, (spots.card - y) / H); cover = spots.skills - y; sky = line > 0 ? 0 : clamp(-line / (spots.aboutLong - H)) * 5;
  { const m = H * .5, c = jobs.findIndex(j => j.top - y <= m && j.top + j.long - y > m); if (end > .5) FX.here('#contact', '#b26d10'); else if (line <= m) FX.here('#about', '#4d4488'); else if (spots.events - y <= m) FX.here('#events', '#8a4b00'); else if (cover <= m) FX.here('#skills', '#b23a20'); else FX.here(c < 0 ? '' : '#aarvi', ['#176d65', '#670626', '#55389e', '#5a3e2b'][c] || '#176d65'); }
  for (const j of jobs) {
    const top = j.top - y; j.enter = clamp(1 - top / H); j.progress = clamp(-top / (j.long - H)) * STEPS;
    const n = Math.min(STEPS - 1, Math.floor(j.progress));
    if (n !== j.active) { j.active = n; shut(j); j.items.forEach((li, i) => { li.classList.toggle('on', i === n); li.firstElementChild.setAttribute('aria-expanded', i === n); }); }
  }
}
// Each card can turn its steps over to show what the project is built with; scrolling on to the next step turns it back
for (const j of jobs) { j.bars = j.items.map(li => li.appendChild(document.createElement('i'))); j.sheet = j.el.querySelector('.sheet'); j.stack = j.el.querySelector('.stack'); j.stack.addEventListener('click', () => { if (j.open) return shut(j); j.open = true; j.sheet.classList.add('open'); j.stack.setAttribute('aria-expanded', 'true'); }); }
for (const j of jobs) j.items.forEach((li, i) => li.firstElementChild.addEventListener('click', () => scrollTo({ top: j.el.offsetTop + (j.el.offsetHeight - innerHeight) * (i + .84) / STEPS, behavior: calm ? 'auto' : 'smooth' })));
$('#copy').addEventListener('click', async e => {
  try { await navigator.clipboard.writeText('pramathsherlekar2@gmail.com'); e.target.textContent = 'Email copied'; e.target.classList.add('ok'); }
  catch { const r = document.createRange(); r.selectNodeContents($('#mail')); getSelection().removeAllRanges(); getSelection().addRange(r); e.target.textContent = 'Email selected, now copy it'; }
  setTimeout(() => { e.target.textContent = 'Copy email'; e.target.classList.remove('ok'); }, 2500);
});
addEventListener('scroll', read, { passive: true }); survey(); read(); if (self.ResizeObserver) new ResizeObserver(() => { survey(); read(); }).observe(document.querySelector('main'));

let gl; try { gl = new T.WebGLRenderer({ canvas: $('#stage'), antialias: true, stencil: false, powerPreference: 'high-performance' }); } catch { $('#stage').remove(); Load.done(); }
if (gl) {
  gl.outputEncoding = T.sRGBEncoding; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.shadowMap.autoUpdate = false;
  gl.setPixelRatio(Math.min(devicePixelRatio, LITE ? 1.35 : 1.5, Math.sqrt(2.3e6 / (innerWidth * innerHeight)))); // sharp, but never more pixels than an ordinary graphics chip can fill
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 80); scene.background = C('#17594a');
  const air = new T.HemisphereLight(C('#ffffff'), C('#7fa899'), .66); scene.add(air);
  const sun = new T.DirectionalLight(C('#fff6e6'), .72); sun.position.set(-5, 9, 4.5); sun.castShadow = true; scene.add(sun.target); sun.shadow.mapSize.setScalar(LITE ? 896 : 1536);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 24 }); sun.shadow.radius = 5; sun.shadow.normalBias = .03; scene.add(sun);

  const rim = new T.DirectionalLight(C('#7fd8be'), .3); rim.position.set(7, 3, -5); scene.add(rim);

  // The office and the desk. A clear sheet over the desk catches the shadows.
  const office = makeOffice(), EDGE = office.EDGE; scene.add(office.root);
  const shade = new T.Mesh(new T.PlaneGeometry(13, 7.6), new T.ShadowMaterial({ color: C('#04140f'), opacity: .36 })); shade.rotation.x = -Math.PI / 2; shade.position.set(0, .003, EDGE + 3.8); shade.receiveShadow = true; shade.renderOrder = 2; scene.add(shade);
  const lamps = [], him = makePerson(), stations = [aarvi(), unprocrastinate(), dataKriti(), clearBalance()]; scene.add(him.root); const chair = makeChair(); him.root.add(chair);
  stations.forEach((o, i) => { o.root.position.x = i * GAP; scene.add(o.root); });
  [{ a: '#e99483', b: '#172c40' }, { a: '#670626', b: '#004f49', laptop: 1, notes: 1 }, { a: '#f0b43c', b: '#22263a' }, { a: '#d5851f', b: '#5a3e2b', laptop: 1 }].forEach((h, i) => { const g = deskThings(h); stations[i].root.add(g); lamps.push(g.userData); });
  // Things in the room that notice the pointer: his face, the lamp, the plants and the coffee
  const spot = new T.Vector3(), feel = { him: 0, lamp: 0, mug: 0, wave: 0, spot: '' }, seen = (x, y, z, r) => { spot.set(x, y, z).project(cam); return FX.near((spot.x + 1) / 2 * W, (1 - spot.y) / 2 * H, r * H / 760); };
  const free = () => FX.mouse && FX.at.inside && !(FX.at.over && FX.at.over.closest && FX.at.over.closest('a,button,.sheet,#skills,#events,dialog'));
  addEventListener('click', e => { if (calm || e.target.closest('a,button,.sheet,#skills,#events,dialog')) return; if (feel.spot === 'lamp') { const l = lamps[clamp(Math.round(at), 0, 3)]; l.on = 1 - l.on; } else if (feel.spot === 'him') feel.wave = 2.2; });
  stations.forEach((o, i) => bakeStation(o, o.root.children.filter(c => c.userData.shade)));
  const [L, R] = him.arms.map(o => Object.assign(o, { vel: new T.Vector3() })), look = { x: 0, y: 0 }, mouse = { x: 0, y: 0 };
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  const roof = makeRoof(); let s0 = 0, r0 = 0, was0 = -1;
  let frame = 0, h0 = 0, e0 = 0, at = 0, rate = 0, roll = 0, last = 0, intro = 1, edgeDue = true, lunge = 0, fx = .68, up = 1, W, H;
  const PITCH = .64, want = { p: new T.Vector3() };

  function size() { W = innerWidth; H = $('#stage').clientHeight; gl.setSize(W, H, false); cam.aspect = W / H; roof.size(W, H); }
  const setW = (el, v) => { if (LITE) return; v = v.toFixed(1); if (el.w !== v) { el.w = v; el.style.setProperty('--w', v); } };
  const ease = v => v < .5 ? 4 * v * v * v : 1 - Math.pow(2 - 2 * v, 3) / 2;
  function pose(time, snap, dt) {
    const soft = v => snap ? 1 : 1 - Math.exp(-dt * v); // the same smoothness at any frame rate
    // Which station he is at. Between two of them he rolls along the bench with his hands lifted.
    const c = clamp(Math.round(at), 0, stations.length - 1), t = jobs[c].t, px = at * GAP, going = ss(.03, .22, Math.abs(at - c));
    let now; stations.forEach((o, i) => { o.root.visible = Math.abs(i - at) < .95; if (!o.root.visible) return; const p = o.pose(jobs[i].t, time, calm); setW(jobs[i].title, 100 + jobs[i].grow * clamp(p.open)); if (i === c) now = p; });
    office.update(time, at, px, calm, Math.min(dt, .033)); office.steam = feel.mug;
    lamps.forEach((l, i) => { const q = i === c ? feel.lamp : 0; l.glow += (l.on - l.glow) * soft(9); l.tip += (q - l.tip) * soft(8); l.pool.material.opacity = l.glow * (1 + l.tip * .6); l.pool.scale.setScalar(1 + l.tip * .3); l.bulb.material.color.setRGB(mix(.42, 1, l.glow), mix(.4, .93, l.glow), mix(.36, .62, l.glow)); l.shade.rotation.z = .28 + l.tip * .16; l.shade.rotation.x = l.tip * -.12; }); sun.position.x = px - 5; sun.target.position.x = px; rim.position.x = px + 7; him.root.position.x = shade.position.x = px;

    // Where he looks: at the visitor in the opening and at the end, at the work otherwise
    const cyc = calm ? 1 : (time % 11 < 6.5 ? 1 : 0), greet = Math.max(feel.him * .9, ss(0, .3, feel.wave), (1 - ss(.15, .6, h0)) * cyc, ss(3.8, 3.95, t), e0) * (1 - going * (1 - e0));
    up += (greet - up) * soft(4.5);
    const aim = now.aim * (1 - going) + clamp(roll * 9, -.7, .7);
    look.x += (mouse.x - look.x) * soft(3.5); look.y += (mouse.y - look.y) * soft(3.5);
    const br = calm ? 0 : Math.sin(time * 1.5) * .012, lean = mix(.3, .12, up) + lunge * .2;
    him.body.position.set(0, .82 + br, -2.72 + lean * .3 + lunge * .22); him.body.rotation.set(lean, aim * .14, clamp(-roll * 2, -.09, .09));
    him.head.rotation.set(mix(mix(.42, .05, going), -.46, up) + look.y * .1 * up, aim + mix(0, fx > .55 ? -.36 + look.x * .3 : look.x * .2, up), mix(0, .05, up));
    him.head.rotation.x += calm ? 0 : Math.sin(time * 5.2) * .022 * (1 - up); // nods along to his music while he works
    chair.rotation.z = clamp(roll * 1.6, -.07, .07); chair.rotation.y = him.body.rotation.y * .8;
    him.brows.forEach(o => o.position.y = .015 * up + .035 * feel.him);

    // Hands: what the station asks for, lifted while rolling, waving at the end
    const { l: HL, r: HR } = now, a = HL.p, b = HR.p, busy = (1 - going) * (1 - e0); to(a, -.95, .5, -1.0, going); to(b, .95, .5, -1.0, going);
    to(b, 1.6 + (calm ? 0 : Math.sin(time * 4) * .1 * e0), 2.4, -1.75, e0); { const w = ss(0, .3, feel.wave); to(b, 1.6 + Math.sin(time * 8) * .13, 2.4, -1.75, w); } L.target.set(...a); R.target.set(...b); R.wave = e0 > .5 || feel.wave > .15;
    him.driver.visible = false; const waving = Math.max(e0, ss(0, .3, feel.wave)); L.curl = mix(HL.curl, .4, going); R.curl = mix(mix(HR.curl, .4, going), .06, waving); L.k = HL.k * busy; R.k = HR.k * busy * (1 - waving); L.point = HL.point; R.point = HR.point;
    // Leaning in when something is far away
    lunge += (Math.max(ss(-.1, 1.05, a[2]) * L.k, ss(-.1, 1.05, b[2]) * R.k) - lunge) * soft(12);
    for (const o of him.arms) {
      // Each hand is on a light spring, so it eases in, carries through and settles
      if (snap) { o.now.copy(o.target); o.vel.set(0, 0, 0); } else spring(o, dt, 820, 50);
      if (o.k > 0) o.now.lerp(o.target, soft(80 * o.k * o.k)); // once he has hold of something, his fingers stay on it
      him.hold(o, o.k, o.point); if (!calm && o.k < .5) o.fingers.forEach(([k, k2], i) => { const w = Math.sin(time * 2.6 + i * .8 + o.s) * .045 * (1 - going); k.rotation.x += w; k2.rotation.x += w; });
    }

    // Camera: keep the work beside the text on wide screens and above it on phones
    const wide = W >= 820, inJob = ss(.35, 1, h0) * (1 - e0), room = wide ? .64 : 1;
    fx = wide ? .67 : mix(.58, .5, inJob); const fy = wide ? mix(.535, .63, inJob) : mix(.355, .285, inJob);
    const need = wide ? mix(7.2, 7.9, inJob) : mix(6.0, 10.6, inJob), away = 1 - ease(intro), arc = calm ? 0 : Math.sin(clamp(at - Math.floor(at)) * Math.PI), lean2 = calm ? 0 : Math.pow(Math.sin(t * Math.PI), 2) * inJob * (1 - going),
      pitch = mix(PITCH, .8, inJob) - away * .2 - arc * .16 + look.y * .03, aim2 = [px + mix(0, .05, inJob) - away * 3.2 + look.x * .42, mix(1.05, .25, inJob), mix(-1.1, .12, inJob)];
    const tan = Math.tan(cam.fov * Math.PI / 360) * 2; let dist = need / (tan * cam.aspect * room); dist = Math.max(dist, mix(6.1, 6.3, inJob) / (tan * (wide ? 1 : mix(.62, .54, inJob)))) * (1 + away * .42 + arc * .14 - lean2 * .05);
    want.p.set(...aim2); cam.position.set(want.p.x, want.p.y + Math.sin(pitch) * dist, want.p.z + Math.cos(pitch) * dist); cam.lookAt(want.p);
    cam.setViewOffset(W, H, (.5 - fx) * W, (.5 - fy) * H + (calm ? 0 : (H - clamp(line, 0, H)) * .3), W, H); // the office drifts up more slowly than the page
    if (edgeDue && h0 < .02 && !e0 && intro === 1) { edgeDue = false; cam.updateMatrixWorld(); const y = (1 - new T.Vector3(0, 0, EDGE + .1).project(cam).y) / 2 * H; opening.style.setProperty('--edge', Math.round(y) + 'px'); }
    // The opening text stays on the desk and fades, so it never slides over the pale wall
    if (!calm) { const o = 1 - ss(.08, .42, h0), v = o > .999 ? '' : o.toFixed(3); if (opening.was !== v) opening.style.opacity = opening.was = v; if (o >= .01) [...opening.children].forEach((e, i) => { e.style.transform = h0 > .001 || FX.mouse ? `translate3d(${(-look.x * [14, 8, 5][i]).toFixed(1)}px,${(-h0 * [150, 90, 45][i] - look.y * [7, 4, 2][i]).toFixed(1)}px,0)` : ''; }); opening.style.visibility = o < .01 ? 'hidden' : ''; }
    setW(name, 100 + 44 * ss(0, .7, h0) - 34 * away);
  }
  const snapT = v => calm ? [.6, 1.85, 2.76, 4][Math.min(3, Math.floor(v))] : v;
  function step(time, snap) {
    const dt = snap ? 0 : clamp(time - last, 0, .15), k = snap || calm ? 1 : 1 - Math.exp(-dt * 17), go = (v, w, r) => v + ((calm ? r(w) : w) - v) * k; last = time;
    feel.wave = Math.max(0, feel.wave - dt);
    if (!snap && !calm) { // what is the pointer near?
      const q = 1 - Math.exp(-dt * 7), ok = free(), room = line > H * .5, X = him.root.position.x; cam.updateMatrixWorld();
      const near = { him: ok ? (room ? seen(X, 2.75, -2.4, 95) : (spot.set(0, 2.7, -2.5).project(roof.cam), FX.near((spot.x + 1) / 2 * W, (1 - spot.y) / 2 * H, 105 * H / 760))) : 0, lamp: ok && room ? seen(X - 2.9, 2.05, -1.05, 80) : 0, mug: ok && room ? seen(X + 3.4, .5, -1.15, 75) : 0 };
      for (const k in near) feel[k] += (ss(0, .55, near[k]) - feel[k]) * q; feel.spot = near.lamp > .25 ? 'lamp' : near.him > .25 ? 'him' : ''; document.documentElement.style.cursor = feel.spot ? 'pointer' : '';
      const move = FX.at.x - (feel.px === undefined ? FX.at.x : feel.px); feel.px = FX.at.x; if (room && ok) for (const o of office.sway) { if (!o.parent.visible) continue; o.getWorldPosition(spot); const g = seen(spot.x, spot.y + .7, spot.z, 90); if (g > 0) o.userData.vel += clamp(-move, -60, 60) * g * .03; }
    }
    FX.frame(dt, 1 - h0);
    for (const j of jobs) { j.t = go(j.t, j.progress, snapT); const p = clamp(j.progress - j.active).toFixed(LITE ? 2 : 3); if (j.p !== p + j.active) { j.p = p + j.active; j.bars[j.active].style.transform = `scaleX(${p})`; } }
    h0 = go(h0, hero, Math.round); r0 = go(r0, end, Math.round); s0 = go(s0, sky, v => Math.min(4, Math.floor(v)) + .7); if (!snap) intro = Math.min(1, intro + dt / 2.6);
    // Rolling along the desk: a damped spring, so he gathers speed and glides to a stop
    const goal = jobs.slice(1).reduce((n, j) => n + ss(.05, .98, j.enter), 0); if (snap || calm) { at = calm ? Math.round(goal) : goal; rate = roll = 0; } else { for (let left = dt; left > 0; left -= .012) { const h = Math.min(left, .012); rate += ((goal - at) * 78 - rate * 17.5) * h; at += rate * h; } roll = rate * .03; }
    at = clamp(at, 0, stations.length - 1); 
    // The skills section hides the change from the office to the rooftop
    const cut = clamp(line, 0, H), out = cut < H, indoors = !out && (cover > 0 || snap); frame++; const fresh = snap || calm || frame % (LITE ? 3 : 2) === 0; // shadows don't need to refresh on every frame
    if (!indoors && !calm && opening.style.visibility !== 'hidden') opening.style.visibility = 'hidden';
    if (indoors) { pose(time, snap || calm, dt); gl.shadowMap.needsUpdate = fresh; gl.render(scene, cam); }
    if (out) { look.x += indoors ? 0 : (mouse.x - look.x) * (1 - Math.exp(-dt * 3.5)); look.y += indoors ? 0 : (mouse.y - look.y) * (1 - Math.exp(-dt * 3.5)); roof.update(time, dt, s0, r0, look.x, look.y, calm, ss(0, 1, 1 - cut / H), ss(0, .3, feel.wave)); FX.sky(s0, look.x, look.y); gl.shadowMap.needsUpdate = fresh; gl.render(roof.scene, roof.cam); }
    const quiet = !out && was0 === s0; was0 = s0;
    if (out || !quiet) says.forEach((el, i) => { const k = (i ? ss(i + (i === 3 ? .36 : .02), i + (i === 3 ? .52 : .2), s0) : 1) * (i < 4 ? 1 - ss(i + .82, i + .97, s0) : 1); const o = (k * (i ? 1 : 1 - ss(.02, .4, line / H))).toFixed(3), m = `translateY(${((1 - k) * (s0 > i + .5 ? -26 : 26)).toFixed(1)}px)`; if (el.o !== o) el.style.opacity = el.o = o; if (el.m !== m && o > 0) el.style.transform = el.m = m; });
  }
  // How far each title can stretch before it would leave its card
  function measure() { for (const j of jobs) { const r = document.createRange(); r.selectNodeContents(j.title); j.title.style.setProperty('--w', 100); j.title.w = ''; j.grow = clamp(j.title.clientWidth / r.getBoundingClientRect().width * 100 - 102, 0, 34); } }
  addEventListener('resize', () => { if (innerWidth === pageW && $('#stage').clientHeight === H) return; /* only the phone's address bar moved */ survey(); size(); edgeDue = true; intro = 1; measure(); read(); step(performance.now() / 1000, true); }); size();
  window.bench = { gl, roof, scene, arms: him.arms, step, read, stop: false, still() { this.stop = true; intro = 1; Load.over = true; Load.el.remove(); }, film() { intro = 0; } };
  (document.fonts ? Promise.race([Promise.all([document.fonts.load('800 40px Anybody'), document.fonts.load('700 40px "Atkinson Hyperlegible"'), document.fonts.load('700 40px "Noto Sans Kannada"', 'ಕನ್ನಡ')]), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).then(() => Promise.race([makePerson.ready, new Promise(r => setTimeout(r, 6000))])).finally(() => { // his face has to be here before the blinds open
    for (const q of [scene, roof.scene]) q.traverse(o => { const m = o.material && o.material.map; if (m && m.userData && m.userData.draw) redraw(m, ...(m.userData.args || [])); }); // draw the lettering again once the font is here
    measure();
    if (calm) { Load.done(); const f = () => step(1, true); f(); makePerson.ready.then(f); addEventListener('scroll', f, { passive: true }); return; }
    // Draw every place once behind the blinds, so nothing has to load in the middle of a scroll
    const keep = [at, s0], sharp = gl.getPixelRatio(); gl.setPixelRatio(.08); for (let i = 0; i < stations.length; i++) { at = i; pose(1, true, 0); gl.render(scene, cam); } for (const q of [0, 2.5, 4.2]) { roof.update(1, 0, q, 0, 0, 0, calm); gl.render(roof.scene, roof.cam); } [at, s0] = keep; gl.setPixelRatio(sharp); size();
    step(1, true); if (scrollY < 40) intro = 0; let shutters = true; Load.done(() => shutters = false);
    // If a device can't keep up: draw fewer pixels first, then do without shadows. If that doesn't help, put the quality back.
    let was = 0, slow = 0, pace = 16, hold = 0, before = 0, level = 0, drew = 0, odd = false; const gaps = []; let limit = 21;
    const full = gl.getPixelRatio(), quality = LITE ? [[1, 1], [.84, 1], [.84, 0], [.68, 0], [.68, 0, 1]] : [[1, 1], [.82, 1], [.66, 1], [.66, 0], [.5, 0]];
    const use = n => { level = n; const [px, sh] = quality[n]; gl.setPixelRatio(full * px); size(); sun.castShadow = roof.sun.castShadow = !!sh; shade.visible = !!sh; if (LITE) try { sessionStorage.setItem('level', n); } catch {} };
    if (LITE) { let n = 0; try { n = +sessionStorage.getItem('level') || 0; } catch {} if (n > 0 && n < quality.length) { use(n); step(1, true); } } // a phone that needed help before starts with it
    gl.setAnimationLoop(ms => {
      // While the blinds are still closed nothing is drawn, so this shows how often the screen itself refreshes (30 a second in low power mode)
      if (shutters && was) { gaps.push(ms - was); limit = Math.max(21, Math.min(36, gaps.slice().sort((a, b) => a - b)[gaps.length >> 2]) * 1.35); }
      if (shutters) { was = ms; last = 0; return; }
      if (window.bench.stop || document.hidden) { was = last = 0; return; }
      if (LITE && drew && ms - drew < 11) return; // a 120 Hz screen doesn't need the scene drawn 120 times
      const gap = was ? ms - was : 16; was = drew = ms;
      if (gap < 400 && gap > 0) {
        pace = mix(pace, gap, .06); slow = mix(slow, gap > limit ? 1 : 0, .06);
        if (hold > 0) { hold -= gap; if (!LITE && hold <= 0 && before && pace > before * .95 && level > 1) { use(0); hold = 1e9; } }
        else if (slow > (LITE ? .35 : .55) && level < quality.length - 1) { before = pace; use(level + 1); hold = 1300; slow = .2; }
      }
      if (quality[level][2] && (odd = !odd)) return; // the slowest phones get a steady half rate, which looks smoother than an uneven one
      if (cover <= 0 && line >= H) { was = last = 0; return; } // the skills section hides the 3D scenes, so they rest
      step(ms / 1000, false);
    });
  });
}
}
