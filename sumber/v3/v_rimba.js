// =====================================================================
//  🌴 ISI RIMBA: daun, batang raksasa, dahan, dan hewan khas Sumatra
//  dipakai oleh Hutan Terbuka (w_belantara.js)
// =====================================================================
const RT = { langit: 0xcfe9c0, daun: [0x3f9a45, 0x53ad4c, 0x2f8644, 0x6cbb4a, 0x86c454], sungai: 0x3fa3a8 };
const RW = [0xe0503e, 0x3b7dd8, 0xe8a51c, 0x2f9a5c];

// daun panjang melengkung: pakis, pisang, pucuk palem
function daunGeo(n, L, w, naik, turun, seed = 3, gerigi = 0.25) {
  const R = seedR(seed), P = [], N = [], C = [], I = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + R() * 0.5, l = L * (0.8 + R() * 0.4), up = naik * (0.75 + R() * 0.5), S = 7, o = P.length / 3, sa = Math.sin(a), ca = Math.cos(a), cr = 0.85 + R() * 0.3;
    for (let s = 0; s <= S; s++) { const k = s / S, d = l * k * (1 - 0.18 * k), y = up * Math.sin(k * 2.1) - turun * k * k, q = Math.sin(Math.min(1, k * 1.05 + 0.1) * Math.PI * 0.95) * w * (s % 2 ? 1 - gerigi : 1) + 0.01;
      [[-q, -w * 0.25], [0, 0], [q, -w * 0.25]].forEach(([e, dy], j) => { P.push(ca * d - sa * e, y + dy, sa * d + ca * e); N.push(ca * 0.35, 1, sa * 0.35); const c = (j === 1 ? 1.18 : 0.86) * cr * (0.62 + 0.4 * k); C.push(c, c, c * 0.95); });
      if (s < S) { const b = o + s * 3; I.push(b, b + 1, b + 3, b + 1, b + 4, b + 3, b + 1, b + 2, b + 4, b + 2, b + 5, b + 4); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
const PMAT2 = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
PMAT2.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal );'); };
function batangGeo() {                                                      // batang raksasa berakar banir
  return hgeo('btgR', () => pGrid(22, 14, (u, v) => { const a = u * Math.PI * 2, y = (1 - v) * 30 - 1, h = Math.max(0, 1 - (y + 1) / 5.5), b = Math.pow(Math.abs(Math.cos(a * 2.5)), 3), r = 0.95 - y * 0.008 + h * h * (0.5 + b * 2.1), k = 0.82 + 0.16 * Math.sin(a * 11) + (y < 3 ? 0.06 : 0), l = Math.max(0, Math.sin(a * 2 + y)) * 0.25; return [Math.sin(a) * r, y, Math.cos(a) * r, k - l * 0.5, k + l * 0.2, k - l * 0.5]; }));
}
function tabungGeo(pts, r0, r1, U = 9) {                                    // dahan / akar mengikuti titik
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), V = pts.length * 7, F = c.computeFrenetFrames(V, false), S = c.getSpacedPoints(V), P = [], C = [], I = [];
  for (let j = 0; j <= V; j++) { const r = r0 + (r1 - r0) * j / V; for (let i = 0; i < U; i++) { const a = i / U * Math.PI * 2, n = F.normals[j], b = F.binormals[j], w = r * (1 + 0.08 * Math.sin(a * 3 + j)), x = n.x * Math.cos(a) + b.x * Math.sin(a), y = n.y * Math.cos(a) + b.y * Math.sin(a), z = n.z * Math.cos(a) + b.z * Math.sin(a); P.push(S[j].x + x * w, S[j].y + y * w, S[j].z + z * w); if (y > 0.45) C.push(0.36, 0.62, 0.26); else { const k = 0.85 + 0.2 * Math.sin(j * 1.7 + i * 2.3); C.push(0.5 * k, 0.33 * k, 0.2 * k); } } }
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * U + i, b = j * U + (i + 1) % U; I.push(a, b, a + U, b, b + U, a + U); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function modelMonyet(C = 0x8a6a4a, M = 0xe6c9a0) {                            // monyet ekor panjang, depan = +z
  const g = new THREE.Group(), m = new THREE.Mesh(bakeGeo('monyet' + C, (t) => {
    pmesh(t, pRound(0.42, 0.5, 0.34, 0.8, 14, 8), C, 0, 0.5, 0); pmesh(t, pRound(0.28, 0.34, 0.1, 0.8, 12, 8), M, 0, 0.48, 0.15);
    pmesh(t, pSph(0.25, true), C, 0, 0.93, 0.03); pmesh(t, pRound(0.34, 0.27, 0.14, 0.8, 12, 8), M, 0, 0.93, 0.19); pmesh(t, pRound(0.2, 0.14, 0.14, 0.8, 10, 8), M, 0, 0.85, 0.27);
    [-1, 1].forEach((s) => { pmesh(t, pSph(0.09, true, 10, 8), C, s * 0.25, 0.95, 0); pmesh(t, pSph(0.055, true, 8, 6), M, s * 0.26, 0.95, 0.04); pmesh(t, pSph(0.05, true, 8, 6), 0xffffff, s * 0.08, 0.98, 0.235); pmesh(t, pSph(0.032, true, 8, 6), 0x1c1613, s * 0.08, 0.98, 0.272);
      pmesh(t, pRound(0.13, 0.4, 0.15, 0.7, 10, 8), C, s * 0.13, 0.2, 0.02); pmesh(t, pRound(0.14, 0.08, 0.24, 0.7, 10, 6), M, s * 0.13, 0.04, 0.07); });
    pmesh(t, pRound(0.03, 0.02, 0.02, 0.8, 8, 6), 0x4a2d20, 0, 0.865, 0.345); pmesh(t, new THREE.TorusGeometry(0.06, 0.008, 5, 10, Math.PI), 0x7a3b30, 0, 0.835, 0.335, 1, 1, 1, 0, Math.PI);
    pmesh(t, new THREE.TorusGeometry(0.34, 0.035, 7, 18, Math.PI * 1.25), C, 0, 0.66, -0.42, 1, 1, 1, 0, 0, Math.PI / 2);
  }, true), PMAT); m.castShadow = true; g.add(m);
  g.lengan = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 0.21, 0.68, 0.02); const l = new THREE.Mesh(bakeGeo('mlgn' + C, (t) => { pmesh(t, pRound(0.11, 0.46, 0.12, 0.7, 10, 8), C, 0, -0.2, 0); pmesh(t, pSph(0.075, true, 8, 6), M, 0, -0.43, 0); }, true), PMAT); a.add(l); g.add(a); return a; });
  return g;
}
function modelBuaya() {                                                     // buaya sungai, depan = +z
  const C = 0x5f7d45, B = 0xb9bf7e, g = new THREE.Group(), m = new THREE.Mesh(bakeGeo('buaya', (t) => {
    pmesh(t, pRound(1.1, 0.5, 2.6, 0.7, 16, 8), C, 0, 0, -0.6); pmesh(t, pRound(0.7, 0.34, 2.2, 0.7, 14, 8), C, 0, -0.02, -2.6); pmesh(t, pRound(0.8, 0.2, 1.7, 0.6, 14, 8), B, 0, -0.1, 1.5);
    for (let i = 0; i < 9; i++) [-0.24, 0.24].forEach((x) => pmesh(t, new THREE.ConeGeometry(0.1, 0.22, 5), 0x4b6637, x * (i > 5 ? 0.6 : 1), 0.28 - (i > 5 ? 0.08 : 0), 0.4 - i * 0.42));
    for (let i = 0; i < 6; i++) [-0.3, 0.3].forEach((x) => pmesh(t, new THREE.ConeGeometry(0.045, 0.14, 5), 0xffffff, x, 0.05, 1 + i * 0.23));
  }, true), PMAT); g.add(m);
  const r = g.rahang = new THREE.Group(); r.position.set(0, 0.08, 0.7); const u = new THREE.Mesh(bakeGeo('rahang', (t) => { pmesh(t, pRound(0.84, 0.26, 1.75, 0.6, 14, 8), C, 0, 0.1, 0.8); [-1, 1].forEach((s) => { pmesh(t, pSph(0.16, true, 10, 8), C, s * 0.25, 0.28, 0.05); pmesh(t, pSph(0.1, true, 8, 6), 0xffe14d, s * 0.28, 0.33, 0.14); pmesh(t, pSph(0.05, true, 8, 6), 0x1c1613, s * 0.29, 0.34, 0.22); pmesh(t, pSph(0.06, true, 8, 6), C, s * 0.14, 0.24, 1.55); }); for (let i = 0; i < 6; i++) [-0.32, 0.32].forEach((x) => pmesh(t, new THREE.ConeGeometry(0.045, 0.14, 5), 0xffffff, x, -0.06, 0.35 + i * 0.22, 1, 1, 1, Math.PI)); }, true), PMAT); r.add(u); g.add(r); return g;
}
function modelGajah() {                                                     // gajah Sumatra, depan = +z, punggung y = 3
  const C = 0x8d8f94, g = new THREE.Group(), m = new THREE.Mesh(bakeGeo('gajah', (t) => {
    pmesh(t, pRound(2.1, 2, 3.4, 0.85, 20, 12), C, 0, 2, -0.2); pmesh(t, pRound(1.45, 1.55, 1.4, 0.85, 18, 10), C, 0, 2.75, 1.9); pmesh(t, pRound(1, 0.55, 0.8, 0.8, 14, 8), C, 0, 3.35, 1.75);
    [-1, 1].forEach((s) => { pmesh(t, pRound(0.95, 1.25, 0.16, 0.8, 16, 10), 0x85878c, s * 1, 2.75, 1.55, 1, 1, 1, 0, 0, s * 0.45); pmesh(t, pRound(0.7, 0.95, 0.05, 0.8, 14, 8), 0xc9a3a0, s * 1.02, 2.72, 1.65, 1, 1, 1, 0, 0, s * 0.45); pmesh(t, pSph(0.1, true, 10, 8), 0xffffff, s * 0.52, 2.95, 2.42); pmesh(t, pSph(0.06, true, 8, 6), 0x1c1613, s * 0.55, 2.95, 2.5);
      pmesh(t, new THREE.ConeGeometry(0.1, 0.8, 8), 0xf6efe2, s * 0.35, 2.15, 2.75, 1, 1, 1, 1.9); });
    pmesh(t, pRound(1.5, 0.16, 1.7, 0.5, 16, 8), 0xc2453a, 0, 3.02, -0.35); pmesh(t, pRound(2.16, 1.1, 1.4, 0.8, 16, 8), 0xc2453a, 0, 2.5, -0.35); pmesh(t, pRound(2.2, 0.14, 1.44, 0.8, 16, 8), 0xffd15c, 0, 2.15, -0.35);
    pmesh(t, new THREE.CylinderGeometry(0.05, 0.03, 1.2, 6), C, 0, 1.9, -1.95, 1, 1, 1, 0.2);
  }, true), PMAT); m.castShadow = true; g.add(m);
  g.kaki = [[-0.6, 0.95], [0.6, 0.95], [-0.6, -1.3], [0.6, -1.3]].map(([x, z]) => { const k = new THREE.Group(); k.position.set(x, 1.5, z); const l = new THREE.Mesh(bakeGeo('kgajah', (t) => { pmesh(t, new THREE.CylinderGeometry(0.4, 0.36, 1.5, 14), C, 0, -0.75, 0); [-0.2, 0, 0.2].forEach((q) => pmesh(t, pSph(0.1, true, 8, 6), 0xd9d4c8, q, -1.42, 0.3)); }, true), PMAT); l.castShadow = true; k.add(l); g.add(k); return k; });
  g.belalai = []; let par = g; for (let i = 0; i < 6; i++) { const b = new THREE.Group(); b.position.set(0, i ? -0.36 : 2.6, i ? 0 : 2.55); const r = 0.27 - i * 0.03; const l = new THREE.Mesh(bakeGeo('blli' + i, (t) => pmesh(t, pRound(r * 2, 0.52, r * 2, 0.85, 12, 8), C, 0, -0.16, 0), true), PMAT); b.add(l); par.add(b); par = b; g.belalai.push(b); }
  return g;
}
function modelKuda(C = 0x8a5a34, R = 0x2e1d14) {                            // kuda berpelana, depan = +z, punggung y = 1.62
  const g = new THREE.Group(), k = [C, R].join(), m = new THREE.Mesh(bakeGeo('kuda' + k, (t) => {
    pmesh(t, pRound(0.78, 0.86, 1.95, 0.8, 18, 12), C, 0, 1.25, 0); pmesh(t, pRound(0.8, 0.84, 0.8, 0.85, 16, 10), C, 0, 1.28, -0.66); pmesh(t, pRound(0.42, 1.15, 0.56, 0.8, 14, 10), C, 0, 1.83, 1.02, 1, 1, 1, 0.55); pmesh(t, pRound(0.34, 0.4, 0.84, 0.75, 14, 10), C, 0, 2.3, 1.52, 1, 1, 1, 0.5); pmesh(t, pRound(0.28, 0.26, 0.24, 0.75, 12, 8), R, 0, 2.1, 1.9, 1, 1, 1, 0.5);
    [-1, 1].forEach((s) => { pmesh(t, new THREE.ConeGeometry(0.08, 0.26, 8), C, s * 0.11, 2.62, 1.26); pmesh(t, pSph(0.05, true, 10, 8), 0x15100d, s * 0.165, 2.36, 1.55); });
    for (let i = 0; i < 8; i++) pmesh(t, pRound(0.13, 0.34, 0.24, 0.7, 10, 8), R, 0, 2.58 - i * 0.13, 1.16 - i * 0.085, 1, 1, 1, 0.5); pmesh(t, pRound(0.15, 0.22, 0.34, 0.7, 10, 8), R, 0, 2.56, 1.42, 1, 1, 1, 0.6);
    pmesh(t, pRound(0.88, 0.1, 0.86, 0.6, 16, 8), 0xc2453a, 0, 1.64, -0.02); pmesh(t, pRound(0.84, 0.66, 0.74, 0.8, 16, 8), 0xc2453a, 0, 1.38, -0.02, 1.02, 1, 1); pmesh(t, pRound(0.5, 0.16, 0.66, 0.7, 14, 8), 0x5a3420, 0, 1.72, -0.02); pmesh(t, pRound(0.44, 0.24, 0.12, 0.7, 12, 8), 0x5a3420, 0, 1.82, -0.34);
  }, true), PMAT); m.castShadow = true; g.add(m);
  g.kaki = [[-0.22, 0.72], [0.22, 0.72], [-0.24, -0.78], [0.24, -0.78]].map(([x, z]) => { const q = new THREE.Group(); q.position.set(x, 1.05, z); const l = new THREE.Mesh(bakeGeo('kkuda' + k, (t) => { pmesh(t, pRound(0.24, 0.6, 0.28, 0.8, 12, 8), C, 0, -0.2, 0); pmesh(t, new THREE.CylinderGeometry(0.075, 0.065, 0.6, 10), C, 0, -0.66, 0); pmesh(t, new THREE.CylinderGeometry(0.09, 0.11, 0.14, 12), R, 0, -0.98, 0.02); }, true), PMAT); l.castShadow = true; q.add(l); g.add(q); return q; });
  const e = g.ekor = new THREE.Group(); e.position.set(0, 1.55, -1.04); e.add(new THREE.Mesh(bakeGeo('ekuda' + k, (t) => pmesh(t, pRound(0.17, 0.95, 0.2, 0.8, 10, 8), R, 0, -0.42, -0.06), true), PMAT)); g.add(e); return g;
}
function kakiHewan(g, kunci, C, R, L, r, titik) { g.kaki = titik.map(([x, z]) => { const q = new THREE.Group(); q.position.set(x, L, z); const l = new THREE.Mesh(bakeGeo('k' + kunci, (t) => { pmesh(t, pRound(r * 2.3, L * 0.52, r * 2.6, 0.8, 12, 8), C, 0, -L * 0.2, 0); pmesh(t, new THREE.CylinderGeometry(r * 0.72, r * 0.62, L * 0.55, 10), C, 0, -L * 0.62, 0); pmesh(t, pRound(r * 2, 0.13, r * 2.5, 0.7, 12, 6), R, 0, -L + 0.07, 0.02); }, true), PMAT); l.castShadow = true; q.add(l); g.add(q); return q; }); }
function ekorHewan(g, kunci, C, y, z, p) { const e = g.ekor = new THREE.Group(); e.position.set(0, y, z); e.add(new THREE.Mesh(bakeGeo('e' + kunci, (t) => pmesh(t, pRound(0.13, p, 0.15, 0.8, 10, 8), C, 0, -p * 0.45, -0.04), true), PMAT)); g.add(e); }
function modelUnta(C = 0xc99a5e) {
  const g = new THREE.Group(), D = 0x8f6636, m = new THREE.Mesh(bakeGeo('unta' + C, (t) => {
    pmesh(t, pRound(0.9, 1, 2.2, 0.82, 18, 12), C, 0, 1.85, 0); pmesh(t, pRound(0.66, 0.9, 1, 0.9, 16, 10), C, 0, 2.38, -0.1); pmesh(t, pRound(0.38, 0.5, 1, 0.8, 14, 10), C, 0, 1.85, 1.3, 1, 1, 1, -0.35); pmesh(t, pRound(0.34, 1.15, 0.42, 0.85, 14, 10), C, 0, 2.5, 1.78, 1, 1, 1, 0.12); pmesh(t, pRound(0.36, 0.36, 0.8, 0.8, 14, 10), C, 0, 3.08, 2.06, 1, 1, 1, 0.12); pmesh(t, pRound(0.28, 0.26, 0.26, 0.8, 12, 8), 0xe0bd8b, 0, 3, 2.42);
    [-1, 1].forEach((s) => { pmesh(t, pSph(0.085, true, 10, 8), C, s * 0.19, 3.26, 1.8); pmesh(t, pSph(0.05, true, 10, 8), 0x15100d, s * 0.175, 3.14, 2.16); }); pmesh(t, pRound(0.22, 0.6, 0.16, 0.8, 10, 8), D, 0, 2.15, 1.98, 1, 1, 1, 0.1); pmesh(t, pSph(0.16, true, 12, 8), D, 0, 3.26, 1.92);
    pmesh(t, pRound(0.98, 0.62, 1.1, 0.75, 18, 10), 0x2f6b8f, 0, 2.3, -0.1); pmesh(t, pRound(1, 0.1, 1.14, 0.75, 18, 8), 0xffd15c, 0, 2.06, -0.1); pmesh(t, pRound(0.56, 0.2, 0.72, 0.7, 14, 8), 0x6b3f24, 0, 2.86, -0.1); pmesh(t, pRound(0.48, 0.26, 0.12, 0.7, 12, 8), 0x6b3f24, 0, 2.98, -0.46);
  }, true), PMAT); m.castShadow = true; g.add(m); kakiHewan(g, 'unta' + C, C, D, 1.5, 0.12, [[-0.26, 0.78], [0.26, 0.78], [-0.27, -0.82], [0.27, -0.82]]); ekorHewan(g, 'unta' + C, D, 2.05, -1.1, 0.8); g.duduk = 2.06; return g;
}
function modelKeledai(C = 0x8b8580) {
  const g = new THREE.Group(), R = 0x3a3531, m = new THREE.Mesh(bakeGeo('keledai' + C, (t) => {
    pmesh(t, pRound(0.7, 0.76, 1.6, 0.82, 18, 12), C, 0, 1.02, 0); pmesh(t, pRound(0.5, 0.3, 1.3, 0.8, 14, 8), 0xe8e2d8, 0, 0.72, 0); pmesh(t, pRound(0.38, 0.86, 0.48, 0.8, 14, 10), C, 0, 1.45, 0.84, 1, 1, 1, 0.5); pmesh(t, pRound(0.36, 0.38, 0.74, 0.78, 14, 10), C, 0, 1.82, 1.22, 1, 1, 1, 0.45); pmesh(t, pRound(0.31, 0.3, 0.28, 0.8, 12, 8), 0xe8e2d8, 0, 1.66, 1.54, 1, 1, 1, 0.45);
    [-1, 1].forEach((s) => { pmesh(t, pRound(0.13, 0.62, 0.09, 0.8, 10, 8), C, s * 0.15, 2.28, 0.98, 1, 1, 1, -0.12, -s * 0.22); pmesh(t, pRound(0.07, 0.46, 0.05, 0.8, 8, 6), 0xd8b3a6, s * 0.155, 2.28, 1.025, 1, 1, 1, -0.12, -s * 0.22); pmesh(t, pSph(0.05, true, 10, 8), 0x15100d, s * 0.17, 1.88, 1.26); });
    for (let i = 0; i < 6; i++) pmesh(t, pRound(0.1, 0.24, 0.2, 0.7, 8, 6), R, 0, 2 - i * 0.12, 0.92 - i * 0.07, 1, 1, 1, 0.5); pmesh(t, pRound(0.78, 0.56, 0.68, 0.8, 16, 8), 0x3f8f5f, 0, 1.14, -0.04); pmesh(t, pRound(0.46, 0.14, 0.58, 0.7, 14, 8), 0x6b3f24, 0, 1.42, -0.04);
  }, true), PMAT); m.castShadow = true; g.add(m); kakiHewan(g, 'keledai' + C, C, R, 0.84, 0.095, [[-0.2, 0.58], [0.2, 0.58], [-0.21, -0.6], [0.21, -0.6]]); ekorHewan(g, 'keledai' + C, R, 1.25, -0.82, 0.7); g.duduk = 0.58; return g;
}
function modelAlpaka(C = 0xf3ead8) {
  const g = new THREE.Group(), K = 0xd9c6a8, m = new THREE.Mesh(bakeGeo('alpaka' + C, (t) => {
    pmesh(t, pRound(0.98, 0.95, 1.5, 0.9, 18, 12), C, 0, 1.22, 0); for (let i = 0; i < 14; i++) { const a = i * 2.4, z = -0.62 + (i % 7) * 0.2; pmesh(t, pSph(0.27, true, 12, 8), C, Math.sin(a) * 0.38, 1.2 + Math.cos(a) * 0.3, z); }
    pmesh(t, pRound(0.5, 1.2, 0.5, 0.88, 16, 10), C, 0, 1.95, 0.72, 1, 1, 1, 0.12); [0, 1, 2, 3].forEach((i) => pmesh(t, pSph(0.27, true, 12, 8), C, 0, 1.55 + i * 0.3, 0.68 + i * 0.04)); pmesh(t, pRound(0.42, 0.42, 0.5, 0.85, 14, 10), C, 0, 2.58, 0.86); pmesh(t, pRound(0.26, 0.26, 0.34, 0.8, 12, 8), K, 0, 2.5, 1.14); pmesh(t, pRound(0.08, 0.05, 0.05, 0.8, 8, 6), 0x4a342a, 0, 2.56, 1.31);
    [-1, 1].forEach((s) => { pmesh(t, pRound(0.11, 0.32, 0.08, 0.8, 10, 8), K, s * 0.15, 2.9, 0.82, 1, 1, 1, 0, -s * 0.18); pmesh(t, pSph(0.055, true, 10, 8), 0x15100d, s * 0.165, 2.64, 1.07); pmesh(t, pSph(0.15, true, 10, 8), C, s * 0.1, 2.8, 0.96); }); pmesh(t, pSph(0.19, true, 12, 8), C, 0, 2.84, 0.98);
    pmesh(t, pRound(1.04, 0.52, 0.72, 0.8, 18, 8), 0xe0623e, 0, 1.42, -0.1); pmesh(t, pRound(1.06, 0.09, 0.76, 0.8, 18, 6), 0xffd15c, 0, 1.24, -0.1); pmesh(t, pRound(0.5, 0.14, 0.6, 0.7, 14, 8), 0x6b3f24, 0, 1.72, -0.1);
  }, true), PMAT); m.castShadow = true; g.add(m); kakiHewan(g, 'alpaka' + C, C, 0x5a463a, 0.86, 0.11, [[-0.25, 0.5], [0.25, 0.5], [-0.25, -0.5], [0.25, -0.5]]); ekorHewan(g, 'alpaka' + C, C, 1.45, -0.72, 0.34); g.duduk = 0.9; return g;
}
// hewan tunggangan: nama, tanda, laju biasa, laju kencang, warna
const TUNGGANG = [
  { n: 'kuda', i: '🐎', v: 11, c: 15.5, lompat: 12, b: (k) => modelKuda(...[[0x8a5a34, 0x2e1d14], [0xe9e4da, 0xb9b0a2], [0x3a2c26, 0x15100d], [0xb9793f, 0xf0e0c0], [0x6f4630, 0x1d1410]][k % 5]) },
  { n: 'unta', i: '🐪', v: 10, c: 13.5, lompat: 10, b: (k) => modelUnta([0xc99a5e, 0xdcb98a, 0xa87845][k % 3]) },
  { n: 'keledai', i: '🫏', v: 9, c: 12, lompat: 11, b: (k) => modelKeledai([0x8b8580, 0x6f6259, 0xa8a29a][k % 3]) },
  { n: 'alpaka', i: '🦙', v: 9.5, c: 12.5, lompat: 14.5, b: (k) => modelAlpaka([0xf3ead8, 0xb98a5e, 0x6b5142][k % 3]) },
];
function gerakKuda(g, v, t, ph = 0) {                                       // v: 0 diam, 1 jalan, 2 lari kencang
  const a = v > 1.4 ? 0.95 : v > 0.1 ? 0.5 : 0, w = v > 1.4 ? 13 : 7; g.kaki.forEach((k, i) => { const f = v > 1.4 ? (i < 2 ? i * 0.5 : Math.PI + (i - 2) * 0.5) : (i === 0 || i === 3 ? 0 : Math.PI); k.rotation.x += ((a ? Math.sin(t * w + f + ph) * a : 0) - k.rotation.x) * 0.5; }); g.ekor.rotation.x = v > 1.4 ? 0.9 : 0.12; g.ekor.rotation.z = Math.sin(t * 2.3 + ph) * 0.22; return v > 1.4 ? Math.abs(Math.sin(t * w / 2 + ph)) * 0.16 : 0;
}
function modelEnggang() { const g = new THREE.Group(); g.add(new THREE.Mesh(bakeGeo('enggang', (t) => { pmesh(t, pRound(0.42, 0.4, 1.1, 0.85, 12, 8), 0x22262b, 0, 0, 0); pmesh(t, pRound(0.34, 0.06, 0.9, 0.7, 10, 6), 0xf6f2e6, 0, 0, -0.85); pmesh(t, pSph(0.2, true, 10, 8), 0xf2c94a, 0, 0.16, 0.6); pmesh(t, new THREE.ConeGeometry(0.1, 0.62, 8), 0xf29a2e, 0, 0.12, 0.98, 1, 1, 1, Math.PI / 2); pmesh(t, pRound(0.1, 0.13, 0.36, 0.7, 8, 6), 0xe0503e, 0, 0.3, 0.8); }, true), PMAT)); g.sayap = [-1, 1].map((s) => { const w = new THREE.Group(); const l = new THREE.Mesh(bakeGeo('sayapE' + s, (t) => { pmesh(t, pRound(1.5, 0.05, 0.62, 0.6, 12, 6), 0x22262b, s * 0.75, 0, 0); pmesh(t, pRound(0.3, 0.055, 0.6, 0.6, 10, 6), 0xf6f2e6, s * 1.35, 0, 0); }, true), PMAT); w.add(l); g.add(w); return w; }); return g; }
function modelRafflesia() {                                                 // patma raksasa khas Bengkulu: jadi bantalan pantul
  const g = new THREE.Group(); g.add(new THREE.Mesh(bakeGeo('patma', (t) => {
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; pmesh(t, pRound(1.25, 0.24, 1.15, 0.85, 16, 8), 0xc8432f, Math.sin(a) * 0.82, 0.34, Math.cos(a) * 0.82, 1, 1, 1, 0, 0, a); for (let k = 0; k < 6; k++) pmesh(t, pSph(0.1, true, 8, 6), 0xf3c9a5, Math.sin(a + (k % 3 - 1) * 0.3) * (0.75 + (k > 2 ? 0.38 : 0)), 0.45, Math.cos(a + (k % 3 - 1) * 0.3) * (0.75 + (k > 2 ? 0.38 : 0)), 1, 0.45, 1); }
    pmesh(t, new THREE.TorusGeometry(0.5, 0.17, 10, 22), 0xb23a2a, 0, 0.5, 0, 1, 1, 1, Math.PI / 2); pmesh(t, new THREE.CylinderGeometry(0.46, 0.4, 0.2, 18), 0x6b1f1a, 0, 0.42, 0); for (let k = 0; k < 7; k++) pmesh(t, new THREE.ConeGeometry(0.05, 0.22, 6), 0xe59a5f, Math.sin(k) * 0.24, 0.58, Math.cos(k * 1.7) * 0.24);
  }, true), PMAT)); g.children[0].castShadow = true; return g;
}
const rmesh = (geo, c, x, y, z) => { const m = new THREE.Mesh(geo, typeof c === 'number' ? mat(c) : c); m.position.set(x, y, z); return hadd(m); };

