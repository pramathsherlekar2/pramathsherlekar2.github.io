// The four stations on the bench, one per project: a pill box, a heap of tasks, an old page and a pile of coins. Each has a pose(t, time) that moves its parts and says what
// the character's hands do. t runs 0-4 through the four steps. Positions are measured from the middle of the station.
const GAP = 13, DZ = .3, INK = '#10241f', PAPER = '#f3f6f1';
// Bench colours for each project: the mat, its lines, and the floor behind
const BENCH = [['#176d65', '#8fd0c6', '#ebe3d3'], ['#cdbdff', '#8f76e0', '#feffaf'], ['#55389e', '#a98bee', '#e3ddd2'], ['#87a96b', '#e4eedb', '#f3ede0']];
const bump = (a, b, c, d, v) => ss(a, b, v) * (1 - ss(c, d, v));
const to = (v, x, y, z, k) => { k = clamp(k); v[0] = mix(v[0], x, k); v[1] = mix(v[1], y, k); v[2] = mix(v[2], z, k); };
// A hand rests on the desk until it touches something. touch() puts its fingertips on a point; point = 1 uses one finger.
const Hand = side => ({ p: [side * 1.12, .14, -1.42], k: 0, point: 0, curl: .3 });
const touch = (h, x, y, z, w, point = 0) => { w = clamp(w); if (w > 0) { to(h.p, x, y, z, w); h.k = mix(h.k, 1, w); h.point = mix(h.point, point, w); } };
const move = (o, a, b, k, lift, turn = 0) => { o.position.set(mix(a[0], b[0], k), mix(a[1], b[1], k) + Math.sin(k * Math.PI) * lift, mix(a[2], b[2], k)); o.rotation.y = turn * k; };
const FONT = 'Anybody,"Arial Black",sans-serif', HAND = '"Atkinson Hyperlegible",Verdana,sans-serif', KANNADA = '"Noto Sans Kannada","Nirmala UI",sans-serif';
const nameplate = (p, text, w, x, y, z) => flat(p, w, .26, picture(Math.round(w * 640), 166, (c, W, H) => { c.fillStyle = INK; c.font = '800 118px ' + FONT; c.textBaseline = 'middle'; c.fillText(text, 6, H / 2 + 6, W - 12); }), x, y, z);
const redraw = (tex, ...a) => { const d = tex.userData; d.args = a; d.g.clearRect(0, 0, d.w, d.h); d.draw(d.g, d.w, d.h, ...a); tex.needsUpdate = true; };

// Aarvi: a weekly pill box wired to three people
function aarvi() {
  const GREEN = '#7fdccb', AMBER = '#f16b70', MAT = '#176d65'; // from the project's own palette
  const root = new T.Group(), steel = mat('#b9c4c6', .32, .55), ink = mat(INK, .6), shell = mat('#edf1ec', .55); root.add(makeProps({ mug: 1 }).root);
  put(root, slab(3.3, .3, 1.75, .16), shell, 0, 0, DZ - .1); nameplate(root, 'AARVI', .84, -1.16, .306, DZ + .6);
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'], lids = [], pills = [], white = C('#f3f6f1'), amber = C(AMBER), green = C(GREEN);
  days.forEach((d, i) => {
    const x = (i - 3) * .44, z = DZ - .26; put(root, slab(.38, .02, 1.1, .05, .006), ink, x, .295, z);
    const set = new T.Group(); set.position.set(x, .32, z); root.add(set); pills.push(set);
    [['#fbfaf4', -.1, -.3, .4], ['#269b91', .06, .0, -.5], ['#e99483', -.06, .28, 1.1]].forEach(([c, px, pz, r], k) => { const o = k === 1 ? put(set, new T.CylinderGeometry(.085, .085, .06, 24), mat(c, .4), px, .03, pz) : put(set, new T.CylinderGeometry(.05, .05, .14, 16), mat(c, .4), px, .05, pz); if (k !== 1) { o.rotation.set(Math.PI / 2, 0, r); for (const s of [-1, 1]) put(o, new T.SphereGeometry(.05, 14, 10), k ? mat('#fbfaf4', .4) : mat('#7fa899', .4), 0, s * .07, 0); } });
    const hinge = new T.Group(); hinge.position.set(x, .33, z - .57); root.add(hinge); const lid = put(hinge, slab(.4, .06, 1.14, .06, .015), mat('#f3f6f1', .5), 0, 0, .57);
    flat(hinge, .34, .34, picture(128, 128, c => { c.fillStyle = INK; c.font = '800 96px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d, 64, 70); }), 0, .066, .84); lids.push([hinge, lid]);
  });
  // Three people, each a disc on the mat with a cord from the box
  const people = [['Elder', -2.25, 1.75], ['Family', 0, 2.3], ['Carer', 2.25, 1.75]].map(([s, x, z], i) => {
    const m = mat('#f3f6f1', .5), o = put(root, new T.CylinderGeometry(.5, .53, .16, 48), m, x, .08, z), c = tube([[x * .45, .05, 1.0], [x * .62, .035, 1.25], [x * .86, .035, z - .62], [x * .97, .06, z - .42]], .03, 30); put(root, c, ink);
    const face = picture(512, 512, (g, w) => { g.fillStyle = INK; g.beginPath(); g.arc(256, 176, 66, 0, 7); g.fill(); g.beginPath(); g.arc(256, 356, 112, Math.PI, 0); g.fill(); g.font = '700 82px ' + HAND; g.textAlign = 'center'; g.fillText(s, 256, 436); }); flat(o, .94, .94, face, 0, .084, 0);
    const ball = put(root, new T.SphereGeometry(.075, 16, 12), new T.MeshBasicMaterial({ color: C(AMBER) }), 0, 0, 0); ball.castShadow = false; ball.visible = false; const path = new T.CatmullRomCurve3([[x * .45, .05, 1.0], [x * .62, .035, 1.25], [x * .86, .035, z - .62], [x * .97, .06, z - .42]].map(p => new T.Vector3(...p))); return { o, m, ball, path };
  });
  const card = new T.Group(); root.add(card); put(card, slab(.62, .03, .44, .04, .006), mat('#fbfaf4', .8)); for (let k = 0; k < 3; k++) { put(card, slab([.3, .34, .22][k], .006, .035, .01, .0015), ink, .07, .03, -.11 + k * .11).castShadow = false; put(card, new T.CylinderGeometry(.03, .03, .008, 14), mat(MAT), -.2, .034, -.11 + k * .11).castShadow = false; }
  return { root, pose(t, time, calm) {
    const l = Hand(-1), r = Hand(1); let aim = 0; const MISS = 4, shut = ss(3.52, 3.72, t);
    lids.forEach(([h, lid], i) => {
      const s = 1.05 + i * .112, k = ss(s, s + .12, t), turn = (k - shut) * 1.95; h.rotation.x = -turn;
      // Fingertips stay on the front edge of the lid while it swings
      const y = h.position.y + Math.sin(turn) * 1.1 + Math.cos(turn) * .06, z = h.position.z + Math.cos(turn) * 1.1 - Math.sin(turn) * .06, w = bump(s - .07, s - .01, s + .11, s + .15, t); touch(i < 4 ? l : r, h.position.x, y, z, w); aim += (i - 3) * .1 * w;
      if (i === 1 || i === 5) touch(i < 4 ? l : r, h.position.x, y, z, bump(3.42, 3.5, 3.72, 3.8, t));
      const miss = i === MISS ? ss(2.02, 2.1, t) * (1 - ss(2.86, 2.96, t)) : 0; lid.material.color.copy(white).lerp(amber, miss).lerp(green, ss(3.7, 3.8, t) * .8); });
    // Monday to Thursday are taken, Friday is the missed one, Saturday and Sunday are still waiting
    const lift = ss(2.8, 2.94, t);
    pills.forEach((p, i) => { p.visible = ss(1.05 + i * .112, 1.17 + i * .112, t) - shut > .1; const taken = i < MISS ? ss(1.92, 1.99, t) : i === MISS ? ss(2.93, 2.99, t) : 0; p.scale.setScalar(Math.max(.001, 1 - taken)); if (i === MISS) p.position.y = .32 + lift * .55 + (t > 2.02 && t < 2.72 && !calm ? Math.abs(Math.sin(time * 5)) * .06 : 0); });
    people.forEach((p, i) => { const on = ss(.25 + i * .15, .4 + i * .15, t), turn = [0, 2, 1][i] * .22, q = ss(2.08 + turn, 2.28 + turn, t), hot = ss(2.26 + turn, 2.32 + turn, t) * (1 - ss(2.9, 3.0, t)); p.m.color.copy(white).lerp(green, on * .75).lerp(amber, hot); p.ball.visible = q > .01 && q < .99; if (p.ball.visible) p.path.getPoint(q, p.ball.position); p.o.position.y = .08 + hot * (calm ? .08 : .08 + Math.sin(time * 6) * .03); });
    touch(r, pills[MISS].position.x, pills[MISS].position.y + .1, pills[MISS].position.z, bump(2.62, 2.76, 2.96, 3.02, t));
    // He holds the care note out, then slides it across to the family
    const show = ss(3.02, 3.12, t), go = ss(3.14, 3.28, t), slide = ss(3.27, 3.44, t); card.visible = t > 3.0; card.position.set(mix(mix(1.25, .45, go), .1, slide), mix(mix(.75, .4, go), .2, slide), mix(mix(-.2, .78, go), 2.42, slide)); card.scale.setScalar(show || .001);
    touch(r, card.position.x + .05, card.position.y + .04, card.position.z - .16, bump(3.0, 3.08, 3.27, 3.33, t)); card.rotation.y = mix(-.3, .06, go);
    return { l, r, open: ss(1.05, 1.4, t), aim: aim + .15 * bump(2.0, 2.15, 2.9, 3.0, t) };
  } };
}

// DataKriti: a light box, a stained old page and a plate that restores and reads it
function dataKriti() {
  const GREEN = '#c9b5f5', AMBER = '#f0b43c', MAT = '#55389e'; // from the project's own palette
  const root = new T.Group(), steel = mat('#b9c4c6', .32, .55), ink = mat(INK, .6), shell = mat('#edf1ec', .55); root.add(makeProps({ rack: 1, mug: 1 }).root);
  put(root, slab(3.1, .2, 1.95, .14), shell, 0, 0, DZ); nameplate(root, 'DataKriti', 1.25, -.8, .206, DZ + .78);
  const SW = 2.5, SD = 1.3, SZ = DZ - .16, glow = new T.Mesh(new T.PlaneGeometry(2.82, 1.5), new T.MeshBasicMaterial({ color: C('#ece4fd') })); glow.rotation.x = -Math.PI / 2; glow.position.set(0, .205, SZ); root.add(glow);
  // The line of Kannada is DataKriti's own tagline
  const L1 = 'ಕನ್ನಡ ದಾಖಲೆಗಳಿಂದ', L2 = 'ಡಿಜಿಟಲ್ ಜ್ಞಾನದೆಡೆಗೆ', PWX = 1600, PHX = 832;
  const words = (c, col, size) => { c.fillStyle = col; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.font = `700 ${size}px ` + KANNADA; c.fillText(L1, 120, 270, 1360); c.fillText(L2, 120, 480, 1360); c.globalAlpha *= .6; for (let i = 0; i < 3; i++) c.fillRect(120, 590 + i * 66, [1240, 1340, 760][i], 20); c.globalAlpha = 1; };
  const old = picture(PWX, PHX, (c, w, h) => {
    c.fillStyle = '#d2b486'; c.fillRect(0, 0, w, h); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 34; i++) { const x = r() * w, y = r() * h, q = 40 + r() * 190, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, `rgba(104,66,28,${.1 + r() * .2})`); g.addColorStop(1, 'rgba(104,66,28,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }
    c.globalAlpha = .42; words(c, '#5b3a1c', 150); c.strokeStyle = 'rgba(80,48,20,.4)'; c.lineWidth = 5; for (const x of [530, 1060]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 12, h); c.stroke(); }
    c.fillStyle = 'rgba(210,180,134,.75)'; for (let i = 0; i < 26; i++) c.fillRect(r() * w, 130 + r() * 380, 20 + r() * 90, 6 + r() * 14);
  });
  const clean = picture(PWX, PHX, (c, w, h) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, w, h); words(c, INK, 150); });
  put(root, slab(SW, .014, SD, .03, .004), mat('#c9a978', .9), 0, .207, SZ); const wornM = flat(root, SW, SD, old, 0, .2255, SZ, false), newM = flat(root, SW, SD, clean, 0, .228, SZ, false); void wornM;
  const plate = new T.Group(); root.add(plate); const PW = 1.24, PD = 1.3, hole = new T.Path(); hole.moveTo(-PW / 2, -PD / 2); hole.lineTo(-PW / 2, PD / 2); hole.lineTo(PW / 2, PD / 2); hole.lineTo(PW / 2, -PD / 2); hole.closePath();
  put(plate, slab(PW + .2, .09, PD + .2, .08, .015, hole), ink, 0, .25, SZ); put(plate, slab(.5, .1, .14, .05, .02), steel, 0, .32, SZ - PD / 2 - .05);
  const film = picture(PWX, PHX, (c, w, h, mode = 0) => { c.fillStyle = '#f3eefe'; c.fillRect(0, 0, w, h);
    if (mode) { c.font = '700 150px ' + KANNADA; [[L1, 270], [L2, 480]].forEach(([line, y], r) => { const all = Math.min(1, 1360 / c.measureText(line).width); let x = 120; line.split(' ').forEach((q, i) => { const W = c.measureText(q).width * all, doubt = r === 0 && i === 1; c.fillStyle = doubt ? (mode === 1 ? AMBER : GREEN) : 'rgba(169,139,238,.5)'; c.fillRect(x - 14, y - 142, W + 28, 196); x += W + c.measureText(' ').width * all; }); }); }
    words(c, INK, 150); });
  film.repeat.x = PW / SW; flat(plate, PW, PD, film, 0, .275, SZ, false); const veil = new T.Mesh(new T.PlaneGeometry(PW, PD), new T.MeshBasicMaterial({ color: C('#ece4fd') })); veil.rotation.x = -Math.PI / 2; veil.position.set(0, .276, SZ); plate.add(veil);
  const list = new T.Group(); root.add(list); put(list, slab(1.06, .012, 1.3, .03, .003), mat('#fbfaf4', .9));
  flat(list, 1.06, 1.3, picture(680, 832, (c, w) => { c.fillStyle = INK; c.fillRect(0, 0, w, 150); c.fillStyle = PAPER; c.font = '700 76px ' + HAND; c.textBaseline = 'middle'; c.fillText('English', 50, 78); c.fillStyle = INK; c.font = '700 74px ' + HAND; c.textBaseline = 'alphabetic'; ['From Kannada', 'documents', 'to digital', 'knowledge.'].forEach((s, i) => c.fillText(s, 50, 260 + i * 96, w - 90)); c.fillStyle = '#b9c4c6'; c.fillRect(50, 640, 540, 22); c.fillRect(50, 700, 400, 22); }), 0, .016, 0, false);
  let was = -1;
  return { root, pose(t, time, calm) {
    const sweep = ss(1.06, 1.66, t), x0 = mix(2.42, -.63, sweep), x = mix(x0, .3, ss(1.76, 2.1, t)), px = mix(x, 2.42, ss(3.6, 3.82, t)), drop = clamp((px - 1.7) / .7); plate.position.set(px, -.24 * drop, 0); film.offset.x = (px - PW / 2 + SW / 2) / SW; veil.visible = drop > .5; plate.children[2].visible = !veil.visible;
    const k = clamp((SW / 2 - (x0 - PW / 2)) / SW, .001, 1); newM.scale.x = k; newM.position.x = SW / 2 * (1 - k); clean.repeat.x = k; clean.offset.x = 1 - k;
    const mode = t < 2.05 ? 0 : t < 2.72 ? 1 : 2; if (mode !== was) { was = mode; redraw(film, mode); }
    const out = ss(3.02, 3.32, t); list.position.set(mix(-.95, -2.22, out), .02, DZ - .1); list.visible = out > .01;
    const l = Hand(-1), r = Hand(1), hold = bump(.9, 1.02, 2.1, 2.2, t) + bump(3.46, 3.57, 3.82, 3.9, t);
    touch(r, px, .44 - .24 * drop, SZ - PD / 2 - .05, hold);
    // One finger reads along the line, then taps the word it isn't sure about
    const read = ss(2.34, 2.6, t), tap = bump(2.66, 2.71, 2.73, 2.78, t); touch(r, mix(-.2, .62, read) - .12 * ss(2.6, 2.66, t), .36 + .12 * (bump(2.6, 2.64, 2.66, 2.7, t) + bump(2.74, 2.79, 2.86, 2.95, t)) - .02 * tap, SZ - .3, bump(2.22, 2.34, 2.84, 2.96, t), 1);
    touch(l, list.position.x - .4, .05, DZ - .62, bump(2.92, 3.02, 3.34, 3.42, t));
    return { l, r, open: ss(1.05, 1.4, t), aim: (px > 1.4 ? .35 : px * .3) * clamp(hold) + .12 * bump(2.1, 2.3, 2.9, 3, t) - .4 * bump(3, 3.1, 3.3, 3.45, t) };
  } };
}

// ClearBalance: a heap of coins sorted into five columns, with a slider for trying a change
function clearBalance() {
  const GREEN = '#6e8f53', AMBER = '#e8962a', MAT = '#5a3e2b'; // from the project's own palette
  const root = new T.Group(), steel = mat('#b9c4c6', .32, .55), ink = mat(INK, .6), shell = mat('#edf1ec', .55); root.add(makeProps({ mug: 1, keys: 1 }).root);
  put(root, slab(3.3, .2, 1.95, .14), shell, 0, 0, DZ); nameplate(root, 'ClearBalance', 1.7, -.72, .206, DZ + .78);
  const X = i => (i - 2) * .6, NAMES = ['Rent', 'Food', 'Travel', 'Bills', 'Saved'];
  NAMES.forEach((s, i) => { put(root, new T.CylinderGeometry(.26, .26, .02, 40), i === 4 ? mat(MAT) : ink, X(i), .205, DZ - .3); flat(root, .56, .2, picture(336, 120, c => { c.fillStyle = INK; c.font = '700 78px ' + HAND; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 168, 62); }), X(i), .206, DZ + .13); });
  const slot = put(root, slab(1.0, .03, .1, .04, .008), ink, 1.0, .195, DZ + .74), knob = put(root, new T.CylinderGeometry(.13, .15, .16, 32), steel, .62, .28, DZ + .74); void slot;
  const cg = new T.CylinderGeometry(.215, .215, .07, 40), mark = picture(128, 128, c => { c.fillStyle = 'rgba(16,36,31,.75)'; c.font = '700 92px ' + HAND; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('₹', 64, 68); });
  const col = [0, 1, 0, 2, 3, 0, 1, 4, 3, 0, 1, 2, 1, 3, 1, 4], ODD = 14, level = [0, 0, 0, 0, 0]; let q = 5; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647;
  const coins = col.map((c, i) => { const o = put(root, cg, mat(c === 4 ? GREEN : ['#dfe5e3', '#cdd6d4'][i % 2], .35, .15)); flat(o, .3, .3, mark, 0, .037, 0); o.userData = { c, n: level[c]++, hx: (rnd() - .5) * 1.5, hz: (rnd() - .5) * .75, hy: Math.floor(i / 5) * .075, r: rnd() * 6 }; return o; });
  const extra = [0, 1, 2].map(() => { const o = put(root, cg, mat(GREEN, .35, .15)); flat(o, .3, .3, mark, 0, .037, 0); return o; });
  const paper = new T.Group(); paper.position.set(-2.35, .02, .35); paper.rotation.y = .1; root.add(paper); put(paper, slab(1.02, .012, 1.4, .03, .003), mat('#fbfaf4', .9)); flat(paper, 1.02, 1.4, picture(612, 840, c => { c.fillStyle = INK; c.font = '800 66px ' + FONT; c.textBaseline = 'top'; c.fillText('Statement', 44, 50, 520); for (let i = 0; i < 8; i++) { c.fillStyle = '#b9c4c6'; c.fillRect(44, 180 + i * 76, [260, 200, 300, 180, 240, 280, 210, 250][i], 22); c.fillStyle = '#7f9a94'; c.fillRect(470, 180 + i * 76, 96, 22); } }), 0, .016, 0, false);
  const red = C(AMBER), base = coins[ODD].material.color.clone();
  return { root, pose(t, time, calm) {
    const l = Hand(-1), r = Hand(1), BY = { 0: l, 5: l, 10: l, 14: l, 4: r, 8: r, 13: r }; let aim = 0; const whatIf = ss(3.1, 3.45, t);
    coins.forEach((o, i) => {
      const u = o.userData, s = 1.04 + i * .05, k = ss(s, s + .16, t), odd = i === ODD ? bump(2.05, 2.25, 2.72, 2.9, t) : 0, drop = i === ODD ? ss(3.14, 3.42, t) : 0;
      const y0 = .245 + u.hy, y1 = .25 + u.n * .073, x1 = X(u.c); o.position.set(mix(u.hx, x1, k), mix(y0, y1, k) + Math.sin(k * Math.PI) * .55 + odd * (calm ? .45 : .45 + Math.sin(time * 4) * .04), mix(u.hz + DZ - .3, DZ - .3, k)); o.rotation.set(odd * .7, mix(u.r, .1 * (i % 3), k), 0);
      if (i === ODD) { o.material.color.copy(base).lerp(red, ss(2.02, 2.15, t) * (1 - ss(3.4, 3.46, t))); o.material.color.lerp(C(GREEN), ss(3.4, 3.46, t)); o.position.x = mix(o.position.x, X(4), drop); o.position.y = mix(o.position.y, .25 + 2 * .073, drop) + Math.sin(drop * Math.PI) * .6; }
      if (BY[i]) { const w = bump(s - .06, s, s + .15, s + .19, t); touch(BY[i], o.position.x, o.position.y + .05, o.position.z - .08, w); aim += (BY[i] === l ? -.2 : .22) * w; }
    });
    extra.forEach((o, i) => { const k = ss(3.3 + i * .09, 3.44 + i * .09, t); o.visible = k > .001; o.position.set(X(4), .25 + (3 + i) * .073 + (1 - k) * .7, DZ - .3); });
    knob.position.x = mix(.62, 1.38, whatIf);
    const o = coins[ODD].position, far = ss(3.14, 3.42, t); touch(l, o.x, o.y + .1, o.z - .14, bump(2.02, 2.1, 2.74, 2.86, t) + bump(2.98, 3.1, 3.2, 3.27, t) * (far < .5)); touch(r, knob.position.x, .38, DZ + .74, bump(2.92, 3.06, 3.5, 3.62, t));
    return { l, r, open: ss(1.05, 1.5, t), aim: clamp(aim, -.3, .3) - .12 * bump(2.1, 2.25, 2.8, 2.95, t) + .22 * bump(3, 3.1, 3.5, 3.6, t) };
  } };
}

// Unprocrastinate: a heap of tasks, a four-way sorting board, an alarm clock and a month of bars
function unprocrastinate() {
  const GREEN = '#cad183', AMBER = '#f4a2d0', MAT = '#670626'; // from the project's own palette
  const root = new T.Group(), steel = mat('#b9c4c6', .32, .55), ink = mat(INK, .6), shell = mat('#edf1ec', .55); root.add(makeProps({ keys: 1, mug: 1 }).root);
  put(root, slab(3.1, .14, 1.95, .14), shell, 0, 0, DZ); nameplate(root, 'Unprocrastinate', 2.05, -.4, .146, DZ + .78);
  flat(root, 2.9, 1.44, picture(1856, 922, (c, w, h) => { ['Do now', 'Plan', 'Quick', 'Drop'].forEach((s, i) => { const x = i % 2 ? w / 2 + 10 : 0, y = i > 1 ? h / 2 + 10 : 0; c.fillStyle = ['#670626', '#004f49', '#ffbdc5', '#cad183'][i]; c.beginPath(); c.rect(x, y, w / 2 - 10, h / 2 - 10); c.fill(); c.fillStyle = i < 2 ? PAPER : INK; c.font = '700 78px ' + HAND; c.textBaseline = 'top'; c.fillText(s, x + 34, y + 26); }); }), 0, .146, DZ - .16);
  const cards = [], heap = [[-.1, .1, .3], [.35, -.2, -.5], [-.45, .25, .9], [.1, .35, -.25], [.5, .3, .6], [-.35, -.25, -.8], [.05, -.1, 1.2], [-.02, .12, -.1]], slots = [[-1.1, -.42], [.35, -.42], [-1.1, .33], [1.0, -.42], [-.45, -.42], [.35, .33], [-.45, .33], [1.0, .33]]; // left and right hand take turns
  const cg = slab(.56, .04, .36, .04, .01);
  for (let i = 0; i < 8; i++) { const o = put(root, cg, mat(i ? ['#fbfaf4', '#e4ebe6'][i % 2] : AMBER, .7)); for (let k = 0; k < 2; k++) put(o, slab([.34, .22][k], .006, .035, .01, .0015), ink, -.05 - k * .06, .04, -.06 + k * .11).castShadow = false; cards.push(o); }
  const clock = new T.Group(); clock.position.set(2.4, .32, .5); clock.rotation.x = .3; root.add(clock); put(clock, new T.CylinderGeometry(.6, .6, .3, 48), ink); put(clock, new T.TorusGeometry(.6, .045, 12, 48), steel, 0, .15, 0).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const b = put(clock, new T.SphereGeometry(.2, 24, 14, 0, 7, 0, Math.PI / 2), steel, s * .36, 0, -.56); b.rotation.set(-Math.PI / 2, 0, 0); b.rotation.z = -s * .5; put(clock, new T.CylinderGeometry(.05, .04, .3, 12), steel, s * .36, -.12, .52).rotation.x = Math.PI / 2; }
  flat(clock, 1.14, 1.14, picture(512, 512, c => { c.fillStyle = PAPER; c.beginPath(); c.arc(256, 256, 252, 0, 7); c.fill(); c.strokeStyle = INK; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r = i % 3 ? 212 : 190; c.lineWidth = i % 3 ? 9 : 18; c.beginPath(); c.moveTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); c.lineTo(256 + Math.cos(a) * 236, 256 + Math.sin(a) * 236); c.stroke(); } }), 0, .156, 0, false);
  const hand = (l, w) => { const h = new T.Group(); h.position.y = .17; clock.add(h); put(h, slab(w, .02, l, .02, .005), ink, 0, 0, -l / 2 + .05); return h; }, hour = hand(.3, .07), minute = hand(.46, .045);
  const bars = [.38, .62, .5, .85, .7, 1.0, .9].map((v, i) => { const o = put(root, slab(.27, 1, .42, .04, .015), mat(i === 5 ? MAT : ['#cad183', '#ffbdc5'][i % 2], .6), (i - 3) * .39, .13, DZ - .16); o.userData.v = v; return o; });
  const amber = C(AMBER), green = C(GREEN);
  return { root, pose(t, time, calm) {
    const l = Hand(-1), r = Hand(1), pile = i => ss(3.02 + i * .02, 3.2 + i * .02, t), ring = bump(2.42, 2.46, 2.78, 2.82, t); let aim = 0;
    cards.forEach((o, i) => {
      const s = 1.05 + i * .1, k = ss(s, s + .15, t), h = heap[i], q = slots[i], p = pile(i);
      const x = mix(h[0], q[0], k), y = mix(.15 + i * .045, .15, k) + Math.sin(k * Math.PI) * .5, z = mix(h[1], q[1], k) + DZ - .1;
      o.position.set(mix(x, -2.25, p), mix(y, i * .042, p) + Math.sin(p * Math.PI) * .6, mix(z, DZ - .1, p)); o.rotation.y = mix(h[2] * (1 - k), .08 * (i % 3 - 1), p);
      const w = bump(s - .06, s, s + .145, s + .18, t), own = q[0] < 0 ? l : r; touch(own, o.position.x, o.position.y + .06, o.position.z - .13, w); if (i > 5) touch(own, o.position.x, o.position.y + .06, o.position.z - .13, bump(2.98, 3.04, 3.08 + i * .02, 3.14 + i * .02, t) * (i === 6 || p < .4)); aim += (q[0] < 0 ? -.25 : .25) * w;
    });
    if (ring > 0 && !calm) cards[0].position.y += Math.abs(Math.sin(time * 9)) * .1 * ring; cards[0].material.color.copy(amber).lerp(green, ss(2.84, 2.94, t));
    const turn = ss(2.02, 2.42, t); minute.rotation.y = -turn * Math.PI * 4; hour.rotation.y = 1.9 - turn * Math.PI / 3 * 1.2; clock.rotation.z = calm ? 0 : Math.sin(time * 48) * .05 * ring;
    touch(r, 2.4, .66 + .22 * (1 - ss(2.72, 2.79, t)) + .2 * ss(2.86, 2.95, t), -.05, bump(2.6, 2.72, 2.88, 2.98, t), 1); // a finger comes down on the alarm
    const rise = clamp((t - 3.36) / .4); bars.forEach((o, i) => { const k = ss(i * .09, i * .09 + .4, rise); o.scale.y = Math.max(.001, o.userData.v * k); o.visible = k > .001; });
    // Open hands rise with the bars, as if lifting them
    const up = bump(3.34, 3.46, 3.78, 3.9, t); for (const [h, sd] of [[l, -1], [r, 1]]) { to(h.p, sd * 1.75, .3 + rise * .75, -.55, up); h.curl = mix(h.curl, .08, up); }
    return { l, r, open: ss(1.05, 1.5, t), aim: clamp(aim, -.35, .35) + .4 * bump(2.1, 2.25, 2.8, 2.95, t) - .4 * bump(3.0, 3.1, 3.25, 3.35, t) };
  } };
}
