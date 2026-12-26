// Canvas-drawn labels, and the props that lie on the bench.
function picture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; t.userData = { g, w, h, draw }; return t;
}
const flat = (p, w, d, tex, x, y, z, lit = true) => {
  const M = lit ? T.MeshLambertMaterial : T.MeshBasicMaterial, m = new T.Mesh(new T.PlaneGeometry(w, d), new M({ map: tex, transparent: true }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = lit; p.add(m); return m;
};

function makeProps(has) {
  const root = new T.Group(), steel = mat('#b9c4c6', .32, .55), ink = mat('#10241f', .6), white = mat('#edf1ec', .5);
  // Keyboard
  const kb = new T.Group(); kb.position.set(-.15, 0, 2.35); kb.rotation.y = -.05; if (has.keys) root.add(kb); put(kb, slab(2.3, .1, .82, .08), ink);
  const keys = new T.InstancedMesh(slab(.125, .07, .125, .025, .012), white, 60), m4 = new T.Matrix4(); keys.castShadow = true;
  let n = 0; for (let r = 0; r < 4; r++) for (let i = 0; i < 15; i++) { if (r === 3 && i > 4 && i < 9) { m4.makeTranslation(-1.015 + 6.5 * .145, .09, .255); m4.scale(new T.Vector3(i === 5 ? 4.4 : .01, 1, i === 5 ? 1 : .01)); } else m4.makeTranslation(-1.015 + i * .145, .09, -.24 + r * .165); keys.setMatrixAt(n++, m4); }
  kb.add(keys);
  // Mug
  const mug = new T.Group(); mug.position.set(3.35, 0, -1.15); if (has.mug) root.add(mug);
  put(mug, new T.LatheGeometry([[0, 0], [.25, 0], [.29, .04], [.3, .55], [.27, .56], [.26, .1], [0, .08]].map(p => new T.Vector2(...p)), 40), white);
  put(mug, new T.CircleGeometry(.265, 32), mat('#3a2015', .2), 0, .46, 0).rotation.x = -Math.PI / 2; put(mug, new T.TorusGeometry(.16, .04, 10, 24), white, .36, .3, 0);
  // Tools laid in a row, and a steel ruler
  const rack = new T.Group(); rack.position.set(-2.35, 0, 2.05); if (has.rack) root.add(rack);
  for (let i = 0; i < 4; i++) { const h = put(rack, new T.CylinderGeometry(.075, .06, .5, 8), i % 2 ? white : ink, i * .24, .075, .3); h.rotation.x = Math.PI / 2; const s = put(rack, new T.CylinderGeometry(.02, .02, .42 + i * .09, 8), steel, i * .24, .075, -.15 - i * .045); s.rotation.x = Math.PI / 2; }
  return { root };
}
