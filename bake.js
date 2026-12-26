// Speed: joins the many small parts that never move into a few larger meshes, so each frame has far less to draw.
const bakeKey = o => { const m = o.material; return [m.type, m.side, m.flatShading, m.shininess ? Math.round(m.shininess / 20) : 0, m.specular ? m.specular.getHexString() : '', m.gradientMap ? 1 : 0, m.customProgramCacheKey && m.userData.ink ? m.userData.ink : '', o.castShadow, o.receiveShadow, o.renderOrder].join(); };
const bakeable = o => o.isMesh && !o.isInstancedMesh && !Array.isArray(o.material) && !o.material.map && !o.material.transparent && !o.material.vertexColors && !(o.material.emissive && o.material.emissive.getHex());
function join(root, meshes) {
  root.updateMatrixWorld(true); const back = root.matrixWorld.clone().invert(), sets = new Map();
  for (const o of meshes) { const k = bakeKey(o); sets.has(k) ? sets.get(k).push(o) : sets.set(k, [o]); }
  for (const list of sets.values()) {
    if (list.length < 2) continue; let nv = 0, ni = 0; for (const o of list) { const g = o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), K = new Float32Array(nv * 3), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), v = new T.Vector3(), M = new T.Matrix4(), R = new T.Matrix3(); let a = 0, b = 0;
    for (const o of list) {
      const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, c = o.material.color; M.multiplyMatrices(back, o.matrixWorld); R.getNormalMatrix(M); const flip = M.determinant() < 0;
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M).toArray(P, (a + i) * 3); if (n) v.fromBufferAttribute(n, i).applyMatrix3(R).normalize().toArray(N, (a + i) * 3); c.toArray(K, (a + i) * 3); }
      const q = g.index ? g.index.count : p.count; for (let i = 0; i < q; i++) { const j = flip ? i - i % 3 + 2 - i % 3 : i; I[b + i] = a + (g.index ? g.index.getX(j) : j); } a += p.count; b += q;
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); const first = list[0]; let m = first.material;
    if (!m.userData.ink) { g.setAttribute('color', new T.BufferAttribute(K, 3)); m = m.clone(); m.color.set(0xffffff); m.vertexColors = true; } g.setIndex(new T.BufferAttribute(I, 1));
    const o = new T.Mesh(g, m); o.castShadow = first.castShadow; o.receiveShadow = first.receiveShadow; o.renderOrder = first.renderOrder; root.add(o);
    for (const q of list) { if (q.children.length) { const h = new T.Group(); h.position.copy(q.position); h.quaternion.copy(q.quaternion); h.scale.copy(q.scale); q.parent.add(h); [...q.children].forEach(c => h.add(c)); } q.parent.remove(q); }
  }
}
// Join everything under a group, except the parts listed as live
function fuse(root, live = [], deep = true) { const out = []; (function walk(o) { for (const c of o.children) { if (live.includes(c)) continue; if (bakeable(c)) out.push(c); if (deep || (c.isMesh && !live.includes(c))) walk(c); } })(root); join(root, out); }
// Join what stays still in a station, found by playing its whole animation once
function bakeStation(st, live) {
  const all = [], seen = new Map(); (function walk(o) { for (const c of o.children) { if (live.includes(c)) continue; if (bakeable(c)) all.push(c); walk(c); } })(st.root);
  const note = o => ({ m: Float64Array.from(o.matrixWorld.elements), c: o.material.color.getHex() }), same = (o, k) => { if (o.material.color.getHex() !== k.c) return false; const e = o.matrixWorld.elements; for (let i = 0; i < 16; i++) if (Math.abs(e[i] - k.m[i]) > 1e-4) return false; return true; };
  const shown = o => { for (let q = o; q !== st.root; q = q.parent) if (!q.visible) return false; return true; };
  let left = all; // anything that moves, hides or changes colour drops out as soon as it is noticed
  for (let n = 0; n <= 80; n++) { const t = n * .05; st.pose(t, 1 + n * .37, false); st.root.updateMatrixWorld(true); left = left.filter(o => { if (!shown(o)) return false; const k = seen.get(o); if (!k) { seen.set(o, note(o)); return true; } return same(o, k); }); }
  st.pose(0, 1, true); join(st.root, left);
}
