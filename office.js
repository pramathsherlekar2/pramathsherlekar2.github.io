// The office around the desk: one bay per project, plus the desk itself, his chair and the things that move by themselves.
const FLOOR = -4.2, WALL = -7.4;

// Collects many small shapes into one mesh, so a full room stays quick to draw
function Kit() {
  const P = [], N = [], K = [], m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), n3 = new T.Matrix3();
  const kit = {
    add(geo, color, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
      const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal, c = C(color);
      m.compose(v.set(x, y, z).clone(), q.setFromEuler(e.set(rx, ry, rz)), new T.Vector3(sx, sy, sz)); n3.getNormalMatrix(m);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); K.push(c.r, c.g, c.b); }
      return kit;
    },
    box: (w, h, d, color, x, y, z, ry = 0, rz = 0) => kit.add(BOX, color, x, y + h / 2, z, 0, ry, rz, w, h, d), // y is the underside
    mesh() { const g = new T.BufferGeometry(); [['position', P], ['normal', N], ['color', K]].forEach(([k, a]) => g.setAttribute(k, new T.Float32BufferAttribute(a, 3))); return new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true })); }
  };
  return kit;
}
const BOX = new T.BoxGeometry(1, 1, 1), CYL = new T.CylinderGeometry(1, 1, 1, 24), POT = new T.CylinderGeometry(1, .74, 1, 28), BALL = new T.SphereGeometry(1, 18, 14);
const poster = (p, w, h, tex, x, y, z) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true })); o.position.set(x, y, z); p.add(o); return o; };

// A leaf that bends over, used for every plant
const LEAF = (() => { const g = new T.PlaneGeometry(1, 1, 2, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) + .5, x = p.getX(i) * 2, w = Math.sin(Math.PI * Math.pow(t, .7)) * .17; p.setXYZ(i, x * w, t - t * t * .22, t * t * .55 + Math.abs(x) * w * .5); } g.computeVertexNormals(); const back = g.clone(); back.index = null; return g; })();
function plant(p, x, y, z, size, pot, greens, count = 15) {
  const base = Kit(); base.add(POT, pot, 0, .3 * size, 0, 0, 0, 0, .34 * size, .6 * size, .34 * size).add(CYL, '#3a2a20', 0, .59 * size, 0, 0, 0, 0, .31 * size, .03, .31 * size);
  const b = base.mesh(); b.position.set(x, y, z); p.add(b);
  const top = Kit(); for (let i = 0; i < count; i++) { const a = i * 2.4, k = i / count; top.add(LEAF, greens[i % greens.length], Math.sin(a) * .05, 0, Math.cos(a) * .05, .12 + (1 - k) * .75, a, 0, size * (1.1 + k * .5), size * (1.1 + k * .9), size); }
  const l = top.mesh(); l.material.side = T.DoubleSide; l.position.set(x, y + .56 * size, z); l.rotation.order = 'ZXY'; p.add(l); return l;
}

function makeOffice() {
  const root = new T.Group(), sway = [], blinks = [], clocks = [], clouds = [];
  // Each bay: wall colour, trim, wood and accents, from the same palettes as the desk pads
  const LOOK = [
    { trim: '#fbf8f1', wood: '#b98a5e', a: '#176d65', b: '#e99483', c: '#172c40', sky: ['#a9dbe0', '#eaf6f1'], land: '#4f9a8e', leaf: ['#1f7a5c', '#2f9470', '#176d65'] },
    { trim: '#fffef0', wood: '#c99a6c', a: '#670626', b: '#cdbdff', c: '#004f49', sky: ['#b9c9ff', '#ffe3ea'], land: '#8f76e0', leaf: ['#0b6b5e', '#2a8a6e', '#7fa04a'] },
    { trim: '#f7f3ec', wood: '#8a5a3a', a: '#55389e', b: '#f0b43c', c: '#22263a', sky: ['#c8b8ee', '#ffe2b8'], land: '#7d5fc0', leaf: ['#2f7a55', '#47966a', '#256447'] },
    { trim: '#fdfaf2', wood: '#6b4a34', a: '#5a7b41', b: '#d5851f', c: '#3b281b', sky: ['#bfe0df', '#fbf3d9'], land: '#7fa262', leaf: ['#4a7a35', '#6b9a4a', '#3f6a2e'] }
  ];
  const bays = LOOK.map((L, n) => {
    const bay = new T.Group(); bay.position.x = n * GAP; root.add(bay); const k = Kit(), W = WALL;
    // Skirting and a rail that runs through the whole office
    k.box(GAP, .55, .16, L.trim, -2, FLOOR, W + .08).box(GAP, .1, .12, L.trim, -2, 1.05, W + .06);
    // Window, with a view, a sill and a blind
    const wx = -6.1, wy = 1.5, ww = 4.4, wh = 4.6;
    poster(bay, ww, wh, picture(704, 736, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, L.sky[0]); g.addColorStop(1, L.sky[1]); c.fillStyle = g; c.fillRect(0, 0, w, h); let s = 11 + n * 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
      for (const [al, base] of [[.3, 430], [.6, 520]]) { c.globalAlpha = al; c.fillStyle = L.land; for (let x = -20; x < w;) { const bw = 40 + r() * 70, bh = 60 + r() * 210; c.fillRect(x, base - bh * .6 + 60, bw, h); c.globalAlpha = al * .7; c.fillStyle = '#ffffff'; for (let y = base - bh * .6 + 84; y < h - 40; y += 34) for (let q = x + 10; q < x + bw - 14; q += 22) if (r() > .45) c.fillRect(q, y, 9, 14); c.fillStyle = L.land; c.globalAlpha = al; x += bw + 6; } } c.globalAlpha = 1;
    }), wx, wy, W + .02);
    const cloud = poster(bay, 1.7, .6, picture(256, 96, c => { c.fillStyle = 'rgba(255,255,255,.9)'; for (const [x, y, q] of [[70, 62, 30], [118, 44, 40], [170, 58, 34], [212, 70, 20], [38, 74, 18]]) { c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); } }), wx, wy + 1.4, W + .03); clouds.push([cloud, wx, n]);
    for (const s of [-1, 0, 1]) k.box(s ? .2 : .1, wh + .3, .22, L.trim, wx + s * ww / 2, wy - wh / 2 - .15, W + .1); k.box(ww, .1, .2, L.trim, wx, wy - .05, W + .1).box(ww + .3, .2, .24, L.trim, wx, wy + wh / 2, W + .1).box(ww + .7, .16, .7, L.trim, wx, wy - wh / 2 - .16, W + .32);
    for (let i = 0; i < 6; i++) k.box(ww - .1, .05, .2, i % 2 ? L.trim : '#ffffff', wx, wy + wh / 2 - .16 - i * .17, W + .2);
    // Sunlight falling on the floor
    const ray = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([wx - 2.1, 0, 0, wx + 2.1, 0, 0, wx + 3.6, 0, 3.4, wx - 2.1, 0, 0, wx + 3.6, 0, 3.4, wx - .6, 0, 3.4], 3)), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .22, depthWrite: false, side: T.DoubleSide })); ray.position.set(0, FLOOR + .02, W + .6); bay.add(ray);
    // Long cabinet under the wall pieces
    const cz = W + 1.05, cy = FLOOR + .3, ch = 3.1; k.box(7.2, ch, 1.9, L.wood, .6, cy, cz).box(7.4, .14, 2.05, L.trim, .6, cy + ch, cz).box(6.8, .3, 1.6, L.c, .6, FLOOR, cz - .1);
    for (let i = 0; i < 5; i++) { const x = .6 + (i - 2) * 1.42; k.box(1.32, ch - .24, .05, n % 2 ? L.trim : L.wood, x, cy + .12, cz + .96); k.box(.44, .07, .07, L.c, x, cy + ch - .62, cz + 1.02); if (i % 2) k.box(1.32, .03, .06, L.c, x, cy + ch * .5, cz + .97); }
    const Y = cy + ch + .14; // top of the cabinet
    const books = (x, y, z, count, hues, big = 1) => { let u = x; for (let i = 0; i < count; i++) { const w = (.13 + (i * 37 % 5) * .025) * big, h = (.72 + (i * 53 % 7) * .055) * big; k.box(w, h, .62 * big, hues[i * 5 % hues.length], u + w / 2, y, z).box(w + .004, .05, .625 * big, L.trim, u + w / 2, y + h * .74, z); u += w + .012; } return u; };
    const hues = [L.a, L.b, L.c, L.trim, L.leaf[1], '#c9b79c'];
    if (n === 0) { // Aarvi: pinned family photos, a first-aid case
      poster(bay, 3.5, 2.5, picture(896, 640, (c, w, h) => { c.fillStyle = '#b98a5e'; c.fillRect(0, 0, w, h); c.fillStyle = '#d9b488'; c.fillRect(24, 24, w - 48, h - 48); [[90, 80, 190, 220, -.05, '#a9dbe0'], [340, 60, 240, 180, .04, '#fbe0d6'], [640, 90, 180, 220, -.03, '#d8efe9'], [120, 360, 240, 190, .03, '#fff6d8'], [430, 300, 170, 230, -.04, '#ffffff'], [650, 370, 180, 180, .05, '#f7c9bd']].forEach(([x, y, pw, ph, r, f], i) => { c.save(); c.translate(x + pw / 2, y + ph / 2); c.rotate(r); c.fillStyle = '#fff'; c.fillRect(-pw / 2, -ph / 2, pw, ph); c.fillStyle = f; c.fillRect(-pw / 2 + 12, -ph / 2 + 12, pw - 24, ph - 50); c.fillStyle = L.a; if (i % 2) { c.globalAlpha = .7; for (let q = 0; q < 3; q++) c.fillRect(-pw / 2 + 28, -ph / 2 + 34 + q * 32, (pw - 56) * [.9, .7, .5][q], 12); } else for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 32, -8, 22, 0, 7); c.fill(); c.beginPath(); c.arc(q * 32, ph / 2 - 38, 36, Math.PI, 0); c.fill(); } c.globalAlpha = 1; c.fillStyle = L.b; c.beginPath(); c.arc(0, -ph / 2 + 8, 11, 0, 7); c.fill(); c.restore(); }); }), 2.35, 2.25, W + .06);
      k.box(1.3, .85, .7, '#fbf8f1', 3.2, Y, cz).box(.5, .15, .02, L.b, 3.2, Y + .35, cz + .36).box(.15, .5, .02, L.b, 3.2, Y + .175, cz + .36).box(.5, .08, .1, L.c, 3.2, Y + .88, cz); books(-1.9, Y, cz, 8, hues);
      // Tall bookcase at the far end of the room
      for (const s of [-1, 1]) k.box(.14, 8.6, 1.1, L.wood, -11.4 + s * 1.7, FLOOR, W + .6); for (let r = 0; r < 6; r++) k.box(3.4, .12, 1.1, L.wood, -11.4, FLOOR + .3 + r * 1.62, W + .6); for (let r = 0; r < 5; r++) { const e = books(-13, FLOOR + .42 + r * 1.62, W + .65, 9 + r * 3 % 4, hues, 1.25); if (e < -10.9) k.add(POT, r % 2 ? L.b : L.a, -10.3, FLOOR + .8 + r * 1.62, W + .7, 0, 0, 0, .3, .76, .3); }
    } else if (n === 1) { // Unprocrastinate: a planning board full of notes
      poster(bay, 4.0, 2.7, picture(1024, 691, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8c2dd'; c.lineWidth = 22; c.strokeRect(11, 11, w - 22, h - 22); c.fillStyle = L.a; c.font = '800 54px ' + FONT; ['To do', 'Doing', 'Done'].forEach((s, i) => { c.fillText(s, 70 + i * 315, 100); if (i) c.fillRect(38 + i * 315, 56, 5, h - 110); }); const f = ['#ffbdc5', '#cad183', '#feffaf', '#cdbdff', '#9abcd7', '#f4a2d0']; [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [2.52, 0], [2.52, 1], [4.95, 0], [5.95, 0], [4.95, 1], [5.95, 1], [4.95, 2]].forEach(([x, y], i) => { c.save(); c.translate(125 + x * 127, 205 + y * 145); c.rotate(((i * 7 % 5) - 2) * .035); c.fillStyle = f[i % 6]; c.fillRect(-54, -54, 108, 108); c.fillStyle = 'rgba(63,41,43,.55)'; c.fillRect(-38, -30, 72, 9); c.fillRect(-38, -8, 52, 9); c.restore(); }); }), 2.5, 2.3, W + .06);
      books(-2.3, Y, cz, 6, hues); k.add(BALL, '#f4a2d0', 3.4, Y + .34, cz, 0, 0, 0, .34, .34, .34).add(CYL, L.c, 3.4, Y + .06, cz, 0, 0, 0, .24, .12, .24).box(.9, .1, .6, L.b, 2.2, Y, cz).box(.8, .1, .56, L.a, 2.2, Y + .1, cz, .1);
    } else if (n === 2) { // DataKriti: a wall of books and rolled papers
      const sx = 1.9, sw = 5; for (const s of [-1, 0, 1]) k.box(.12, 4.2, .9, L.wood, sx + s * sw / 2, Y, W + .5); for (let r = 0; r < 4; r++) k.box(sw, .1, .9, L.wood, sx, Y + r * 1.36, W + .5);
      for (let r = 0; r < 3; r++) for (const s of [0, 1]) { const x = sx - sw / 2 + .12 + s * sw / 2, y = Y + r * 1.36 + .1; if ((r + s) % 3 === 1) { for (let q = 0; q < 6; q++) k.add(CYL, ['#e8d3a8', '#d6a76c', '#f3e6c8'][q % 3], x + .3 + (q % 3) * .33 + (q > 2 ? .16 : 0), y + .16 + (q > 2 ? .28 : 0), W + .55, Math.PI / 2, 0, 0, .155, .8, .155); books(x + 1.3, y, W + .55, 5, hues, 1.05); } else books(x, y, W + .55, 12, [L.a, L.b, '#a33b3b', L.c, '#d6a76c', '#7d5fc0'], 1.08); }
      k.add(POT, L.b, -2.1, Y + .35, cz, 0, 0, 0, .3, .7, .3);
    } else { // ClearBalance: a chart on the wall, files and a coin jar
      poster(bay, 3.9, 2.5, picture(1000, 641, (c, w, h) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); c.strokeStyle = L.c; c.lineWidth = 20; c.strokeRect(10, 10, w - 20, h - 20); [.34, .42, .38, .52, .6, .56, .74, .86].forEach((v, i) => { c.fillStyle = i === 7 ? L.b : i % 2 ? '#87a96b' : '#5a7b41'; c.fillRect(90 + i * 106, 560 - v * 440, 70, v * 440); }); c.strokeStyle = L.c; c.lineWidth = 9; c.beginPath(); [.42, .48, .47, .6, .69, .67, .84, .98].forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](125 + i * 106, 545 - v * 440)); c.stroke(); c.fillStyle = L.c; c.fillRect(70, 560, 870, 8); }), 2.4, 2.25, W + .06);
      for (let i = 0; i < 6; i++) k.box(.2, .95, .7, [L.a, L.b, L.c][i % 3], -2.2 + i * .23, Y, cz).box(.12, .3, .01, '#fdfaf2', -2.2 + i * .23, Y + .45, cz + .36);
      k.add(CYL, '#e4eedb', 3.3, Y + .4, cz, 0, 0, 0, .36, .8, .36).add(CYL, L.b, 3.3, Y + .26, cz, 0, 0, 0, .365, .5, .365).add(CYL, L.c, 3.3, Y + .84, cz, 0, 0, 0, .38, .08, .38);
    }
    if (n === 0 || n === 3) { // Small server rack with blinking lights
      const x = 5.35, z = W + 1.1; k.box(1.5, 5.2, 1.5, '#22302c', x, FLOOR, z); for (let r = 0; r < 9; r++) k.box(1.3, .42, .04, r % 3 === 2 ? '#3a4a45' : '#2c3b36', x, FLOOR + .28 + r * .52, z + .76).box(.5, .05, .02, '#5d716a', x - .2, FLOOR + .47 + r * .52, z + .79);
      const dots = new T.InstancedMesh(new T.BoxGeometry(.06, .06, .02), new T.MeshBasicMaterial(), 27), M = new T.Matrix4(); for (let i = 0; i < 27; i++) { M.makeTranslation(x + .3 + (i % 3) * .13, FLOOR + .49 + Math.floor(i / 3) * .52, z + .8); dots.setMatrixAt(i, M); dots.setColorAt(i, C('#7fd8be')); } bay.add(dots); blinks.push(dots);
    } else sway.push(plant(bay, 5.3, FLOOR, W + 1.5, 2.5, L.b, L.leaf, 19));
    sway.push(plant(bay, -3.2 + (n === 2 ? .2 : 0), Y, cz, .95, n % 2 ? L.b : L.a, L.leaf, 13));
    // Wall clock, showing the visitor's own time
    const ck = new T.Group(); ck.position.set(-2.35, 2.35, W + .1); bay.add(ck); const kc = Kit(); kc.add(CYL, L.c, 0, 0, 0, Math.PI / 2, 0, 0, .62, .12, .62).add(CYL, '#ffffff', 0, 0, .04, Math.PI / 2, 0, 0, .54, .08, .54); for (let i = 0; i < 12; i++) kc.box(.03, .1, .01, L.c, Math.sin(i * Math.PI / 6) * .45, Math.cos(i * Math.PI / 6) * .45 - .05, .09, 0, 0); ck.add(kc.mesh());
    const hands = [[.3, .06], [.42, .04], [.44, .018]].map(([l, w], i) => { const h = new T.Group(); h.position.z = .1 + i * .01; const o = new T.Mesh(BOX, new T.MeshBasicMaterial({ color: C(i === 2 ? L.b : L.c) })); o.scale.set(w, l, .01); o.position.y = l / 2 - .04; h.add(o); ck.add(h); return h; }); clocks.push(hands);
    bay.add(k.mesh()); return bay;
  });

  // Walls and floor share one colour that blends as he rolls; the floor has boards and a rug under each desk
  const wall = new T.Mesh(new T.PlaneGeometry(170, 26), new T.MeshBasicMaterial()); wall.position.set(20, 8.8, WALL); root.add(wall);
  const boards = picture(1024, 512, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let r = 0; r < 4; r++) { for (let i = 0; i < 3; i++) { c.fillStyle = `rgba(90,60,35,${.05 + ((r * 5 + i * 3) % 4) * .035})`; c.fillRect((i * w / 3 + r * 137) % w, r * h / 4, w / 3, h / 4); } c.fillStyle = 'rgba(60,38,22,.38)'; c.fillRect(0, r * h / 4, w, 3); c.fillRect((r * 311 + 90) % w, r * h / 4, 3, h / 4); } });
  boards.wrapS = boards.wrapT = T.RepeatWrapping; boards.repeat.set(22, 5);
  const ground = new T.Mesh(new T.PlaneGeometry(170, 20), new T.MeshBasicMaterial({ map: boards })); ground.rotation.x = -Math.PI / 2; ground.position.set(20, FLOOR, WALL + 10); ground.renderOrder = wall.renderOrder = 8; root.add(ground); // big backgrounds go last, so hidden pixels are skipped
  const low = new T.Mesh(new T.PlaneGeometry(170, 1.6), new T.MeshBasicMaterial({ transparent: true, map: picture(8, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(40,25,15,.34)'); g.addColorStop(1, 'rgba(40,25,15,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }), depthWrite: false })); low.rotation.x = -Math.PI / 2; low.position.set(20, FLOOR + .015, WALL + .8); root.add(low);

  // The desk: oak, with a cutting-mat pad for every project
  const EDGE = -2.15, oak = picture(1024, 512, (c, w, h) => { c.fillStyle = '#d3aa7a'; c.fillRect(0, 0, w, h); let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 150; i++) { const y = r() * h, x = r() * w, l = 200 + r() * 700; c.strokeStyle = r() > .5 ? 'rgba(120,76,38,.2)' : 'rgba(255,236,205,.22)'; c.lineWidth = 1 + r() * 3; for (const o of [0, -w]) { c.beginPath(); c.moveTo(x + o, y); c.quadraticCurveTo(x + o + l / 2, y + (r() - .5) * 16, x + o + l, y); c.stroke(); } } });
  oak.wrapS = oak.wrapT = T.RepeatWrapping; oak.repeat.set(20, 4); const top = new T.Mesh(new T.PlaneGeometry(170, 24), new T.MeshBasicMaterial({ map: oak })); top.rotation.x = -Math.PI / 2; top.position.set(20, -.02, EDGE + 12); top.renderOrder = 7; root.add(top);
  const rim = put(root, new T.BoxGeometry(170, .22, .12), mat('#e6c398', .6), 20, -.13, EDGE); rim.castShadow = false;
  const ruled = (base, rule) => { const t = picture(1024, 1024, (c, w) => { c.fillStyle = base; c.fillRect(0, 0, w, w); const u = w / 4; c.fillStyle = rule; for (let i = 0; i < 16; i++) { const big = i % 4 === 0, t = big ? 5 : 3; c.globalAlpha = big ? .5 : .17; c.fillRect(i * u / 4, 0, t, w); c.fillRect(0, i * u / 4, w, t); } c.globalAlpha = 1; }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  BENCH.forEach(([base, rule], n) => {
    const x0 = n ? -8.35 : -40, x1 = 4.3, z0 = -1.82, z1 = 20, flatShape = (g, y, m, o) => { const p = new T.Mesh(g, m); p.rotation.x = -Math.PI / 2; p.position.set(n * GAP, y, 0); p.renderOrder = o; root.add(p); };
    const s = i => { const h = new T.Shape(), a = x0 + i, b = x1 - i, f = -z0 - i, q = .3; h.moveTo(a, -z1); h.lineTo(a, f - q); h.quadraticCurveTo(a, f, a + q, f); h.lineTo(b - q, f); h.quadraticCurveTo(b, f, b, f - q); h.lineTo(b, -z1); return new T.ShapeGeometry(h, 8); };
    flatShape(s(-.05), -.012, new T.MeshBasicMaterial({ color: C('#7d5a38') }), 6); 
    const g = s(0), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 4, uv.getY(i) / 4); flatShape(g, 0, new T.MeshBasicMaterial({ map: ruled(base, rule) }), 5);
  });

  // Steam over the coffee
  const puff = picture(64, 64, c => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const steam = [0, 1, 2, 3, 4].map(() => { const o = new T.Sprite(new T.SpriteMaterial({ map: puff, transparent: true, depthWrite: false })); root.add(o); return o; });

  const tones = BENCH.map(b => [C(b[2]), C(b[2]).lerp(C('#a9805a'), .42)]), dot = C('#7fd8be'), off = C('#31423c'); let tick = -9;
  sway.forEach(o => { o.userData = { gust: 0, vel: 0 }; });
  return { root, EDGE, sway, steam: 0, update(time, at, px, calm, dt) {
    for (const { userData: u } of sway) { u.vel += (-u.gust * 60 - u.vel * 4.5) * dt; u.gust += u.vel * dt; }
    const i = clamp(Math.floor(at), 0, 3), j = Math.min(3, i + 1), f = ss(.2, .8, at - i); [wall, ground].forEach((o, n) => o.material.color.copy(tones[i][n]).lerp(tones[j][n], f));
    bays.forEach((b, n) => b.visible = Math.abs(n - at) < 1.45);
    if (!calm) { sway.forEach((o, n) => { o.rotation.z = Math.sin(time * .9 + n * 1.7) * .035 + o.userData.gust; o.rotation.x = Math.sin(time * .7 + n) * .02; }); clouds.forEach(([o, x, n]) => { o.position.x = x + ((time * .06 + n * .7) % 2.6) - 1.3; o.material.opacity = Math.sin(((time * .06 + n * .7) % 2.6) / 2.6 * Math.PI); }); }
    steam.forEach((o, n) => { const k = calm ? n / 5 : (time * .28 + n / 5) % 1; o.position.set(px + 3.35 + Math.sin(time * .8 + n * 2) * .07 * k, .55 + k * 1.05, -1.15); o.scale.setScalar(.16 + k * (.4 + this.steam * .5)); o.material.opacity = Math.sin(k * Math.PI) * (.5 + this.steam * .45); });
    if (Math.abs(time - tick) > .22) { tick = time; for (const d of blinks) { for (let q = 0; q < 27; q++) d.setColorAt(q, calm || Math.sin(q * 12.9 + Math.floor(time * 4.5) * 7.3) > -.35 ? dot : off); d.instanceColor.needsUpdate = true; }
      const now = new Date(), s = now.getSeconds(), m = now.getMinutes() + s / 60, h = now.getHours() % 12 + m / 60; for (const [a, b, c] of clocks) { a.rotation.z = -h * Math.PI / 6; b.rotation.z = -m * Math.PI / 30; c.rotation.z = -s * Math.PI / 30; } }
  } };
}

// Office chair, desk lamp and the other things that belong on a real desk
function makeChair() {
  const g = new T.Group(), ink = new T.MeshBasicMaterial({ color: C('#12110f'), side: T.BackSide }), pad = (w, h, d, r, m, x, y, z, rx) => { const o = new T.Group(); o.position.set(x, y, z); o.rotation.x = rx; put(o, slab(w, h, d, r, .05), m); const e = new T.Mesh(slab(w + .04, h + .04, d + .04, r + .02, .05), ink); e.position.y = -.02; o.add(e); g.add(o); };
  const cloth = mat('#2f4844', .9); pad(1.9, .24, 2.5, .42, cloth, 0, .55, -3.42, Math.PI / 2 - .06); pad(1.0, .2, .62, .24, cloth, 0, 2.05, -3.5, Math.PI / 2 - .06); fuse(g); return g;
}
function deskThings(has) {
  const g = new T.Group(), ink = mat('#1c2a26', .5), steel = mat('#c3cdcf', .32, .55), white = mat('#f4f6f3', .5), a = mat(has.a, .55), b = mat(has.b, .55);
  // Lamp, at the back left
  put(g, new T.CylinderGeometry(.34, .38, .1, 32), a, -3.35, .05, -1.35); put(g, tube([[-3.35, .1, -1.35], [-3.62, .95, -1.4], [-3.75, 1.75, -1.35]], .045, 12), steel); put(g, tube([[-3.75, 1.75, -1.35], [-3.3, 2.15, -1.2], [-2.75, 2.2, -1.05]], .045, 12), steel); put(g, new T.SphereGeometry(.09, 16, 12), a, -3.75, 1.75, -1.35);
  const shade = new T.Group(); shade.position.set(-2.68, 2.16, -1.03); shade.rotation.z = .28; g.add(shade); const cone = put(shade, new T.CylinderGeometry(.14, .42, .46, 32, 1, true), a, 0, -.14, 0); cone.material = cone.material.clone(); cone.material.side = T.DoubleSide; const bulb = put(shade, new T.SphereGeometry(.13, 16, 12), new T.MeshBasicMaterial({ color: C('#fff3c9') }), 0, -.24, 0); bulb.castShadow = false;
  const pool = new T.Mesh(new T.CircleGeometry(1.15, 40), new T.MeshBasicMaterial({ map: picture(128, 128, c => { const q = c.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,240,190,.55)'); q.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false })); pool.rotation.x = -Math.PI / 2; pool.position.set(-2.62, .006, -.95); pool.renderOrder = 3; g.add(pool); g.userData = { shade, pool, bulb, on: 1, glow: 1, tip: 0 };
  g.live = [shade, pool];
  // Pen pot
  put(g, new T.CylinderGeometry(.19, .17, .46, 28), b, 2.7, .23, -1.62); [['#1c2a26', .08, .16], [has.a, -.07, -.12], ['#f4f6f3', .02, .05], ['#e0a02b', -.02, -.2]].forEach(([c, dx, tilt], i) => { const p = put(g, new T.CylinderGeometry(.024, .024, .62, 10), mat(c, .5), 2.7 + dx, .56, -1.62 + (i - 1.5) * .05); p.rotation.z = -tilt; });
  if (has.laptop) { const l = new T.Group(); l.position.set(2.62, 0, 2.3); l.rotation.y = .22; l.scale.setScalar(.92); g.add(l); put(l, slab(1.75, .07, 1.15, .08, .02), steel, 0, 0, 0); const s = new T.Group(); s.position.set(0, .07, .54); s.rotation.x = -1.22; l.add(s); put(s, slab(1.75, .05, 1.15, .08, .015), steel, 0, 0, .0).position.z = .56; const mark = flat(s, .5, .3, picture(256, 154, c => { c.strokeStyle = INK; c.lineWidth = 18; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (const q of [[86, 40, 44, 77, 86, 114], [170, 40, 212, 77, 170, 114], [142, 30, 114, 124]]) { c.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); } c.stroke(); }), 0, -.004, .56); mark.rotation.set(Math.PI / 2, 0, 0); }
  if (has.notes) { const n = new T.Group(); n.position.set(-2.55, 0, 2.15); n.rotation.y = .22; g.add(n); put(n, slab(1.05, .08, 1.35, .06, .015), a); put(n, slab(.98, .03, 1.28, .04, .008), white, 0, .07, 0); for (let i = 0; i < 6; i++) put(n, slab([.7, .6, .72, .5, .66, .4][i], .004, .03, .01, .001), steel, -.05, .1, -.42 + i * .16).castShadow = false; const p = put(n, new T.CylinderGeometry(.035, .035, 1.0, 12), ink, .3, .14, .1); p.rotation.set(Math.PI / 2, 0, .5); }
  if (has.stick) [['#ffbdc5', 3.1, 2.4, .2], ['#feffaf', 3.45, 2.2, -.15]].forEach(([c, x, z, r], i) => { const p = put(g, slab(.5, .02 + i * .015, .5, .015, .004), mat(c, .9), x, 0, z); p.rotation.y = r; });
  fuse(g, g.live || []); return g;
}
