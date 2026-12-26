// About me: a rooftop at sunset that turns to night, with his interests drawn as constellations.
// t runs 0-5: hello, artificial intelligence, cybersecurity, the two together, the goal.
const SVGNS = 'http://www.w3.org/2000/svg';

function makeRoof() {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 200), rnd = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const sky = new T.HemisphereLight(C('#ffffff'), C('#c98a72'), .6), sun = new T.DirectionalLight(C('#ffd2a0'), .7), rim = new T.DirectionalLight(C('#ff8a5c'), .5);
  sun.position.set(-4, 5, 9); rim.position.set(5, 3, -8); sun.castShadow = true; sun.shadow.mapSize.setScalar(LITE ? 768 : 1024); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -4, near: 1, far: 24 }); sun.shadow.normalBias = .03; scene.add(sky, sun, rim);
  const sheet = (w, h, tex, x, y, z, order) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); o.position.set(x, y, z); o.renderOrder = order; scene.add(o); return o; };
  const fade = stops => picture(8, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); stops.forEach(([p, k]) => g.addColorStop(p, k)); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  // Day and night are mixed inside one solid layer, which is far cheaper than two see-through ones
  const raw = stops => { const t = fade(stops); t.encoding = T.LinearEncoding; return t; }, VERT = 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
  const heaven = new T.ShaderMaterial({ uniforms: { a: { value: raw([[0, '#27336e'], [.36, '#4d4488'], [.56, '#a85c80'], [.7, '#f08a68'], [.82, '#ffc98c'], [1, '#ffdfae']]) }, b: { value: raw([[0, '#070d26'], [.45, '#101a42'], [.75, '#2b3470'], [1, '#4b4f8e']]) }, n: { value: 0 } }, vertexShader: VERT, fragmentShader: 'varying vec2 u; uniform sampler2D a, b; uniform float n; void main(){ gl_FragColor = vec4(mix(texture2D(a, u).rgb, texture2D(b, u).rgb, n), 1.); }' });
  const dome = new T.Mesh(new T.PlaneGeometry(300, 70), heaven); dome.position.set(0, 16, -90); dome.renderOrder = 10; scene.add(dome);
  const glowTex = (a, b) => picture(256, 256, c => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  const halo = sheet(46, 46, glowTex('rgba(255,226,160,.85)', 'rgba(255,190,130,0)'), 15, 6, -86, -7), disc = sheet(7, 7, picture(256, 256, c => { c.fillStyle = '#fff1c9'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); }), 15, 6, -85, -6);
  const moon = sheet(5, 5, picture(256, 256, c => { c.fillStyle = '#f6f0dc'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.fillStyle = 'rgba(190,184,170,.55)'; for (const [x, y, r] of [[90, 90, 26], [160, 130, 34], [104, 172, 20], [172, 70, 14]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }), -23, 20, -84, -6), moonGlow = sheet(22, 22, glowTex('rgba(214,224,255,.5)', 'rgba(170,190,255,0)'), -23, 20, -86, -7);
  // Stars in two layers, so they twinkle against each other
  const stars = [1, 2].map(n => { const r = rnd(n * 77), p = []; for (let i = 0; i < 420; i++) p.push((r() - .5) * 150, 2 + r() * 46, -83); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const o = new T.Points(g, new T.PointsMaterial({ color: C(n > 1 ? '#cfe0ff' : '#fff6dd'), size: n > 1 ? 2.4 : 1.5, sizeAttenuation: false, transparent: true, depthWrite: false })); o.renderOrder = -6; scene.add(o); return o; });
  const streak = sheet(9, .14, picture(256, 8, c => { const g = c.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = g; c.fillRect(0, 0, 256, 8); }), 0, 30, -80, -5); streak.rotation.z = -.42;
  const cloud = (x, y, z, s) => sheet(20 * s, 5 * s, picture(512, 128, c => { c.fillStyle = '#fff'; for (const [a, b, r] of [[90, 88, 30], [160, 70, 42], [250, 58, 52], [340, 72, 44], [420, 90, 28]]) { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); } c.fillRect(92, 74, 326, 40); c.clearRect(0, 104, 512, 24); }), x, y, z, -5), clouds = [cloud(-24, 15, -78, 1), cloud(20, 21, -76, .8), cloud(2, 10, -74, 1.2)];
  // The city: three rows of towers, whose windows light up one row after another
  const rows = [['#9a6a8e', '#33406f', -62, 9.5, 5], ['#6f4d7c', '#222c57', -48, 7.2, 23], ['#4a3766', '#151d40', -35, 4.4, 41]].map(([day, dark, z, y, seed], n) => {
    const W = 2048, H = 512, shapes = []; const r = rnd(seed); for (let x = 0; x < W;) { const w = 46 + r() * 86, h = 120 + r() * (n ? 260 : 330); shapes.push([x, w, h, r()]); x += w + (r() > .7 ? 14 : 0); }
    const tex = picture(W, H, c => {
      c.fillStyle = '#000'; for (const [x, w, h, q] of shapes) { c.fillRect(x, H - h, w, h); if (q > .72) { c.fillRect(x + w * .3, H - h - 26, w * .4, 28); c.fillRect(x + w / 2 - 2, H - h - 70, 4, 50); } else if (q < .2) { c.beginPath(); c.moveTo(x, H - h); c.lineTo(x + w / 2, H - h - 34); c.lineTo(x + w, H - h); c.fill(); } }
      const e = rnd(seed + 9); for (const [x, w, h] of shapes) for (let b = H - h + 16; b < H; b += 19) for (let a = x + 9; a < x + w - 12; a += 15) if (e() > .56) { c.fillStyle = ['#ffd98a', '#ffe9b8', '#9fe6d2'][Math.floor(e() * 2.3)]; c.fillRect(a, b, 7, 9); } }); tex.encoding = T.LinearEncoding;
    const w = 170 - n * 28, h = w / 4, m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: tex }, day: { value: new T.Color(day) }, dark: { value: new T.Color(dark) }, n: { value: 0 }, lit: { value: 0 } }, vertexShader: VERT, fragmentShader: 'varying vec2 u; uniform sampler2D t; uniform vec3 day, dark; uniform float n, lit; void main(){ vec4 q = texture2D(t, u); if (q.a < .02) discard; vec3 c = q.rgb / q.a; gl_FragColor = vec4(mix(mix(day, dark, n), c, lit * step(.3, c.r + c.g)), q.a); }' });
    const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(0, y - h / 2 + 8, z); o.renderOrder = -4 + n; scene.add(o); return o;
  });
  for (const o of [...rows, ...clouds]) o.userData.y = o.position.y;
  // Birds heading home
  const wing = new T.BufferGeometry(); wing.setAttribute('position', new T.Float32BufferAttribute([0, 0, .18, 0, 0, -.18, 1, .1, -.1], 3)); const flock = new T.Group(); scene.add(flock);
  const birds = [[0, 0], [-1.7, -.8], [-1.6, .9], [-3.4, -1.5], [-3.2, 1.8]].map(([x, y], i) => { const b = new T.Group(); b.position.set(x, y * .8, 0); flock.add(b); const m = new T.MeshBasicMaterial({ color: C('#2d2348'), side: T.DoubleSide }), w = [1, -1].map(s => { const h = new T.Group(); h.add(new T.Mesh(wing, m)); h.scale.x = s * .8; b.add(h); return h; }); return [b, w, i]; });

  // The rooftop itself
  const k = Kit(), brick = ['#8d5a55', '#9a635c', '#83514f', '#94605a']; for (let r = 0; r < 9; r++) for (let i = -13; i < 13; i++) k.box(1.12, .5, .5, brick[(i * 7 + r * 3 + 91) % 4], i * 1.18 + (r % 2 ? .59 : 0), -.72 - r * .56, -1.3);
  k.box(32, 5.6, .4, '#6d4544', 0, -5.6, -1.36).box(32, .26, 1.05, '#d9c9b8', 0, -.24, -1.4).box(32, .1, 1.15, '#efe2d0', 0, -.02, -1.4);
  k.box(2.6, 2.1, 1.6, '#6b7690', 6.6, -1.4, -7).box(2.2, .1, 1.7, '#8a96b2', 6.6, .75, -7).add(CYL, '#59627c', 6.6, -.35, -6.15, Math.PI / 2, 0, 0, .7, .08, .7);
  for (const s of [-1, 1]) k.box(.16, 3.2, .16, '#5b4d55', -7 + s * .9, -2, -8 + .5).box(.16, 3.2, .16, '#5b4d55', -7 + s * .9, -2, -8 - .6); k.add(CYL, '#8a5f4a', -7, 2.2, -8, 0, 0, 0, 1.35, 2.1, 1.35).add(new T.ConeGeometry(1, 1, 24), '#5e4038', -7, 3.65, -8, 0, 0, 0, 1.5, .85, 1.5); for (const y of [1.6, 2.6]) k.add(CYL, '#5e4038', -7, y, -8, 0, 0, 0, 1.38, .08, 1.38);
  scene.add(k.mesh()); const leaves = [plant(scene, -3.35, .06, -1.42, .82, '#c9694e', ['#2f7a55', '#4c9a68', '#226048'], 14), plant(scene, 4.3, .06, -1.42, .62, '#d9a441', ['#4c9a68', '#2f7a55', '#7fae5a'], 12)];
  // Telescope
  const scope = new T.Group(); scope.position.set(3.0, 1.0, -3.1); scene.add(scope); const brass = mat('#d9a441', .35, .4), navy = mat('#2b3a66', .5), steel = mat('#b9c4c6', .35, .5), tubeG = new T.Group(); scope.add(tubeG);
  const len = put(tubeG, new T.CylinderGeometry(.2, .17, 1.7, 28), navy); void len; put(tubeG, new T.CylinderGeometry(.235, .235, .22, 28), brass, 0, .86, 0); put(tubeG, new T.CylinderGeometry(.1, .1, .4, 20), brass, 0, -.98, 0); put(tubeG, new T.CylinderGeometry(.045, .045, .6, 12), steel, .2, -.35, .12);
  for (const a of [.4, 2.5, 4.6]) put(scope, tube([[0, -.1, 0], [Math.cos(a) * .75, -3, Math.sin(a) * .75]], .045, 6), steel);
  fuse(tubeG); fuse(scope, [tubeG]);
  // Little lights along the wall, which come on at dusk
  const wire = []; for (let i = 0; i <= 60; i++) { const x = -9 + i * .3; wire.push([x, -.3 - Math.abs(Math.sin(i / 60 * Math.PI * 6)) * -.18 - .2, -.84]); } put(scene, tube(wire, .014, 120), mat('#3a2f3a')).castShadow = false;
  const bulbTex = glowTex('rgba(255,222,150,.95)', 'rgba(255,190,100,0)'), bulbs = wire.filter((q, i) => i % 2 === 0), glass = new T.InstancedMesh(new T.SphereGeometry(.05, 10, 7), new T.MeshBasicMaterial(), bulbs.length), haze = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: bulbTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending }), bulbs.length), M4 = new T.Matrix4(), tone = new T.Color(); bulbs.forEach((q, i) => { glass.setMatrixAt(i, M4.makeTranslation(q[0], q[1] - .06, q[2])); }); haze.frustumCulled = glass.frustumCulled = false; haze.renderOrder = 5; scene.add(glass, haze);

  const him = makePerson(); scene.add(him.root); him.driver.visible = false; const [L, R] = him.arms.map(o => Object.assign(o, { vel: new T.Vector3() }));
  let W = 1, H = 1, up = 0, yaw = 0; const dusk = { sky: C('#fff4ec'), low: C('#c9a494'), sun: C('#fff0e2'), rim: C('#ff8a5c') }, dark = { sky: C('#d3dafa'), low: C('#4a5488'), sun: C('#e2e6ff'), rim: C('#7fd8be') }, unlit = C('#a08a76'), warm = C('#ffe2a0');
  const chart = makeChart(), tipV = new T.Vector3();
  return { scene, cam, chart, sun, size(w, h) { W = w; H = h; cam.aspect = w / h; }, update(time, dt, t, end, mx, my, calm, enter = 1, hello = 0) {
    end = Math.max(end, hello);
    const soft = v => calm || !dt ? 1 : 1 - Math.exp(-dt * v), n = ss(.45, 1.9, t);
    heaven.uniforms.n.value = n; disc.position.y = halo.position.y = mix(8.5, -7, ss(0, 1.5, t)); halo.material.opacity = 1 - n; moon.position.y = moonGlow.position.y = mix(-3, 9.5, ss(1.4, 3.4, t)); moon.material.opacity = moonGlow.material.opacity = ss(1.3, 2, t);
    stars.forEach((o, i) => { o.material.opacity = n * (calm ? .85 : .72 + Math.sin(time * (1.1 + i * .6) + i * 2) * .28); o.position.x = -t * .8 * (i + 1); });
    clouds.forEach((o, i) => { o.position.x += calm ? 0 : dt * (.35 + i * .12); if (o.position.x > 62) o.position.x = -62; o.material.opacity = mix(.75, .13, n); o.material.color.setRGB(1, mix(.72, .8, n), mix(.62, 1, n)); });
    disc.visible = halo.visible = n < .996; moon.visible = moonGlow.visible = t > 1.3; stars.forEach(o => { o.visible = n > .01; });
    rows.forEach((o, i) => { o.material.uniforms.n.value = n; o.material.uniforms.lit.value = ss(.7 + i * .3, 1.7 + i * .3, t); o.position.x = mx * (i + 1) * -1.1; o.position.y = o.userData.y - (1 - enter) * (3 - i) * 2.6 - (calm ? 0 : t * (i + 1) * .16); });
    if (!calm) { moon.position.x = moonGlow.position.x = -23 - mx * .6; disc.position.x = halo.position.x = 15 - mx * .6; clouds.forEach((o, i) => { o.position.y = o.userData.y + (1 - enter) * (4 + i * 2) + t * .5 * (i + 1); }); }
    flock.position.set(-46 + ((calm ? 14 : time * 3.4) % 110), 13 + Math.sin(time * .5) * .8, -58); flock.visible = n < .7; birds.forEach(([b, w, i]) => { const f = Math.sin(time * 6 + i) * .55 + .15; w[0].rotation.z = f; w[1].rotation.z = -f; });
    const s = calm ? 9 : time % 6.5; streak.visible = s < .9 && n > .8; if (streak.visible) { const q = Math.floor(time / 6.5) % 3; streak.position.set([-30, 6, 22][q] + s * 34, 31 - s * 15, -80); streak.material.opacity = Math.sin(s / .9 * Math.PI); }
    sky.color.copy(dusk.sky).lerp(dark.sky, n); sky.groundColor.copy(dusk.low).lerp(dark.low, n); sky.intensity = mix(.66, .6, n); sun.color.copy(dusk.sun).lerp(dark.sun, n); sun.intensity = mix(.62, .5, n); rim.color.copy(dusk.rim).lerp(dark.rim, n); rim.intensity = mix(.6, .55, n);
    const low = calm || !FX.at.inside ? 0 : ss(.78, .92, FX.at.y / H), reachX = (FX.at.x / W - .5) * Math.max(7.4, 6.1 / cam.aspect) * cam.aspect * .93;
    bulbs.forEach((p, i) => { const on = ss(.7 + i * .022, .8 + i * .022, t), f = on * (calm ? 1 : .88 + Math.sin(time * 2.4 + i * 1.9) * .12), q = low * Math.exp(-Math.pow(p[0] - reachX, 2) * 1.6), z = .56 + q * .6; glass.setColorAt(i, tone.copy(unlit).lerp(warm, on)); M4.makeScale(z, z, 1).setPosition(p[0], p[1] - .06, -.78); haze.setMatrixAt(i, M4); haze.setColorAt(i, tone.setScalar(Math.min(1, f * .42 + q * .4))); });
    haze.instanceMatrix.needsUpdate = haze.instanceColor.needsUpdate = glass.instanceColor.needsUpdate = true; haze.visible = t > .65 || low > 0;
    if (!calm) leaves.forEach((o, i) => { o.rotation.z = Math.sin(time * 1.3 + i) * .07 + .03; o.rotation.x = Math.sin(time + i) * .03; });

    // He looks up at whatever is being drawn and points it out, then brings the two together
    const hold = ss(4.12, 4.45, t) * (1 - end);
    const ai = bump(.95, 1.2, 1.8, 2.05, t), cy = bump(1.95, 2.2, 2.8, 3.02, t), join = bump(2.98, 3.3, 3.85, 4.1, t), wide = W >= 820, side = wide ? 1 : .35;
    yaw += ((-ai + cy + hold * .8) * .5 * side + mx * .12 * (1 - ai - cy) - yaw) * soft(4); up += (Math.max(ai, cy, join, ss(4.12, 4.45, t) * (1 - end) * .7) * (wide ? .3 : .42) - up) * soft(4);
    const br = calm ? 0 : Math.sin(time * 1.5) * .014; him.body.position.set(0, .82 + br, -2.72); him.body.rotation.set(.02, yaw * .22, calm ? 0 : Math.sin(time * .8) * .008); him.head.rotation.set(-.04 - up + my * .05, yaw, -yaw * .12); him.brows.forEach(o => o.position.y = .012 + up * .03);
    tubeG.rotation.set(-.35, 0, mix(.75, .35, ss(1, 3.4, t)));
    // Hands: each one is raised under its own constellation and conducts it. The pointer nudges them too.
    const a = [-1.38, .28, -1.62], b = [1.38, .28, -1.62], HX = wide ? 2.72 : 1.95, HY = wide ? 2.15 : 2.45, beat = calm ? 0 : 1;
    const drift = s => [(Math.sin(time * .9 + s) * .16 + mx * .22) * beat, (Math.sin(time * 1.3 + s * 2) * .11 - my * .16) * beat], dl = drift(0), dr = drift(2);
    to(a, -HX + dl[0], HY + dl[1], -1.75, ai); to(b, HX + dr[0], HY + dr[1], -1.75, cy);
    const g2 = mix(1.75, 1.22, ss(3.05, 3.6, t)); to(a, -g2 + dl[0] * .4, 2.3 + dl[1], -1.6, join); to(b, g2 + dr[0] * .4, 2.3 + dr[1], -1.6, join); to(b, HX + dr[0], HY + dr[1], -1.75, hold);
    to(b, 1.72 + (calm ? 0 : Math.sin(time * 4) * .11 * end), 2.5, -1.75, end); const onL = Math.max(ai, join), onR = Math.max(cy, join, hold); L.wave = onL > .3; R.wave = onR > .3 || end > .5; L.curl = mix(.5, .12, onL); R.curl = mix(.5, .1, Math.max(onR, end));
    L.target.set(...a); R.target.set(...b);
    for (const o of him.arms) { if (!dt || calm) { o.now.copy(o.target); o.vel.set(0, 0, 0); } else spring(o, dt, 420, 36); him.reach(o);
      // Fingers open like a puppeteer's and pull one after another
      const on = o === L ? onL : onR, f = o.pull || (o.pull = [0, 0, 0, 0, 0]);
      for (let i = 0; i < 5; i++) { const p = (time * .42 + i * .2 + (o.s > 0 ? .1 : 0)) % 1; f[i] = calm ? 0 : bump(0, .18, .22, .52, p) * on; }
      // In a real hand no finger moves quite alone: its neighbours follow a little
      o.fingers.forEach(([k, k2, th, , k3], i) => { const g = th ? f[4] : Math.min(1, f[i] + .34 * ((i ? f[i - 1] : 0) + (i < 3 ? f[i + 1] : 0))); k.rotation.y = mix(k.rotation.y, th ? -o.s * .95 : o.s * [-.17, -.03, .10, .22][i], on); k.rotation.x += g * (th ? .28 : .36); k2.rotation.x += g * (th ? .24 : .40); k3.rotation.x += g * .22; }); }

    const tall = Math.max(7.4, 6.1 / cam.aspect) * (1 + .05 * Math.cos(Math.min(t, 5) / 5 * Math.PI)), dist = tall / (2 * Math.tan(cam.fov * Math.PI / 360)), cyy = tall * .5 - (wide ? 1.05 : 1.1);
    cam.position.set(mx * .35, cyy - 1.5 - my * .15, -2.7 + dist); cam.lookAt(0, cyy, -2.7); cam.setViewOffset(W, H, 0, wide ? 0 : H * .33 * end, W, H);
    // Where every fingertip is on the screen, so the threads can start there
    cam.updateMatrixWorld(); him.root.updateMatrixWorld(true); const px = v => { v.project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
    const grab = (o, on, x, y, z) => { const now = px(tipV.copy(o.now)), rest = px(tipV.set(x, y, z)); return { on, pull: o.pull, tips: o.fingers.map(([, , , len, k3]) => px(tipV.set(0, 0, len * 1.2).applyMatrix4(k3.matrixWorld))), off: [now[0] - rest[0], now[1] - rest[1]] }; };
    const jx = mix(HX, g2, join); chart.draw(t, time, W, H, end, calm, grab(L, onL, -jx, mix(HY, 2.3, join), -1.7), grab(R, onR, mix(jx, HX, hold), mix(mix(HY, 2.3, join), HY, hold), -1.7));
  } };
}

// The constellations. Every star has a place in its own picture and a second place in the shield.
function makeChart() {
  const svg = document.querySelector('#chart'), ink = LITE && makeInk(svg);
  const el = (n, p, a = {}) => { if (ink) return ink.add(n, a.class); const e = document.createElementNS(SVGNS, n); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); e.next = {}; e.set = {}; return e; };
  // Only what changed, and only on parts that can be seen, reaches the page
  const at_ = (e, k, v) => { e.next[k] = typeof v === 'number' ? Math.round(v * 10) / 10 : v; };
  const css = (e, k, v) => { if (e.css === undefined) e.css = {}; if (e.css[k] !== v) { e.css[k] = v; e.style[k] = v; } };
  const show = (e, v) => { v = v < .004 ? 0 : Math.round(v * 100) / 100; if (v && !ink) for (const k in e.next) if (e.set[k] !== e.next[k]) e.setAttribute(k, e.set[k] = e.next[k]); css(e, 'opacity', v); };
  const A = [[-.95, .12, 'Machine learning', -1], [-.5, -.52, 'Deep learning', -1], [.18, -.92, 'Generative AI', 1], [.72, -.28, 'LLMs', 1], [.38, .62, 'AI agents', 1], [-.18, -.12], [-.42, .52], [.28, .1], [-.02, .95]];
  const B = [[-.8, -.08, 'Application security', -1], [.8, -.08, 'Ethical hacking', 1], [.8, .86, 'Cryptography', 1], [-.8, .86], [-.5, -.45], [-.354, -.804], [.354, -.804], [.5, -.45], [0, .26], [0, .54]];
  const S = [[-.86, -.7], [-.42, -.84], [0, -1], [-.34, -.28], [-.3, .34], [-.86, -.08], [-.62, .48], [0, -.02], [0, 1], [.42, -.84], [.86, -.7], [.86, -.08], [.62, .48], [.34, -.28], [0, -.5], [.3, .34], [0, .52], [-.3, .76], [.3, .76]];
  const EA = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 6], [6, 8], [8, 4], [5, 0], [5, 1], [5, 7], [7, 3], [7, 4], [5, 6], [1, 7], [5, 2]], EB = [[0, 1], [1, 2], [2, 3], [3, 0], [8, 9]].map(e => e.map(i => i + 9));
  const ES = [[2, 1], [1, 0], [0, 5], [5, 6], [6, 17], [17, 8], [8, 18], [18, 12], [12, 11], [11, 10], [10, 9], [9, 2], [7, 3], [7, 13], [7, 4], [7, 15], [7, 14], [7, 16], [3, 0], [13, 10], [4, 6], [15, 12], [14, 2], [16, 8]];
  const TIPS = [[10, 'LLM security and red teaming'], [11, 'Adversarial machine learning'], [12, 'Secure AI systems']];
  const lines = [[EA, 0], [EB, 1], [ES, 2]].map(([E, n]) => E.map(e => ({ e, n, o: el('line', svg, { class: 'l' + n }) }))).flat();
  // One thread per finger: index, middle, ring, little, thumb
  const REACH = [[3, 2, 1, 0, 4], [9, 14, 10, 11, 12]], threads = REACH.map((list, h) => list.map(i => ({ i, h, o: el('path', svg, { class: 'thread t' + h }), spark: el('circle', svg, { class: 'spark' }), tip: el('circle', svg, { class: 'spark' }) })));
  const bow = el('path', svg, { class: 'l1', fill: 'none', pathLength: 1 }); if (!ink) bow.style.strokeDasharray = 1; // the padlock's shackle
  const dots = [...A, ...B].map((d, i) => ({ i, big: !!d[2], glow: el('circle', svg, { class: 'glow' }), o: el('circle', svg, { class: i < 9 ? 'ai' : 'cy' }) })), texts = [...A, ...B].map((d, i) => d[2] && { i, s: d[3], o: el('text', svg) }).filter(Boolean); texts.forEach(q => q.o.textContent = (q.i < 9 ? A[q.i] : B[q.i - 9])[2]);
  const tips = TIPS.map(([i, s]) => { const o = el('text', svg); o.textContent = s; return { i, o }; }), core = el('text', svg, { class: 'core' }); core.textContent = 'AI';
  const V = Array.from({ length: 19 }, () => [0]);
  return { draw(t, time, W, H, end, calm, left, right) {
    const hands = [left, right];
    const wide = W >= 820, u = Math.min(W, H * 1.5), P = [];
    const cA = wide ? [W * .25, H * .285, u * .13, H * .185] : [W * .5, H * .47, W * .27, H * .105], cB = wide ? [W * .765, H * .27, u * .1, H * .18] : [W * .5, H * .47, W * .17, H * .105], cS = wide ? [W * .5, H * .185, H * .15, H * .155] : [W * .27, H * .46, W * .2, H * .11];
    const join = ss(3.02, 3.62, t), showA = ss(1.08, 1.16, t), showB = ss(2.08, 2.16, t), dimA = bump(1.95, 2.1, 3.0, 3.15, t), rise = ss(4.0, 4.5, t);
    for (let i = 0; i < 19; i++) {
      const own = i < 9, h = own ? 0 : 1, hand = hands[h], d = own ? A[i] : B[i - 9], c = own ? cA : cB, w = calm ? 0 : 1, finger = REACH[h].indexOf(i), f = finger < 0 ? i % 5 : finger, tip = hand.tips[f];
      // The picture hangs from the hand: it goes where the hand goes
      const x0 = c[0] + d[0] * c[2] + hand.off[0] + Math.sin(time * .7 + i) * 1.5 * w, y0 = c[1] + d[1] * c[3] + hand.off[1] + Math.cos(time * .6 + i * 1.7) * 1.5 * w, k = ss(i % 5 * .06, .7 + i % 5 * .06, join), swirl = Math.sin(k * Math.PI) * (own ? -1 : 1) * H * .07;
      const sc = mix(1, wide ? 1.2 : .8, rise), ox = mix((left.off[0] + right.off[0]) / 2, right.off[0], rise) * ss(3.3, 3.6, t), oy = mix((left.off[1] + right.off[1]) / 2, right.off[1], rise) * ss(3.3, 3.6, t);
      const sx = mix(cS[0], W * (wide ? .76 : .5), rise) + S[i][0] * cS[2] * sc + ox, sy = (wide ? mix(cS[1], H * .285, rise) : mix(cS[1], H * .515, rise)) + S[i][1] * cS[3] * sc + oy;
      let X = mix(x0, sx, k), Y = mix(y0, sy, k) + swirl;
      // Stars leave the fingertips, and a finger that bends draws its own star closer
      const born = own ? ss(1.1 + f * .035, 1.36 + f * .035, t) : ss(2.1 + f * .035, 2.36 + f * .035, t); X = mix(tip[0], X, born); Y = mix(tip[1], Y, born) - Math.sin(born * Math.PI) * H * .05;
      if (finger >= 0) { const g = hand.pull[f] * hand.on * .17; X = mix(X, tip[0], g); Y = mix(Y, tip[1], g); }
      const pull = calm ? 0 : FX.near(X, Y, 120), v = V[i]; v[0] += (pull - v[0]) * .16; P.push([X + (FX.at.x - X) * v[0] * .22, Y + (FX.at.y - Y) * v[0] * .22]);
    }
    const all = 1 - end, gA = mix(showA * (1 - dimA), 1, join) * all, gB = mix(showB, 1, join) * all;
    for (let m = 0; m < lines.length; m++) { const { e: [a, b], n, o } = lines[m]; const at = n === 0 ? 1.36 + (m % 15) * .018 : n === 1 ? 2.36 + (m % 5) * .04 : 3.46 + (m % 22) * .014, k = ss(at, at + .14, t) * (n === 2 ? 1 : 1 - ss(3.02, 3.16, t)), vis = n === 0 ? 1 - dimA : 1; at_(o, 'x1', P[a][0]); at_(o, 'y1', P[a][1]); at_(o, 'x2', mix(P[a][0], P[b][0], k)); at_(o, 'y2', mix(P[a][1], P[b][1], k)); show(o, k * vis * all); }
    { const [p4, p7, p0, p1] = [P[13], P[16], P[9], P[10]], on = (a, b, k) => a + (b - a) * k, rx = Math.abs(p7[0] - p4[0]) / 2, ry = Math.max(1, (p4[1] + p7[1]) / 2 - (P[14][1] + P[15][1]) / 2) / .708; at_(bow, 'd', `M${p4[0]} ${on(p0[1], p1[1], .19)}L${p4[0]} ${p4[1]}A${rx} ${ry} 0 0 1 ${p7[0]} ${p7[1]}L${p7[0]} ${on(p0[1], p1[1], .81)}`); css(bow, 'strokeDashoffset', 1 - ss(2.38, 2.62, t)); show(bow, showB * (1 - ss(3.0, 3.12, t)) * all); }
    // Threads run from each fingertip to its star, with a spark travelling along them
    threads.forEach((set, h) => { const hand = hands[h], vis = ss(.35, .8, hand.on) * (h ? showB : showA) * all; set.forEach(({ i, o, spark, tip }, f) => {
      const [x1, y1] = hand.tips[f], [x2, y2] = P[i], g = hand.pull[f], bend = (1 - g) * (calm ? 0 : Math.sin(time * 1.7 + i) * 9 + (h ? 14 : -14)), cx = (x1 + x2) / 2 + bend, cy = (y1 + y2) / 2 + bend * .3, q = calm ? .5 : (time * .55 + f * .2) % 1;
      at_(o, 'd', `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`); show(o, vis * (.72 + g * .28)); css(o, 'strokeWidth', 1.7 + g * 1.8);
      at_(spark, 'cx', mix(mix(x1, cx, q), mix(cx, x2, q), q)); at_(spark, 'cy', mix(mix(y1, cy, q), mix(cy, y2, q), q)); at_(spark, 'r', 2.4); show(spark, vis * Math.sin(q * Math.PI));
      at_(tip, 'cx', x1); at_(tip, 'cy', y1); at_(tip, 'r', (wide ? 4 : 3) + g * 3); show(tip, vis * .9); }); });
    dots.forEach(({ i, big, glow, o }) => { const g = i < 9 ? gA : gB, tw = calm ? 1 : .8 + Math.sin(time * 2.2 + i * 2.1) * .2, r = (big ? 5 : 3.2) * (wide ? 1 : .8) * (1 + V[i][0] * 1.1); for (const [e, q, al] of [[o, r, 1], [glow, r * 3.4 * tw, .28 + V[i][0] * .3]]) { at_(e, 'cx', P[i][0]); at_(e, 'cy', P[i][1]); at_(e, 'r', q); show(e, g * al); } });
    texts.forEach(({ i, s, o }, n) => { const b = i < 9 ? 1 : 2, j = i < 9 ? n : n - 5, k = ss(b + .4 + j * .04, b + .52 + j * .04, t) * (1 - (i < 9 ? ss(1.85, 2.0, t) : ss(2.88, 3.02, t))), px = wide ? 17 : 13; const room = (o.wide || (o.wide = ink ? ink.width(o.textContent) : o.getComputedTextLength() / parseFloat(getComputedStyle(o).fontSize))) * px + 22, under = s < 0 ? P[i][0] < room : W - P[i][0] < room; at_(o, 'x', under ? clamp(P[i][0], room / 2, W - room / 2) : P[i][0] + s * (wide ? 15 : 10)); at_(o, 'y', P[i][1] + (under ? 24 : 5)); at_(o, 'text-anchor', under ? 'middle' : s < 0 ? 'end' : 'start'); css(o, 'fontSize', px * (1 + V[i][0] * .16) + 'px'); show(o, k); });
    tips.forEach(({ i, o }, n) => { const k = ss(3.66 + n * .06, 3.78 + n * .06, t) * (1 - ss(3.95, 4.08, t)); at_(o, 'x', P[i][0] + (wide ? 18 : 10)); at_(o, 'y', P[i][1] + 5); css(o, 'fontSize', (wide ? 17 : 13) + 'px'); show(o, k); });
    at_(core, 'x', P[7][0]); at_(core, 'y', P[7][1]); css(core, 'fontSize', (wide ? 30 : 20) + 'px'); show(core, ss(3.6, 3.75, t) * all);
    if (ink) { bow.len = Math.PI * Math.hypot(P[16][0] - P[13][0], P[13][1] - P[14][1]) * .7; ink.paint(W, H); }
  } };
}

// On phones the constellations are painted on one small canvas instead of sixty separate page parts
function makeInk(svg) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), list = [], FONT = '"Atkinson Hyperlegible",Verdana,sans-serif'; cv.id = 'chart'; cv.setAttribute('aria-hidden', 'true'); svg.replaceWith(cv); let w = 0, h = 0, dirty = false;
  const look = { l0: ['#9fd4ff', 1.6], l1: ['#ffb59c', 1.6], l2: ['#a6f0da', 2], 'thread t0': ['#ffe08a', 1.7], 'thread t1': ['#ffcf9e', 1.7] }, fill = { spark: '#fff6d6', glow: '#cfe6ff', ai: '#e6f4ff', cy: '#ffe3d8' };
  // Outlined words are slow to draw, so each one is drawn once and reused as a picture
  const label = (o, k) => {
    const s = o.style.fontSize, fresh = document.fonts ? document.fonts.status : ''; if (o.pic && o.pic.s === s && o.pic.fresh === fresh) return o.pic;
    const big = o.cls === 'core', px = parseFloat(s), c = document.createElement('canvas'), d = c.getContext('2d'), font = `${big ? 800 : 700} ${px}px ${big ? 'Anybody,"Arial Black",sans-serif' : FONT}`; d.font = font; const w = d.measureText(o.textContent).width; c.width = Math.ceil((w + 20) * k); c.height = Math.ceil((px * 1.6 + 16) * k); const up = big ? (px * 1.6 + 16) / 2 : px * 1.15 + 8;
    d.scale(k, k); d.font = font; d.lineJoin = 'round'; d.textBaseline = big ? 'middle' : 'alphabetic'; d.strokeStyle = '#0c1434'; d.lineWidth = big ? 14 : 4; d.strokeText(o.textContent, 10, up); d.fillStyle = '#fff3dc'; d.fillText(o.textContent, 10, up); return o.pic = { c, w, up, s, fresh };
  };
  return {
    add(n, cls) { const o = { n, cls, next: {}, style: {}, textContent: '' }; list.push(o); return o; },
    width(s) { g.font = '700 100px ' + FONT; return g.measureText(s).width / 100; },
    paint(W, H) {
      const seen = list.filter(o => o.style.opacity > 0); if (!seen.length && !dirty) return;
      const k = Math.min(devicePixelRatio, 1.5); if (w !== W || h !== H) { w = W; h = H; cv.width = W * k; cv.height = H * k; cv.style.height = H + 'px'; } g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); dirty = seen.length > 0; g.lineCap = g.lineJoin = 'round';
      for (const o of seen) {
        const a = o.next, s = o.style; g.globalAlpha = s.opacity;
        if (o.n === 'circle') { g.fillStyle = fill[o.cls]; g.beginPath(); g.arc(a.cx, a.cy, a.r, 0, 7); g.fill(); }
        else if (o.n === 'text') { const q = label(o, k), al = o.cls === 'core' ? .5 : { middle: .5, end: 1 }[a['text-anchor']] || 0; g.drawImage(q.c, a.x - 10 - q.w * al, a.y - q.up, q.c.width / k, q.c.height / k); }
        else { const [c, t] = look[o.cls]; g.strokeStyle = c; g.lineWidth = s.strokeWidth || t; if (o.n === 'line') { g.beginPath(); g.moveTo(a.x1, a.y1); g.lineTo(a.x2, a.y2); g.stroke(); } else { const p = new Path2D(a.d); if (o.len && s.strokeDashoffset > 0) { if (s.strokeDashoffset > .99) continue; g.setLineDash([o.len * (1 - s.strokeDashoffset), o.len * 2]); } g.stroke(p); g.setLineDash([]); } }
      }
    }
  };
}
