// Shared helpers, and the character: Pramath's own portrait rebuilt in 3D, with flat shading and ink outlines.
// Phones get the same scene built from fewer, larger facets. At that size the difference can't be seen, and it draws much faster.
const LITE = matchMedia('(pointer:coarse)').matches || innerWidth < 820;
const T = LITE ? (() => {
  const cut = n => n > 8 ? Math.max(8, Math.round(n * .58)) : n, less = (K, ...at) => class extends K { constructor(...a) { for (const i of at) if (a[i]) a[i] = cut(a[i]); super(...a); } };
  return Object.assign({}, THREE, { SphereGeometry: less(THREE.SphereGeometry, 1, 2), CylinderGeometry: less(THREE.CylinderGeometry, 3), TorusGeometry: less(THREE.TorusGeometry, 2, 3), LatheGeometry: less(THREE.LatheGeometry, 1), TubeGeometry: less(THREE.TubeGeometry, 1), CircleGeometry: less(THREE.CircleGeometry, 1) });
})() : THREE;
const C = h => new T.Color(h).convertSRGBToLinear();
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const mix = (a, b, k) => a + (b - a) * k;
// Phong looks the same here as the heavier physical material, and draws much faster
const mat = (h, rough = .75, metal = 0) => { const k = metal > .3 ? .24 : rough < .5 ? .07 : .02; return new T.MeshPhongMaterial({ color: C(h), shininess: metal > .3 ? 60 : rough < .5 ? 40 : 20, specular: new T.Color(k, k, k) }); };
const put = (p, geo, m, x = 0, y = 0, z = 0) => {
  const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
const tube = (pts, r, seg = 24) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), seg, r, 6);
function rshape(w, d, r) {
  const s = new T.Shape(), x = w / 2, y = d / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s;
}
// Rounded slab: w wide, h tall, d deep, resting on y = 0.
function slab(w, h, d, r = .08, b = .025, hole) {
  const s = rshape(w - 2 * b, d - 2 * b, r); if (hole) s.holes.push(hole);
  const g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: LITE ? 1 : 2, curveSegments: LITE ? 3 : 5 });
  g.rotateX(-Math.PI / 2); g.translate(0, b, 0); return g;
}

// Moves a hand on a spring in small equal steps, so it is just as quick on a slow device as on a fast one
function spring(o, dt, pull, drag) { for (let left = dt; left > 0; left -= .008) { const h = Math.min(left, .008); for (const q of 'xyz') { o.vel[q] += ((o.target[q] - o.now[q]) * pull - o.vel[q] * drag) * h; o.now[q] += o.vel[q] * h; } } }

function makePerson() {
  const K = { ink: '#12110f', skin: '#dc9f7a', skin2: '#b4775a', hair: '#2e2c29', jacket: '#3f3433', lapel: '#2c2423', shirt: '#e6d8c8', shirt2: '#cfb8a0', tie: '#2a3b3b', tie2: '#1f2b2b', knot: '#36505a', mint: '#7fd8be', pin: '#e9b44c', phone: '#4f473f', panel: '#645b4e', lens: '#1c2327' };
  // Flat shading in three steps, like the drawing
  const ramp = new T.DataTexture(new Uint8Array([105, 105, 205, 255]), 4, 1, T.LuminanceFormat); ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true;
  const toon = (h, o = {}) => new T.MeshToonMaterial({ color: C(h), gradientMap: ramp, ...o });
  // Ink outline: the same shape, pushed outwards and drawn inside out
  const inks = {}, ink = w => inks[w] || (inks[w] = Object.assign(new T.MeshBasicMaterial({ color: C(K.ink), side: T.BackSide }), {
    onBeforeCompile: sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * ' + w.toFixed(4) + ';'); }, customProgramCacheKey: () => 'ink' + w, userData: { ink: w }
  }));
  const line = (p, geo, m, x, y, z, w = .017) => { const o = put(p, geo, m, x, y, z); o.add(new T.Mesh(geo, ink(w))); return o; };
  const skin = toon(K.skin), hair = toon(K.hair), hair2 = toon('#393633'), jacket = toon(K.jacket), shirt = toon(K.shirt), phone = toon(K.phone), panel = toon(K.panel);
  const black = new T.MeshBasicMaterial({ color: C(K.ink) }), mint = new T.MeshBasicMaterial({ color: C(K.mint) });
  const root = new T.Group(), body = new T.Group(); root.add(body);

  // Suit: ellipse rings, with the lapels, shirt, tie and pin drawn on the front. y = 0 is chest height.
  const R = [[-2, .92, .54], [-1.1, .96, .56], [-.3, 1.04, .6], [.25, 1.13, .6], [.6, 1.12, .53], [.82, .9, .45], [.97, .58, .37], [1.12, .34, .31]];
  const curve = new T.CatmullRomCurve3(R.map(r => new T.Vector3(...r))), U = 72, V = 54, pos = [], uv = [], idx = [];
  for (let j = 0; j <= V; j++) {
    const p = curve.getPoint(j / V);
    for (let i = 0; i <= U; i++) {
      const a = i / U * Math.PI * 2, x = Math.sin(a) * p.y, z = Math.cos(a) * p.z;
      pos.push(x, p.x, z + .06 * Math.cos(a) * (1 - ss(.1, .9, p.x))); uv.push((x + 1.3) / 2.6, (p.x + 2) / 3.3);
      if (i < U && j < V) { const q = j * (U + 1) + i; idx.push(q, q + 1, q + U + 1, q + 1, q + U + 2, q + U + 1); }
    }
  }
  const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); tg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); tg.setIndex(idx); tg.computeVertexNormals();
  const cloth = document.createElement('canvas'); cloth.width = 1664; cloth.height = 2112; const g = cloth.getContext('2d'), k = 640;
  const poly = (pts, fill, lw = 0, closed = true) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo']((x + 1.3) * k, (1.3 - y) * k)); if (closed) g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw * k; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = lw < 0 ? '' : poly.c || K.ink; g.stroke(); } };
  const flip = p => p.map(([x, y]) => [-x, y]);
  g.fillStyle = K.jacket; g.fillRect(0, 0, 1664, 2112);
  poly([[-.5, 1.3], [.5, 1.3], [.37, .7], [.11, -.5], [0, -.78], [-.11, -.5], [-.37, .7]], K.shirt); poly([[.26, .4], [.34, .5], [.11, -.5], [.1, -.3]], K.shirt2);
  poly([[-.055, .4], [.055, .4], [.12, -.5], [0, -.8], [-.12, -.5]], K.tie, .02); poly([[-.055, .4], [-.01, .4], [-.03, -.72], [-.12, -.5]], K.tie2);
  poly.c = K.mint; poly([[-.075, -.02], [-.03, -.075], [-.075, -.13]], 0, .024, false); poly([[0, -.13], [.07, -.13]], 0, .024, false); poly.c = null;
  for (const f of [p => p, flip]) {
    poly(f([[.44, 1.02], [.62, .8], [.81, .48], [.54, .395], [.69, .3], [.5, -.2], [.19, -.8], [0, -.8], [.11, -.5], [.35, .5]]), K.jacket, .02);
    poly(f([[.44, 1.02], [.36, .5], [.12, -.5], [0, -.8], [.1, -.8], [.24, -.4], [.47, .45], [.5, .95]]), K.lapel);
    poly(f([[.44, 1.02], [.35, .5], [.11, -.5], [0, -.8]]), 0, .02, false); poly(f([[.58, .84], [.54, .395]]), 0, .012, false);
    poly(f([[.95, .2], [.88, -.4], [.8, -1.2]]), 0, .016, false);
  }
  poly([[-.34, 1.2], [.34, 1.2], [0, .6]], K.skin);
  for (const f of [p => p, flip]) { poly(f([[.5, .95], [.3, .37], [.02, .6], [.32, 1.15], [.42, 1.15]]), K.shirt, .02); }
  poly([[-.115, .56], [.115, .56], [.07, .35], [-.07, .35]], K.knot, .02);
  g.save(); g.translate((.62 + 1.3) * k, (1.3 - .12) * k); g.rotate(.1); g.fillStyle = K.pin; g.strokeStyle = K.ink; g.lineWidth = 12; g.beginPath(); g.rect(-66, -45, 132, 90); g.fill(); g.stroke(); g.lineWidth = 9; g.lineCap = 'round'; g.beginPath();
  for (const q of [[-24, -18, -44, 0, -24, 18], [24, -18, 44, 0, 24, 18], [8, -22, -8, 22]]) { g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); } g.stroke(); g.restore();
  const tex = new T.CanvasTexture(cloth); tex.encoding = T.sRGBEncoding; tex.anisotropy = 8;
  line(body, tg, toon('#ffffff', { map: tex })).receiveShadow = false; // keeps hard shadow edges off the suit and neck

  const back = put(body, new T.CircleGeometry(.325, 40, -.12, Math.PI + .24), toon(K.shirt2), 0, 1.1, 0); back.rotation.x = -Math.PI / 2;
  const ring = line(body, new T.TorusGeometry(.31, .05, 10, 40, Math.PI * 1.1), shirt, 0, 1.13, 0, .014); ring.rotation.set(-Math.PI / 2, 0, -.05 * Math.PI); ring.scale.z = 1.7;

  // Head, sculpted from a sphere. Faces +z.
  const neck = line(body, new T.LatheGeometry(new T.SplineCurve([[.375, 1.085], [.355, 1.128], [.338, 1.165], [.325, 1.22], [.315, 1.32], [.31, 1.5], [.29, 1.6]].map(p => new T.Vector2(...p))).getPoints(30), 48), skin, 0, 0, 0); neck.scale.set(.9, 1, .94); { const q = neck.geometry.attributes.position, c = [], top = C('#8f5a42'), low = C(K.skin), t = new T.Color(); for (let i = 0; i < q.count; i++) { t.copy(low).lerp(top, ss(1.2, 1.44, q.getY(i)) * .8); c.push(t.r, t.g, t.b); } neck.geometry.setAttribute('color', new T.Float32BufferAttribute(c, 3)); neck.material = toon('#ffffff', { vertexColors: true }); } // softly darker under the chin, so the jaw stands clear of the neck
  neck.geometry = neck.geometry.clone(); { const q = neck.geometry.attributes.normal; for (let i = 0; i < q.count; i++) q.setXYZ(i, 0, .35, .94); } // one even tone, like the drawing
  neck.receiveShadow = false; // flares out so it runs into the chest without an edge
  // The head is Pramath's own portrait, cut out and laid over a gently rounded shape. It always faces the visitor and turns a little,
  // so the drawing keeps its look from every camera. It is mirrored when he looks the other way.
  const head = new T.Group(); head.position.set(0, 1.42, .04); body.add(head);
  const skull = new T.Group(); skull.position.set(0, .56, .08); head.add(skull); const brows = [];
  {
    const WIDE = 1.64, TALL = WIDE * 1.2, NECK = [5 / 530 * WIDE, -331 / 530 * WIDE], geo = new T.PlaneGeometry(WIDE, TALL, 24, 28), q = geo.attributes.position, n = geo.attributes.normal, bump = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);
    for (let i = 0; i < q.count; i++) { const x = q.getX(i) / WIDE * 2, y = q.getY(i) / TALL * 2; q.setZ(i, .46 * Math.sqrt(Math.max(0, 1 - Math.min(1, x * x * .82 + y * y * .62))) + .1 * bump(x, y, -.2, -.5, .1, .16) + .07 * bump(x, y, .06, -.38, .5, .18)); n.setXYZ(i, 0, .35, .94); }
    if (!makePerson.art) makePerson.ready = new Promise(done => { makePerson.art = new T.TextureLoader().load('head.webp', done, undefined, done); }); const art = makePerson.art; art.encoding = T.sRGBEncoding; art.anisotropy = 4;
    // Lit as one flat sheet, so it warms at sunset and cools at night without shading over the drawing
    const o = new T.Mesh(geo, toon('#ffffff', { map: art, transparent: true, alphaTest: .04 })), at = new T.Vector3(), up = new T.Vector3(), size = new T.Vector3(), qb = new T.Quaternion(), turn = new T.Quaternion(), e = new T.Euler(), M = new T.Matrix4(); o.frustumCulled = false; o.renderOrder = 3; skull.add(o);
    let side = 1, flip = 1, last = 0;
    o.onBeforeRender = (r, sc, camera) => {
      const now = performance.now(), dt = Math.min(.1, (now - last) / 1000) || 0; last = now; body.localToWorld(at.set(0, 1.15, .02)); // where the collar meets the neck
      const yaw = head.rotation.y + body.rotation.y, tip = head.rotation.x + body.rotation.x; if (yaw > .2) side = -1; else if (yaw < .06) side = 1; // drawn looking to his right
      flip += (side - flip) * (1 - Math.exp(-dt * 16)); if (Math.abs(side - flip) < .02 || dt === 0) flip = side;
      const s = flip < 0 ? -1 : 1, w = s * (.62 + .38 * Math.abs(flip)); // squashes for a moment as he turns
      e.set(clamp(tip * .62 + .04, -.3, .42), clamp((yaw + s * .22) * .8, -.34, .34) , (head.rotation.z + body.rotation.z) * .6, 'YXZ'); turn.setFromEuler(e); qb.setFromRotationMatrix(camera.matrixWorld).multiply(turn);
      // The same point in the portrait sits on that point of the body, so the head turns and nods around his neck. It is brought forward straight towards the eye, which doesn't shift it on screen.
      size.set(w, 1, 1); at.addScaledVector(up.setFromMatrixPosition(camera.matrixWorld).sub(at).normalize(), .34); const seen = up.set(0, 1, 0).transformDirection(body.matrixWorld).dot(size.setFromMatrixColumn(camera.matrixWorld, 1)); size.set(w, 1, 1); /* the more we look down on him, the shorter his neck appears */ at.sub(up.set(NECK[0] * w, NECK[1] * (1 - .62 * (1 - clamp(seen))), 0).applyQuaternion(qb)); M.compose(at, qb, size); o.matrixWorld.copy(M);
    };
    const cast = put(skull, new T.SphereGeometry(.62, 14, 10), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 0, .02, -.05); cast.receiveShadow = false; cast.userData.cast = 1;
  }

  // Arms: two-bone reach towards a target on the bench. Jacket sleeves, then a band of shirt cuff.
  const A = 1.62, B = 1.5, seg = (geo, m) => line(root, geo, m);
  const lay = (o, a, b) => { o.position.copy(a).lerp(b, .5); o.scale.y = a.distanceTo(b); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); };
  // Hands: one continuous skin (hand.js) that real finger bones bend, three to a finger
  const bytes = (s, K) => new K(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), flesh = toon(K.skin, { skinning: true }), ink_ = ink(.0105).clone(), nail = new T.SphereGeometry(1, 12, 8), nailSkin = toon('#f1c4a6');
  ink_.skinning = true; ink_.onBeforeCompile = sh => { sh.vertexShader = 'attribute float inky;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * .0105 * inky;'); }; // thinner line inside the creases ink_.customProgramCacheKey = () => 'ink-hand';
  const handSkin = s => {
    const P = bytes(HANDSKIN.p, Int16Array), N = bytes(HANDSKIN.n, Int8Array), I = bytes(HANDSKIN.i, Uint16Array).slice(), p = new Float32Array(P.length), n = new Float32Array(P.length), g = new T.BufferGeometry();
    for (let i = 0; i < P.length; i++) { const m = i % 3 ? 1 : s; p[i] = P[i] / 30000 * m; n[i] = N[i] / 127 * m; } if (s < 0) for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; }
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setAttribute('skinIndex', new T.BufferAttribute(Uint16Array.from(bytes(HANDSKIN.s, Uint8Array)), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(Float32Array.from(bytes(HANDSKIN.w, Uint8Array), w => w / 255), 4)); g.setAttribute('inky', new T.BufferAttribute(Float32Array.from(bytes(HANDSKIN.k, Uint8Array), w => w / 255 * 1.3 - .3), 1)); g.setIndex(new T.BufferAttribute(I, 1)); return g;
  };
  const arms = [-1, 1].map(s => {
    const o = {
      s, upper: seg(new T.CylinderGeometry(.29, .215, 1, 24), jacket), ball: seg(new T.SphereGeometry(.3, 24, 18), jacket), elbow: seg(new T.SphereGeometry(.215, 20, 16), jacket),
      sleeve: seg(new T.CylinderGeometry(.215, .16, 1, 24), jacket), cuff: seg(new T.TorusGeometry(.115, .04, 10, 28), shirt), fore: seg(new T.CylinderGeometry(.084, .09, 1, 18), skin),
      hand: new T.Group(), fingers: [], target: new T.Vector3(s, .5, 0), now: new T.Vector3(s, .5, 0), curl: .6
    };
    root.add(o.hand);
    const rig = new T.Group(), root_ = new T.Bone(), bones = [root_], side = v => new T.Vector3(v[0] * s, v[1], v[2]); rig.add(root_);
    HANDSKIN.F.forEach((f, i) => { // the bones, first in the position the skin was shaped around
      const [k1, k2, k3] = [new T.Bone(), new T.Bone(), new T.Bone()]; k1.position.copy(side(f.b)); k1.rotation.set(f.e[0], f.e[1] * s, f.e[2] * s); k2.position.z = f.L[0]; k3.position.z = f.L[1]; root_.add(k1); k1.add(k2); k2.add(k3); bones.push(k1, k2, k3);
      const n = put(k3, nail, nailSkin, 0, f.r[3] * .80, f.L[2] - f.r[3] * .15); n.scale.set(f.r[3] * .66, f.r[3] * .30, f.r[3] * .92); n.castShadow = false; o.fingers.push([k1, k2, i === 4, f.L[2], k3]);
    });
    rig.updateMatrixWorld(true); const skeleton = new T.Skeleton(bones, bones.map(b => b.matrixWorld.clone().invert())), geo = handSkin(s);
    for (const m of [flesh, ink_]) { const q = new T.SkinnedMesh(geo, m); q.bind(skeleton, new T.Matrix4()); q.frustumCulled = false; q.castShadow = m === flesh; q.receiveShadow = false; o.hand.add(q); }
    o.hand.add(rig);
    return o;
  });
  const driver = new T.Group(); arms[1].hand.add(driver); driver.position.set(-.04, -.1, .42); driver.rotation.x = .5;
  put(driver, new T.CylinderGeometry(.055, .07, .42, 8), mat('#10241f', .5), 0, .2, 0); put(driver, new T.CylinderGeometry(.018, .018, .5, 10), mat('#b9c4c6', .35, .5), 0, -.25, 0);

  // Join the parts of each limb that move together
  for (const o of arms) for (const q of [o.upper, o.ball, o.elbow, o.sleeve, o.cuff, o.fore]) q.receiveShadow = false;
   fuse(body, [head]); 

  const sh = new T.Vector3(), d = new T.Vector3(), el = new T.Vector3(), hd = new T.Vector3(), t1 = new T.Vector3(), t2 = new T.Vector3(), basis = new T.Matrix4();
  function reach(o) {
    body.updateMatrixWorld(true);
    sh.set(o.s * 1.04, .52, .02).applyMatrix4(body.matrix);
    hd.copy(o.at || o.now); d.copy(hd).sub(sh); let L = d.length(); const max = A + B - .04;
    if (L > max) { d.multiplyScalar(max / L); hd.copy(sh).add(d); L = max; }
    d.normalize(); const a = (A * A - B * B + L * L) / (2 * L), h = Math.sqrt(Math.max(0, A * A - a * a));
    t1.set(o.s * (o.wave ? .35 : .9), o.wave ? -1 : -.35, -.35); t1.addScaledVector(d, -t1.dot(d)).normalize();
    el.copy(sh).addScaledVector(d, a).addScaledVector(t1, h);
    lay(o.upper, el, sh); o.ball.position.copy(sh); o.elbow.position.copy(el);
    t2.copy(el).lerp(hd, .88); lay(o.sleeve, t2, el); o.cuff.position.copy(t2);
    d.copy(hd).sub(el).normalize(); o.cuff.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), d);
    lay(o.fore, hd, el);
    const up = o.wave ? new T.Vector3(0, 0, -1) : new T.Vector3(0, 1, 0), fw = d.clone(); if (!o.wave) fw.y *= .45; fw.normalize();
    const xx = up.clone().cross(fw).normalize(); basis.makeBasis(xx, fw.clone().cross(xx), fw);
    o.hand.position.copy(hd); o.hand.quaternion.setFromRotationMatrix(basis);
    // At rest the fingers don't line up: each bends a little more than the one before it, and they fan out as the hand opens
    const c = o.curl; o.fingers.forEach(([k, k2, th, , k3], i) => { if (th) { k.rotation.set(.12 + c * .26, -o.s * (.84 - c * .16), 0); k2.rotation.x = .08 + c * .32; k3.rotation.x = .06 + c * .4; } else { k.rotation.set(c * [.78, .92, 1.04, 1.12][i], o.s * [-.10, -.01, .08, .19][i] * (1.15 - c * .7), 0); k2.rotation.x = .07 + c * [.95, 1.05, 1.1, 1.05][i]; k3.rotation.x = .05 + c * .6; } });
  }
  // Holding things: the point between thumb and finger (or the tip of a pointing finger) lands exactly on the target
  const [g1, g2, g3, gy, gx, t_2, t_3, gz] = HANDSKIN.pinch, tip = new T.Vector3(), GRIP = [[g1, -.03, 0, g2, g3], [.86, .02, 0, .92, .5], [1.0, .07, 0, 1.0, .58], [1.12, .13, 0, 1.0, .6], [gx, gy, gz, t_2, t_3]], POINT = [[.12, -.03, 0, .12, .08], [1.22, .01, 0, 1.5, .85], [1.3, .04, 0, 1.5, .85], [1.34, .08, 0, 1.45, .8], [.62, -.18, 0, .55, .6]];
  function hold(o, k, point) {
    o.at = o.at || new T.Vector3(); o.at.copy(o.now);
    for (let n = 0; n < (k > .01 ? 3 : 1); n++) { reach(o); if (k > .01) { const G = HANDSKIN.grip, P = HANDSKIN.tip; tip.set(o.s * mix(G[0], P[0], point), mix(G[1], P[1], point), mix(G[2], P[2], point)).applyQuaternion(o.hand.quaternion); o.at.copy(o.now).addScaledVector(tip, -k); } }
    reach(o); if (k > 0) o.fingers.forEach(([a, b, , , c], i) => { const m = j => mix(GRIP[i][j], POINT[i][j], point); a.rotation.set(mix(a.rotation.x, m(0), k), mix(a.rotation.y, o.s * m(1), k), o.s * m(2) * k); b.rotation.x = mix(b.rotation.x, m(3), k); c.rotation.x = mix(c.rotation.x, m(4), k); });
  }
  return { root, body, head, neck, brows, arms, driver, reach, hold };
}
