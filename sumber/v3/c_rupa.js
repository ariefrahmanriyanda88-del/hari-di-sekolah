// =====================================================================
//  RUPA DUNIA (gaya film Kampung Lubuk Teduh): tanah bertekstur, atap genteng limas,
//  jendela berbingkai, masjid berkubah, pohon rimbun & kelapa, mobil dan motor khas Indonesia.
//  Semua hiasan diam digabung per petak (SB) sehingga jauh lebih sedikit panggilan gambar daripada balok satu per satu.
// =====================================================================
const canvasTex = (S, fn, rep = true) => { const c = document.createElement('canvas'); c.width = c.height = S; fn(c.getContext('2d'), S); const t = new THREE.CanvasTexture(c); if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const gray = (v, a = 1) => `rgba(${v},${v},${v},${a})`;
const seedR = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const TEX = {
  rumput: [7, canvasTex(256, (x, S) => {
    const R = seedR(11); x.fillStyle = gray(236); x.fillRect(0, 0, S, S);
    for (let i = 0; i < 26; i++) { const px = R() * S, py = R() * S, r = 18 + R() * 34, v = R() < 0.5 ? 214 : 252; [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]].forEach(([a, b]) => { const g = x.createRadialGradient(px + a, py + b, 0, px + a, py + b, r); g.addColorStop(0, gray(v, 0.4)); g.addColorStop(1, gray(v, 0)); x.fillStyle = g; x.fillRect(0, 0, S, S); }); }
    for (let i = 0; i < 900; i++) { const px = R() * S, py = R() * S; x.strokeStyle = R() < 0.5 ? gray(196, 0.55) : gray(255, 0.6); x.lineWidth = 1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (R() - 0.5) * 4, py - 3 - R() * 4); x.stroke(); }
  })],
  paving: [2.4, canvasTex(256, (x, S) => {                          // konblok susun bata
    const R = seedR(5), w = S / 4, h = S / 8; x.fillStyle = gray(196); x.fillRect(0, 0, S, S);
    for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const v = 232 + Math.floor(R() * 22); x.fillStyle = i === -1 ? gray(240) : gray(v); x.beginPath(); x.roundRect(i * w + (j % 2) * w / 2 + 1.5, j * h + 1.5, w - 3, h - 3, 4); x.fill(); }
    x.fillStyle = gray(240); for (let j = 1; j < 8; j += 2) { x.beginPath(); x.roundRect(3.5 * w + 1.5, j * h + 1.5, w, h - 3, 4); x.fill(); }
  })],
  ubin: [2, canvasTex(128, (x, S) => { x.fillStyle = gray(205); x.fillRect(0, 0, S, S); [[0, 0, 248], [1, 0, 238], [0, 1, 240], [1, 1, 250]].forEach(([i, j, v]) => { x.fillStyle = gray(v); x.fillRect(i * S / 2 + 1, j * S / 2 + 1, S / 2 - 2, S / 2 - 2); }); })],
  aspal: [5, canvasTex(256, (x, S) => { const R = seedR(3); x.fillStyle = gray(236); x.fillRect(0, 0, S, S); for (let i = 0; i < 2600; i++) { x.fillStyle = R() < 0.5 ? gray(200, 0.6) : gray(255, 0.7); x.fillRect(R() * S, R() * S, 1.6, 1.6); } })],
  genteng: [1.5, canvasTex(256, (x, S) => {                          // genteng lengkung bertumpuk
    const R = seedR(9), n = 5, w = S / n, h = S / 4; x.fillStyle = gray(120); x.fillRect(0, 0, S, S);
    for (let j = 0; j < 4; j++) for (let i = 0; i <= n; i++) {
      const px = i * w - (j % 2) * w / 2, v = 215 + (i === n ? 0 : Math.floor(R() * 40)), g = x.createLinearGradient(px, 0, px + w, 0); g.addColorStop(0, gray(v - 75)); g.addColorStop(0.35, gray(Math.min(255, v + 10))); g.addColorStop(1, gray(v - 85));
      x.fillStyle = g; x.beginPath(); x.moveTo(px + 1, j * h); x.lineTo(px + w - 1, j * h); x.lineTo(px + w - 1, j * h + h * 0.72); x.quadraticCurveTo(px + w / 2, j * h + h * 1.12, px + 1, j * h + h * 0.72); x.fill();
    }
    for (let j = 0; j < 4; j++) { const g = x.createLinearGradient(0, j * h, 0, j * h + 14); g.addColorStop(0, gray(0, 0.38)); g.addColorStop(1, gray(0, 0)); x.fillStyle = g; x.fillRect(0, j * h, S, 14); }
  })],
};
// ---- tanah: digambar lebih dulu berurutan menurut tinggi tanpa menulis kedalaman, jadi tidak pernah berkedip/bergaris ----
const GROUND_KIND = { 0x86c86f: 'rumput', 0x78bf5e: 'rumput', 0x58ad4e: 'rumput', 0x8fcf7a: 'rumput', 0x63b758: 'rumput', 0xdcd6cc: 'paving', 0xe9dcc0: 'paving', 0xcfc8bb: 'paving', 0xe9d3a6: 'ubin', 0xcfd8c4: 'paving', 0x55585c: 'aspal', 0x9a9da1: 'aspal', 0xa9a9a9: 'ubin' };
const groundMats = {};
function groundMat(c) { return (groundMats[c] ||= new THREE.MeshLambertMaterial({ color: c, map: GROUND_KIND[c] ? TEX[GROUND_KIND[c]][1] : null, depthWrite: false })); }
let groundN = 0;
function plane(x1, y1, x2, y2, color, y = 0.02) {
  const w = x2 - x1, d = y2 - y1, g = new THREE.PlaneGeometry(w, d), m = new THREE.Mesh(g, groundMat(color)), k = GROUND_KIND[color];
  m.rotation.x = -Math.PI / 2; m.position.set((x1 + x2) / 2, y, (y1 + y2) / 2);
  if (k) { const s = TEX[k][0], uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (x1 + uv.getX(i) * w) / s, -(y1 + (1 - uv.getY(i)) * d) / s); }
  m.receiveShadow = true; m.renderOrder = -1000 + y * 1000 + (groundN++) * 0.001; scene.add(m); return m;
}

// ---- penggabung hiasan diam ----
const SB = { cells: new Map(), done: false, wins: [], doors: [], trees: [], bushes: [], flowers: [], hias: [] };
function pushGeo(c, geo, color, uv) {
  const p = geo.attributes.position, n = geo.attributes.normal, ca = geo.attributes.color, u = geo.attributes.uv, off = c.P.length / 3; _sc.set(color);
  for (let i = 0; i < p.count; i++) {
    c.P.push(p.getX(i), p.getY(i), p.getZ(i)); c.N.push(n.getX(i), n.getY(i), n.getZ(i));
    if (ca) c.C.push(_sc.r * ca.getX(i), _sc.g * ca.getY(i), _sc.b * ca.getZ(i)); else c.C.push(_sc.r, _sc.g, _sc.b);
    if (uv) c.U.push(u.getX(i), u.getY(i));
  }
  if (geo.index) for (let i = 0; i < geo.index.count; i++) c.I.push(off + geo.index.getX(i)); else for (let i = 0; i < p.count; i++) c.I.push(off + i);
  geo.dispose();
}
const _sm = new THREE.Matrix4(), _sq = new THREE.Quaternion(), _se = new THREE.Euler(), _sc = new THREE.Color();
const SMAT = { w: PMAT, genteng: new THREE.MeshLambertMaterial({ vertexColors: true, map: TEX.genteng[1] }) };
function stat(geo, color, x = 0, y = 0, z = 0, o = {}) {
  _sm.compose(new THREE.Vector3(x, y, z), _sq.setFromEuler(_se.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), new THREE.Vector3(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1));
  geo.applyMatrix4(_sm);
  if (SB.done) { const m = new THREE.Mesh(geo, geo.attributes.color ? new THREE.MeshLambertMaterial({ color, vertexColors: true }) : mat(color)); m.castShadow = m.receiveShadow = true; scene.add(m); return; }
  const b = o.bucket || 'w', key = b + '|' + Math.floor(x / 60) + '|' + Math.floor(z / 60);
  let c = SB.cells.get(key); if (!c) SB.cells.set(key, c = { b, P: [], N: [], C: [], U: [], I: [] });
  pushGeo(c, geo, color, b === 'genteng');
}
const sbox = (x, y, z, w, h, d, c, o) => stat(new THREE.BoxGeometry(w, h, d), c, x, y, z, o);
const scyl = (x, y, z, r0, r1, h, c, seg = 14, o) => stat(new THREE.CylinderGeometry(r0, r1, h, seg), c, x, y, z, o);
function box(cx, cy, cz, w, h, d, color) { sbox(cx, cy, cz, w, h, d, color); }

// atap limas bergenteng, dengan lisplang putih dan bubungan
const ROOF_K = 0.4, roofRise = (w, d) => Math.min(1.9, Math.min(w, d) / 2 * ROOF_K);
function hipRoof(cx, cz, w, d, h, color, over = 0.7, rise = roofRise(w, d)) {
  const W = w / 2 + over, D = d / 2 + over, along = W >= D, r = Math.abs(W - D), s = TEX.genteng[0], y0 = h + 0.18, y1 = y0 + rise;
  const E = [[-W, D], [W, D], [W, -D], [-W, -D]], A = along ? [[-r, 0], [r, 0]] : [[0, r], [0, -r]];        // tepi & ujung bubungan
  const faces = along ? [[E[0], E[1], A[1], A[0]], [E[1], E[2], A[1]], [E[2], E[3], A[0], A[1]], [E[3], E[0], A[0]]] : [[E[0], E[1], A[0]], [E[1], E[2], A[1], A[0]], [E[2], E[3], A[1]], [E[3], E[0], A[0], A[1]]];
  const P = [], U = [];
  faces.forEach((f) => {
    const [a, b] = f, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
    const v = f.map((p, i) => { const dx = p[0] - a[0], dz = p[1] - a[1], run = Math.abs(dx * uz - dz * ux), top = i > 1; return [p[0], top ? y1 : y0, p[1], (dx * ux + dz * uz) / s, (top ? Math.hypot(run, rise) : 0) / s]; });
    for (let i = 1; i < v.length - 1; i++) [v[0], v[i], v[i + 1]].forEach((q) => { P.push(q[0], q[1], q[2]); U.push(q[3], q[4]); });
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
  stat(g, color, cx, 0, cz, { bucket: 'genteng' });
  sbox(cx, h + 0.05, cz, W * 2 - 0.1, 0.28, D * 2 - 0.1, 0xfaf6ec);                                          // lisplang
  const cap = (a, ya, b, yb) => { const p = new THREE.Vector3(cx + a[0], ya + 0.02, cz + a[1]), q = new THREE.Vector3(cx + b[0], yb + 0.02, cz + b[1]), L = p.distanceTo(q); if (L < 0.05) return; const c = new THREE.CylinderGeometry(0.13, 0.13, L, 7), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize()), 'YXZ'); p.add(q).multiplyScalar(0.5); stat(c, darker(color, 0.8), p.x, p.y, p.z, { rx: e.x, ry: e.y, rz: e.z }); };
  cap(A[0], y1, A[1], y1); (along ? [[0, 0], [1, 1], [2, 1], [3, 0]] : [[0, 0], [1, 0], [2, 1], [3, 1]]).forEach(([e, a]) => cap(E[e], y0, A[a], y1));
}
function building(x1, y1, x2, y2, h, wall, roof, collide = true) {
  const w = x2 - x1, d = y2 - y1, cx = (x1 + x2) / 2, cz = (y1 + y2) / 2, b = { ax: x1, az: y1, bx: x2, bz: y2, cx, cz, h, wall, roof };
  if (collide) colliders.push({ x1, z1: y1, x2, z2: y2 });
  if (h < 2) {                                                        // pagar tembok: alas batu, dinding, tutup, dan tiang berkepala bulat
    const L = Math.max(w, d), ns = d > w, n = Math.max(1, Math.round(L / 5));
    sbox(cx, h * 0.5, cz, w * (ns ? 0.55 : 1), h, d * (ns ? 1 : 0.55), wall); sbox(cx, 0.16, cz, w * (ns ? 0.8 : 1), 0.32, d * (ns ? 1 : 0.8), 0xb9b2a4); sbox(cx, h + 0.06, cz, w * (ns ? 0.85 : 1), 0.14, d * (ns ? 1 : 0.85), roof);
    for (let i = 0; i <= n; i++) { const px = ns ? cx : x1 + w * i / n, pz = ns ? y1 + d * i / n : cz; sbox(px, h * 0.62, pz, 0.75, h * 1.24, 0.75, 0xf3ecdc); sbox(px, h * 1.26, pz, 0.92, 0.14, 0.92, roof); stat(new THREE.SphereGeometry(0.24, 10, 8), 0xf3ecdc, px, h * 1.26 + 0.27, pz); }
    return b;
  }
  sbox(cx, h / 2, cz, w, h, d, wall);
  sbox(cx, 0.3, cz, w + 0.16, 0.6, d + 0.16, mixc(wall, 0x8d7f6d, 0.62));                                    // alas dinding
  [[x1, y1], [x2, y1], [x1, y2], [x2, y2]].forEach(([x, z]) => sbox(x, h / 2, z, 0.42, h, 0.42, mixc(wall, 0xffffff, 0.6)));   // tiang sudut
  if (h > 6) sbox(cx, 3.72, cz, w + 0.22, 0.24, d + 0.22, 0xfaf6ec);                                          // garis lantai 2
  hipRoof(cx, cz, w, d, h, roof); return b;
}
// jendela satu per satu dengan bingkai putih dan ambang; posisi yang tertutup pintu dilewati (diproses di akhir)
function windowBand(b, face, floors = 1) { SB.wins.push([b, face, floors]); }
function makeWindows() {
  for (const [b, face, floors] of SB.wins) {
    const ns = face === 'S' || face === 'N', o = face === 'S' || face === 'E' ? 1 : -1, a = ns ? b.ax : b.az, L = ns ? b.bx - b.ax : b.bz - b.az, wall = ns ? (o > 0 ? b.bz : b.az) : (o > 0 ? b.bx : b.ax);
    const n = Math.max(1, Math.floor((L - 0.8) / 2.7)), st = L / n;
    for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) {
      const t = a + st * (i + 0.5), y = 2.05 + f * 3.3;
      if (f === 0 && SB.doors.some((d) => d.face === face && Math.abs((ns ? d.z : d.x) - wall) < 0.8 && Math.abs((ns ? d.x : d.z) - t) < 1.95)) continue;
      const pc = (off, dy, w, h, dep, c) => sbox(ns ? t + off : wall + o * dep / 2, y + dy, ns ? wall + o * dep / 2 : t + off, ns ? w : dep, h, ns ? dep : w, c);
      pc(0, 0, 1.6, 1.55, 0.12, 0xffffff); pc(-0.36, 0, 0.64, 1.3, 0.15, 0x6fb7d8); pc(0.36, 0, 0.64, 1.3, 0.15, 0x6fb7d8);
      pc(-0.36, 0.38, 0.64, 0.5, 0.16, 0xa9dbee); pc(0.36, 0.38, 0.64, 0.5, 0.16, 0xa9dbee);                 // pantulan langit
      pc(0, -0.84, 1.85, 0.13, 0.3, 0xf3ecdc);                                                             // ambang
    }
  }
}
// pintu: kusen, daun berpanel, kaca, gagang, anak tangga, kanopi kecil bergenteng, dan pot bunga di kiri-kanan
function door(x, z, face, color = 0x8a5a2b, plain = false) {
  SB.doors.push({ x, z, face });
  const ns = face === 'S' || face === 'N', o = face === 'S' || face === 'E' ? 1 : -1;
  const pc = (t, y, w, h, near, far, c) => { const m = o * (near + far) / 2, d = far - near; sbox(ns ? x + t : x + m, y, ns ? z + m : z + t, ns ? w : d, h, ns ? d : w, c); };
  pc(0, 1.48, 2.4, 2.96, -0.15, 0.12, 0xfaf4e6); pc(0, 1.32, 1.85, 2.64, 0.05, 0.17, color);
  [-0.45, 0.45].forEach((t) => { pc(t, 0.68, 0.66, 0.86, 0.15, 0.2, darker(color, 0.8)); pc(t, 1.88, 0.66, 1.05, 0.15, 0.21, 0x9fd4ea); });
  pc(0, 1.32, 0.05, 2.64, 0.15, 0.2, darker(color, 0.6)); pc(0.14, 1.22, 0.07, 0.3, 0.17, 0.27, 0xe7c560);
  pc(0, 0.05, 2.5, 0.1, 0, 1.0, 0xcfc4b0); pc(0, 0.11, 1.5, 0.03, 0.2, 0.85, 0xa8553a);                       // undakan & keset
  if (plain) return;
  const g = new THREE.BoxGeometry(2.9, 0.12, 1.25), y = 3.2;                                                 // kanopi miring
  const ry = { S: 0, N: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 }[face];
  stat(g, 0xb9573c, ns ? x : x + o * 0.6, y, ns ? z + o * 0.6 : z, { rx: 0.32, ry, bucket: 'genteng' });
  [-1.75, 1.75].forEach((t) => { const px = ns ? x + t : x + o * 0.5, pz = ns ? z + o * 0.5 : z + t; scyl(px, 0.22, pz, 0.27, 0.2, 0.44, 0xc4693f, 12); SB.bushes.push([px, 0.62, pz, 0.32]); SB.flowers.push([px, 0.9, pz, 0.22]); });
}
// nama gedung di lereng atap sebelah selatan
function roofSign(text, b) {
  const c = document.createElement('canvas'), ctx = c.getContext('2d'), fs = 64; ctx.font = `900 ${fs}px Nunito, system-ui, sans-serif`;
  const w = Math.ceil(ctx.measureText(text).width + fs * 0.9), h = Math.ceil(fs * 1.5); c.width = w; c.height = h; ctx.font = `900 ${fs}px Nunito, system-ui, sans-serif`;
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(3, 3, w - 6, h - 6, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#222'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, w / 2, h / 2 + 3);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const D = (b.bz - b.az) / 2 + 0.7, rise = roofRise(b.bx - b.ax, b.bz - b.az), k = Math.min((b.bx - b.ax) * 0.74 / w, 1.45 / h);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * k, h * k), new THREE.MeshBasicMaterial({ map: tex, transparent: true })), a = Math.atan(rise / D);
  m.rotation.x = -Math.PI / 2 + a; m.position.set(b.cx, b.h + 0.18 + rise * 0.36 + 0.16, b.cz + D * 0.64 + 0.03); scene.add(m); return m;
}

// ---- masjid ----
function archGeo(w, h, d) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h * 0.58); s.bezierCurveTo(w / 2, h * 0.8, w * 0.2, h * 0.9, 0, h); s.bezierCurveTo(-w * 0.2, h * 0.9, -w / 2, h * 0.8, -w / 2, h * 0.58); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 8 }); }
function arch(x, y, z, w, h, ry, glass, frame = 0x2fa06c) {
  const s = Math.sin(ry), c = Math.cos(ry); stat(archGeo(w + 0.5, h + 0.42, 0.16), frame, x, y - 0.12, z, { ry }); stat(archGeo(w + 0.16, h + 0.14, 0.2), 0xffffff, x, y - 0.03, z, { ry }); stat(archGeo(w, h, 0.24), glass, x + s * 0.001, y, z + c * 0.001, { ry });
}
function onion(x, y, z, r, c, seg = 28) {                                // kubah bawang dengan kemuncak bulan sabit
  const pts = [[0.86, 0], [0.97, 0.12], [1.0, 0.3], [0.96, 0.52], [0.82, 0.76], [0.58, 0.98], [0.33, 1.16], [0.14, 1.32], [0.05, 1.46], [0.001, 1.52]].map(([a, b]) => new THREE.Vector2(a * r, b * r));
  stat(new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(seg > 16 ? 22 : 10), seg), c, x, y, z); const t = y + 1.5 * r, q = Math.max(0.35, r * 0.2);
  stat(new THREE.SphereGeometry(q * 0.42, 10, 8), 0xf2c445, x, t + q * 0.3, z);
  const s = new THREE.Shape(), a0 = 0.62, n = 18, ri = 0.8, dy = 0.34;                                     // sabit: lingkar luar dikurangi lingkar dalam
  for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + a0 + (Math.PI * 2 - 2 * a0) * i / n; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  const ex = Math.sin(a0) * 1, ey = Math.cos(a0) * 1, b0 = Math.atan2(ex, ey - dy), rr = Math.hypot(ex, ey - dy);
  for (let i = 1; i < n; i++) { const a = Math.PI / 2 - b0 - (Math.PI * 2 - 2 * b0) * i / n; s.lineTo(Math.cos(a) * rr * q, (Math.sin(a) * rr + dy) * q); }
  const o = new THREE.ExtrudeGeometry(s, { depth: q * 0.2, bevelEnabled: false }); o.translate(0, 0, -q * 0.1); stat(o, 0xf2c445, x, t + q * 1.65, z, { rz: -0.35 });
}
function minaret(x, z, H = 15) {
  const W = 0xfbf8ef, G = 0x2fa06c;
  sbox(x, 1, z, 3, 2, 3, W); sbox(x, 2.05, z, 3.2, 0.2, 3.2, G); scyl(x, H / 2 + 1, z, 1.0, 1.2, H - 2, W, 18);
  [0.42, 0.72].forEach((k) => scyl(x, H * k, z, 1.22, 1.22, 0.22, G, 18)); scyl(x, H, z, 1.75, 1.15, 0.6, W, 18); scyl(x, H + 0.42, z, 1.8, 1.8, 0.24, G, 18);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; scyl(x + Math.sin(a) * 1.05, H + 1.4, z + Math.cos(a) * 1.05, 0.11, 0.11, 1.8, W, 6); } scyl(x, H + 2.35, z, 1.4, 1.4, 0.2, G, 18); onion(x, H + 2.42, z, 1.25, 0x3fae7c, 16);
}

// ---- tanaman ----
function clumpGeo(seed, n = 5, sg = 10) {                                         // tajuk rimbun dari gumpalan daun, terang di atas
  const R = seedR(seed), P = [], N = [], C = [], I = [];
  for (let k = 0; k < n; k++) {
    const a = k / (n - 1) * Math.PI * 2 + R(), top = k === 0, r = top ? 1.05 : 0.72 + R() * 0.2, cx = top ? 0 : Math.cos(a) * 0.72, cz = top ? 0 : Math.sin(a) * 0.72, cy = top ? 0.42 : -0.22 + R() * 0.3;
    const g = new THREE.SphereGeometry(r, sg, sg > 8 ? 7 : 4), p = g.attributes.position, off = P.length / 3;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), w = 1 + 0.07 * Math.sin(x * 9 + seed) * Math.sin(y * 8) * Math.cos(z * 9); const X = cx + x * w, Y = cy + y * w * 0.92, Z = cz + z * w; P.push(X, Y, Z); const l = Math.hypot(X, Y + 0.4, Z); N.push(x / r * 0.6 + X / l * 0.4, y / r * 0.6 + (Y + 0.4) / l * 0.4, z / r * 0.6 + Z / l * 0.4); const s = 0.72 + 0.34 * Math.min(1, Math.max(0, (Y + 1) / 2.3)); C.push(s, s, s * 0.95); }
    for (let i = 0; i < g.index.count; i++) I.push(off + g.index.getX(i));
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
const treeGeoT = new THREE.CylinderGeometry(0.17, 0.32, 1.6, 8), treeGeoL = clumpGeo(7);
function palmGeo() {                                                      // pohon kelapa
  return bakeGeo('kelapa', (t) => {
    const at = (k) => [Math.sin(k * 1.1) * 0.75, k * 5.2, 0];
    pmesh(t, pGrid(8, 14, (u, v) => { const [x, y] = at(v), a = u * Math.PI * 2, r = 0.24 - 0.1 * v + (v < 0.1 ? 0.1 * (1 - v * 10) : 0); return [x + Math.sin(a) * r, y, Math.cos(a) * r, Math.round(v * 14) % 2 ? 0.86 : 1.05]; }), 0x9a7a55);
    const [hx, hy] = at(1);
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2 + (i % 2) * 0.2, up = i % 2 ? 0.55 : 0.2, L = 2.3, P = [], C = [], I = [];
      for (let s = 0; s <= 7; s++) { const k = s / 7, w = Math.sin(Math.min(1, k * 1.15 + 0.12) * Math.PI * 0.92) * 0.42 + 0.02, d = k * L * 0.94, y = up * Math.sin(k * 2.2) * 1.1 - k * k * 1.35, jag = s % 2 ? 1 : 0.8; [[-w * jag, -0.16], [0, 0], [w * jag, -0.16]].forEach(([o, dy], j) => { P.push(hx + Math.cos(a) * d - Math.sin(a) * o, hy + y + dy, Math.sin(a) * d + Math.cos(a) * o); const q = j === 1 ? 1.12 : 0.84; C.push(q, q, q); }); if (s < 7) { const b = s * 3; I.push(b, b + 1, b + 3, b + 1, b + 4, b + 3, b + 1, b + 2, b + 4, b + 2, b + 5, b + 4); } }
      const I2 = []; for (let q = 0; q < I.length; q += 3) I2.push(I[q], I[q + 2], I[q + 1]);
      [I, I2].forEach((ix, side) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(ix); g.computeVertexNormals(); const n = g.attributes.normal; for (let q = 0; q < n.count; q++) n.setXYZ(q, n.getX(q) * 0.4, side ? Math.abs(n.getY(q)) : Math.abs(n.getY(q)) * 0.8, n.getZ(q) * 0.4); pmesh(t, g, 0x4bb04e); });
    }
    [0, 2.1, 4.2].forEach((a) => pmesh(t, new THREE.SphereGeometry(0.17, 8, 6), 0x8aa83f, hx + Math.cos(a) * 0.2, hy - 0.2, Math.sin(a) * 0.2));
  }, true);
}
function tree(x, z, collide = true, palm = false) { SB.trees.push([x, z, palm]); if (collide) colliders.push({ cx: x, cz: z, r: palm ? 0.45 : 0.8 }); }
function hedgeWall(x1, z1, x2, z2, h) {                                    // pagar tanaman yang dipangkas membulat
  colliders.push({ x1, z1, x2, z2 }); const cx = (x1 + x2) / 2, w = x2 - x1, L = z2 - z1;
  stat(pRound(w, h * 1.1, L, 0.22, 16, 10), 0x4a9a46, cx, h * 0.48, (z1 + z2) / 2); for (let z = z1 + 0.5; z < z2; z += 1.05) SB.bushes.push([cx + Math.sin(z * 3) * 0.1, h * 0.72, z, 0.52]);
}
function plantAll() {
  // dibagi per petak supaya yang di luar layar tidak ikut digambar
  const inst = (geo, material, list, set, shadow = true) => { const cell = new Map(); list.forEach((e, i) => { const k = Math.floor(e[0] / 50) + '|' + Math.floor((e.length > 3 ? e[2] : e[1]) / 50); if (!cell.has(k)) cell.set(k, []); cell.get(k).push([e, i]); }); cell.forEach((l) => inst1(geo, material, l, set, shadow)); };
  const inst1 = (geo, material, list, set, shadow) => { const m = new THREE.InstancedMesh(geo, material, list.length), q = new THREE.Object3D(), c = new THREE.Color(); list.forEach(([e, n], i) => { q.rotation.set(0, 0, 0); set(e, q, c, n); q.updateMatrix(); m.setMatrixAt(i, q.matrix); m.setColorAt(i, c); }); m.castShadow = shadow; m.receiveShadow = true; m.computeBoundingSphere(); scene.add(m); if (!shadow) SB.hias.push(m); };
  const H = (x, z) => ((Math.abs(x * 7 + z * 13) | 0) % 10) / 10, LEAF = [0x4fae4a, 0x5cb850, 0x429a48, 0x6abf4f];
  const T = SB.trees.filter((t) => !t[2]), K = SB.trees.filter((t) => t[2]);
  inst(treeGeoT, mat0, T, ([x, z], q, c) => { q.position.set(x, 0.8, z); q.scale.setScalar(1); c.set(0x8a6242); });
  [7, 23].forEach((sd, k) => inst(k ? clumpGeo(sd, 6) : treeGeoL, PMAT, T.filter((t, i) => i % 2 === k), ([x, z], q, c) => { const h = H(x, z), s = 0.95 + h * 0.4; q.position.set(x, 2.55 + h * 0.3, z); q.scale.set(s, s * 1.05, s); q.rotation.y = h * 6; c.set(LEAF[Math.floor(h * 4)]); }));
  inst(palmGeo(), PMAT, K, ([x, z], q, c) => { const h = H(x, z); q.position.set(x, 0, z); q.scale.setScalar(0.9 + h * 0.3); q.rotation.y = h * 6.3; c.set(0xffffff); });
  const small = clumpGeo(31, 3, 7); inst(small, PMAT, SB.bushes, ([x, y, z, s], q, c, i) => { q.position.set(x, y, z); q.scale.setScalar(s); q.rotation.y = i * 1.7; c.set(LEAF[i % 4]).multiplyScalar(0.95); }, false);
  const F = []; SB.flowers.forEach(([x, y, z, r], i) => { for (let k = 0; k < 4; k++) F.push([x + Math.cos(k * 1.57 + i) * r, y + (k % 2) * 0.06, z + Math.sin(k * 1.57 + i) * r, i]); });
  inst(new THREE.SphereGeometry(0.075, 6, 4), mat0, F, ([x, y, z, i], q, c) => { q.position.set(x, y, z); c.set([0xff6f91, 0xffd23f, 0xffffff, 0xff8c42, 0xc77dff][i % 5]); }, false);
}
const mat0 = new THREE.MeshLambertMaterial({ color: 0xffffff });
function flushStatic() {
  flushInterior();
  makeWindows(); SB.done = true;
  for (const c of SB.cells.values()) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(c.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(c.N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c.C, 3)); if (c.b === 'genteng') g.setAttribute('uv', new THREE.Float32BufferAttribute(c.U, 2)); g.setIndex(c.I);
    const m = new THREE.Mesh(g, SMAT[c.b]); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m);
  }
  SB.cells.clear(); plantAll();
}

// bayangan hanya dihitung di sekitar pemain: lebih tajam dan jauh lebih ringan
let shR = 0;
function followShadow(p) {
  const out = p.jauh || (Math.abs(p.x) < 200 && Math.abs(p.z) < 160), r = camIdx === 3 ? 115 : camIdx === 2 ? 72 : 46, s = sun.shadow.camera;
  if (r !== shR) { shR = r; Object.assign(s, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 260 }); s.updateProjectionMatrix(); }
  const g = r / 256, x = out ? Math.round(p.x / g) * g : 0, z = out ? Math.round((p.z - 6) / g) * g : 0;
  sun.target.position.set(x, 0, z); sun.position.set(x - 45, 78, z + 58); sun.target.updateMatrixWorld();
}

// ---- kendaraan ----
const PLATE = {};
function plateMat(k) {
  const t = ['BD 1453 AH', 'BD 2207 IQ', 'BD 3110 EA', 'BD 4629 CN', 'BD 5178 LB', 'BD 8842 CI'][k % 6];
  return (PLATE[t] ||= (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 80; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 80); x.strokeStyle = '#111'; x.lineWidth = 7; x.strokeRect(6, 6, 244, 68); x.fillStyle = '#111'; x.font = '900 44px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 128, 43); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: tx }); })());
}
const plateGeo = new THREE.PlaneGeometry(1, 0.31); let plateN = 0;
function addPlates(g, w, y, zf, zb, yb = y) { const k = plateN++; [[zf, 0, y], [zb, Math.PI, yb]].forEach(([z, r, y]) => { const m = new THREE.Mesh(plateGeo, plateMat(k)); m.scale.setScalar(w); m.position.set(0, y, z); m.rotation.y = r; g.add(m); }); }
function wheel(t, x, y, z, r, w) {
  pmesh(t, new THREE.CylinderGeometry(r, r, w, LOWQ ? 10 : 20), 0x1c1c1e, x, y, z, 1, 1, 1, 0, Math.PI / 2);
  if (LOWQ) { pmesh(t, new THREE.CylinderGeometry(r * 0.62, r * 0.62, w + 0.03, 8), 0xc9ced4, x, y, z, 1, 1, 1, 0, Math.PI / 2); return; }
  [-1, 1].forEach((s) => { pmesh(t, new THREE.CylinderGeometry(r * 0.62, r * 0.66, 0.03, 16), 0xc9ced4, x + s * w / 2, y, z, 1, 1, 1, 0, Math.PI / 2); pmesh(t, new THREE.CylinderGeometry(r * 0.2, r * 0.2, 0.05, 10), 0x7d838a, x + s * w / 2, y, z, 1, 1, 1, 0, Math.PI / 2); });
}
function lodSelf(g, key, build) { g.lod = []; g.near = false; const m = lodMesh(g, key, build); m.onBeforeRender = (r, s, cam) => lodTick(g, cam); return m; }
const sideGeo = (pts, depth, bevel = 0) => { const s = new THREE.Shape(); pts.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y))); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: LOWQ ? 1 : 3 }); g.rotateY(-Math.PI / 2); g.translate(depth / 2, 0, 0); return g; };
function makeCar2(color) {                                                // mobil keluarga (MPV), depan = +z
  const g = new THREE.Group(), m = lodSelf(g, 'mobil|' + color, (t) => {
    const GL = 0x2b3b48;
    pmesh(t, sideGeo([[-2.0, 0.42], [2.0, 0.42], [2.02, 0.78], [1.86, 0.98], [1.12, 1.1], [0.36, 1.74], [0.1, 1.8], [-1.62, 1.8], [-1.85, 1.68], [-2.02, 1.05]], 1.62, 0.09), color);
    pmesh(t, new THREE.BoxGeometry(1.86, 0.2, 4.16), 0x2a2c2f, 0, 0.36, 0);                               // bagian bawah
    [-1, 1].forEach((s) => {
      [[[0.98, 1.12], [0.32, 1.66], [-0.42, 1.68], [-0.42, 1.12]], [[-0.52, 1.12], [-0.52, 1.68], [-1.22, 1.68], [-1.22, 1.12]], [[-1.32, 1.12], [-1.32, 1.68], [-1.66, 1.66], [-1.82, 1.12]]].forEach((p) => pmesh(t, sideGeo(p, 0.02), GL, s * 0.9, 0, 0));
      [[0.05], [-0.95]].forEach(([z]) => pmesh(t, pRound(0.05, 0.05, 0.24, 0.5, 8, 6), 0xd9dde2, s * 0.915, 0.98, z));
      [-0.47, -1.27, 0.98].forEach((z) => pmesh(t, new THREE.BoxGeometry(0.012, 0.6, 0.02), darker(color, 0.6), s * 0.902, 0.78, z));
      pmesh(t, pRound(0.2, 0.17, 0.12, 0.6, 12, 8), color, s * 1.0, 1.2, 0.82);                              // spion
      pmesh(t, pRound(0.42, 0.2, 0.16, 0.6, 14, 8), 0xfdf6dc, s * 0.63, 0.82, 2.02); pmesh(t, pRound(0.2, 0.42, 0.12, 0.6, 14, 8), 0xc62f2b, s * 0.74, 1.08, -2.04);
      [1.28, -1.28].forEach((z) => { pmesh(t, new THREE.CylinderGeometry(0.45, 0.45, 0.02, 20), 0x17181a, s * 0.9, 0.42, z, 1, 1, 1, 0, Math.PI / 2); wheel(t, s * 0.83, 0.37, z, 0.37, 0.22); });
    });
    pmesh(t, new THREE.BoxGeometry(1.46, 0.86, 0.02), GL, 0, 1.45, 0.77, 1, 1, 1, -0.862); pmesh(t, new THREE.BoxGeometry(1.42, 0.5, 0.02), GL, 0, 1.42, -2.02, 1, 1, 1, 0.24);
    pmesh(t, pRound(0.78, 0.16, 0.08, 0.5, 14, 8), 0x1d1f22, 0, 0.8, 2.08); pmesh(t, pRound(1.7, 0.2, 0.16, 0.5, 16, 8), darker(color, 0.75), 0, 0.5, 2.06); pmesh(t, pRound(1.7, 0.2, 0.16, 0.5, 16, 8), darker(color, 0.75), 0, 0.5, -2.06);
  }); g.add(m); addPlates(g, 0.62, 0.52, 2.155, -2.155); return g;
}
function makeCar(color) { const g = new THREE.Group(), c = makeCar2(color); c.rotation.y = Math.PI; c.scale.setScalar(0.92); g.add(c); return g; }   // mobil balap: depan = -z
// helm setengah muka dengan kaca bening dan garis hitam
function makeHelm(color) {
  const m = new THREE.Mesh(bakeGeo('helm|' + color, (t) => {
    const R = 0.455, end = (a) => { const c = Math.cos(a); return c > 0.35 ? 1.12 : c > -0.2 ? 1.12 + (0.35 - c) / 0.55 * 0.72 : 1.84; };          // depan terbuka, samping & belakang turun
    pmesh(t, pGrid(36, 14, (u, v) => { const a = u * Math.PI * 2, th = Math.max(0.001, v * end(a)); return [Math.sin(th) * Math.sin(a) * R, Math.cos(th) * R * 1.02 + 0.01, Math.sin(th) * Math.cos(a) * R - 0.015]; }), color);
    const P = []; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2, th = end(a); P.push(new THREE.Vector3(Math.sin(th) * Math.sin(a) * R, Math.cos(th) * R * 1.02 + 0.01, Math.sin(th) * Math.cos(a) * R - 0.015)); }
    pmesh(t, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, true), 60, 0.017, 6, true), 0x222428); pmesh(t, pRound(0.6, 0.05, 0.14, 0.7, 16, 6), 0x222428, 0, 0.215, 0.415, 1, 1, 1, 0.25);
  }, true), PMAT); m.castShadow = true; return m;
}
function helmOn(p, color) { if (p.helm) return; p.helm = makeHelm(color); p.helm.position.set(0, HEAD_Y, 0); p.add(p.helm); }
function helmOff(p) { if (p.helm) { p.remove(p.helm); p.helm = null; } }
const STANG = { y: 1.31, z: 0.44 };                                        // titik genggam (dipakai pose pengendara)
const DUDUK_Z = 0.06, DUDUK_Y = 0.4 - DH;
const pegangMotor = (p) => pegangStang(p, STANG.y - DUDUK_Y, STANG.z - DUDUK_Z);
function makeMotor(color = 0x2f4f8f) {                                     // motor matik, depan = +z
  const g = new THREE.Group(), m = lodSelf(g, 'motor|' + color, (t) => {
    const D = 0x26282b; [0.9, -0.82].forEach((z) => { wheel(t, 0, 0.36, z, 0.36, 0.15); });
    pmesh(t, pRound(0.22, 0.2, 0.62, 0.7, 14, 8), color, 0, 0.7, 0.92); pmesh(t, new THREE.CylinderGeometry(0.035, 0.035, 0.62, 8), 0xaab0b6, -0.1, 0.64, 0.82, 1, 1, 1, -0.28); pmesh(t, new THREE.CylinderGeometry(0.035, 0.035, 0.62, 8), 0xaab0b6, 0.1, 0.64, 0.82, 1, 1, 1, -0.28);
    pmesh(t, pRound(0.5, 0.74, 0.17, 0.65, 18, 10), color, 0, 0.88, 0.62, 1, 1, 1, -0.24); pmesh(t, pRound(0.42, 0.5, 0.08, 0.6, 14, 8), D, 0, 0.86, 0.52, 1, 1, 1, -0.24);          // tebeng depan
    pmesh(t, pRound(0.4, 0.14, 0.7, 0.45, 16, 8), D, 0, 0.47, 0.22); pmesh(t, pRound(0.38, 0.42, 1.02, 0.6, 20, 12), color, 0, 0.78, -0.42, 1, 1, 1, 0.1); pmesh(t, pRound(0.3, 0.3, 0.55, 0.6, 14, 8), 0x4a4d52, 0, 0.45, -0.5);
    pmesh(t, pRound(0.36, 0.17, 0.98, 0.55, 18, 10), D, 0, 1.03, -0.4, 1, 1, 1, 0.05);                                                                          // jok
    pmesh(t, pRound(0.36, 0.26, 0.3, 0.7, 16, 10), color, 0, 1.2, 0.68); pmesh(t, pRound(0.24, 0.17, 0.08, 0.7, 14, 8), 0xfdf6dc, 0, 1.2, 0.83);                                // kepala & lampu
    // stang melengkung ke arah pengendara, gagang karet, tuas rem, dan spion bertangkai di atasnya
    pmesh(t, new THREE.CylinderGeometry(0.025, 0.025, 0.34, 8), D, 0, 1.31, 0.62, 1, 1, 1, 0, Math.PI / 2);
    [-1, 1].forEach((s) => {
      const bar = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.15, 1.31, 0.62], [0.2, 1.315, 0.55], [0.23, 1.31, STANG.z]].map(([x, y, z]) => new THREE.Vector3(s * x, y, z))), 6, 0.022, 6); pmesh(t, bar, D);
      pmesh(t, pLimb(0.03, 0.033, 0.17, true), 0x0f1011, s * 0.22, STANG.y, STANG.z, 1, 1, 1, 0, s * Math.PI / 2); pmesh(t, pLimb(0.01, 0.01, 0.16, true), 0xb9bec4, s * 0.22, STANG.y, STANG.z + 0.075, 1, 1, 1, 0, s * Math.PI / 2);
      pmesh(t, pLimb(0.011, 0.011, 0.26, true), D, s * 0.19, 1.33, 0.6, 1, 1, 1, Math.PI - 0.12, s * 0.45); pmesh(t, pRound(0.15, 0.1, 0.035, 0.7, 12, 6), D, s * 0.33, 1.6, 0.63);
    });
    pmesh(t, pLimb(0.075, 0.06, 0.5, true), 0x8d9298, -0.2, 0.42, -0.45, 1, 1, 1, 1.45); pmesh(t, pRound(0.22, 0.1, 0.07, 0.6, 12, 6), 0xc62f2b, 0, 0.92, -0.95);
  }); g.add(m); addPlates(g, 0.34, 0.62, 1.245, -0.975, 0.8); return g;
}

// =====================================================================
//  INTERIOR: perabot diam tiap ruangan digabung menjadi beberapa mesh saja.
//  perabot() mengenali jenis benda dari ukuran & warnanya: dinding, sofa, tanaman, kayu, atau perabot biasa.
// =====================================================================
const IB = new Map();
const kayuTex = canvasTex(256, (x, S) => {                                 // serat kayu memanjang ke arah u
  const R = seedR(21); x.fillStyle = gray(232); x.fillRect(0, 0, S, S);
  for (let i = 0; i < 90; i++) { const y = R() * S, a = 1 + R() * 3, p = R() * 6, v = R() < 0.6 ? 178 : 255; x.strokeStyle = gray(v, 0.28 + R() * 0.25); x.lineWidth = 0.6 + R() * 1.8; x.beginPath(); for (let k = 0; k <= 16; k++) x.lineTo(k / 16 * S, y + Math.sin(k / 16 * Math.PI * 2 + p) * a); x.stroke(); }
});
const kayuMat = new THREE.MeshLambertMaterial({ vertexColors: true, map: kayuTex });
const _hsl = {};
const isKayu = (c) => { new THREE.Color(c).getHSL(_hsl, THREE.SRGBColorSpace); return _hsl.h > 0.045 && _hsl.h < 0.115 && _hsl.s > 0.22 && _hsl.l > 0.15 && _hsl.l < 0.66; };
function kayuUV(geo, w, h, d) {                                            // serat mengikuti sisi terpanjang
  const p = geo.attributes.position, n = geo.attributes.normal, U = [], L = Math.max(w, h, d), ax = L === w ? 0 : L === h ? 1 : 2;
  for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], m = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))], k = m.indexOf(Math.max(...m)); let a = ax, b = 3 - ax - k; if (k === ax) { a = (ax + 1) % 3; b = (ax + 2) % 3; } U.push(v[a] / 1.8 + 0.37, v[b] / 0.9 + 0.21); }
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return geo;
}
function iput(g, geo, color, x = 0, y = 0, z = 0, o = {}) {
  const kayu = !!o.kayu; if (kayu && !geo.attributes.uv) o.kayu = false;
  geo.applyMatrix4(_sm.compose(new THREE.Vector3(x, y, z), _sq.setFromEuler(_se.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), new THREE.Vector3(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1)));
  let B = IB.get(g); if (!B) IB.set(g, B = {}); const k = o.kayu ? 'kayu' : 'w'; pushGeo(B[k] ||= { P: [], N: [], C: [], U: [], I: [] }, geo, color, k === 'kayu');
}
function flushInterior() {
  IB.forEach((B, g) => { for (const k in B) { const c = B[k], q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(c.P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(c.N, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(c.C, 3)); if (k === 'kayu') q.setAttribute('uv', new THREE.Float32BufferAttribute(c.U, 2)); q.setIndex(c.I); const m = new THREE.Mesh(q, k === 'kayu' ? kayuMat : PMAT); m.castShadow = m.receiveShadow = true; g.add(m); } });
  IB.clear();
}
const ibox = (g, x, y, z, w, h, d, c, o = {}) => {                          // balok bersudut halus; yang cokelat otomatis berserat kayu
  const mn = Math.min(w, h, d), mx = Math.max(w, h, d), geo = mx > 0.42 && mn > 0.03 && !o.tajam ? new RoundedBoxGeometry(w, h, d, 1, Math.min(0.06, mn * 0.32)) : new THREE.BoxGeometry(w, h, d), k = isKayu(c) && !o.polos;
  iput(g, k ? kayuUV(geo, w, h, d) : geo, c, x, y, z, { ...o, kayu: k });
};
const icyl = (g, x, y, z, r0, r1, h, c, seg = 16, o) => iput(g, new THREE.CylinderGeometry(r0, r1, h, seg), c, x, y, z, o);
const iround = (g, x, y, z, w, h, d, c, e = 0.5, o) => iput(g, pRound(w, h, d, e, 20, 10), c, x, y, z, o);
function dinding(g, x, y, z, w, h, d, c) {
  const col = new THREE.Color(c), cool = col.b > col.r * 0.98, b0 = y - h / 2, lis = mixc(c, cool ? 0x5f94ad : 0xa9794c, cool ? 0.36 : 0.42), T = { tajam: true, polos: true };
  ibox(g, x, y, z, w, h, d, c, T);
  if (h < 1.3) { ibox(g, x, y + h / 2 + 0.04, z, w + 0.1, 0.1, d + 0.1, 0xffffff, T); ibox(g, x, b0 + 0.09, z, w + 0.05, 0.18, d + 0.05, darker(lis, 0.8), T); return; }
  const lw = w > d ? w - 0.002 : w + 0.06, ld = w > d ? d + 0.06 : d - 0.002;
  ibox(g, x, b0 + 0.5, z, lw, 1.0, ld, lis, T); ibox(g, x, b0 + 1.02, z, lw + 0.03, 0.08, ld + 0.03, 0xffffff, T); ibox(g, x, b0 + 0.09, z, lw + 0.03, 0.18, ld + 0.03, darker(lis, 0.72), T);
  ibox(g, x, b0 + h + 0.03, z, lw + 0.06, 0.12, ld + 0.06, 0xffffff, T);
}
function sofa(g, x, z, w, d, c, back) {                                     // back: arah sandaran '-x' '+x' '-z' '+z'
  const ax = back[1] === 'x', s = back[0] === '-' ? -1 : 1, L = ax ? d : w, D = ax ? w : d, n = Math.max(1, Math.round((L - 0.4) / 1.05)), dk = darker(c, 0.82);
  const p = (l, y, q, lw, h, dw, col, e) => iround(g, x + (ax ? q * s : l), y, z + (ax ? l : q * s), ax ? dw : lw, h, ax ? lw : dw, col, e);
  p(0, 0.24, 0, L, 0.3, D, dk, 0.3); p(0, 0.62, D / 2 - 0.13, L, 0.8, 0.28, c, 0.4); [-1, 1].forEach((k) => p(k * (L / 2 - 0.12), 0.46, 0, 0.25, 0.52, D, c, 0.45));
  for (let i = 0; i < n; i++) { const iw = (L - 0.5) / n, l = -L / 2 + 0.25 + iw * (i + 0.5); p(l, 0.45, -0.08, iw - 0.03, 0.2, D - 0.34, mixc(c, 0xffffff, 0.12), 0.45); p(l, 0.76, D / 2 - 0.31, iw - 0.06, 0.42, 0.18, mixc(c, 0xffffff, 0.08), 0.6); }
  p(-L / 2 + 0.52, 0.68, D / 2 - 0.42, 0.4, 0.36, 0.16, 0xf2c94c, 0.7);
}
function tanaman(g, x, z, s = 1) {                                          // tanaman hias dalam pot
  icyl(g, x, 0.3 * s, z, 0.34 * s, 0.25 * s, 0.6 * s, 0xf4efe4, 20); icyl(g, x, 0.58 * s, z, 0.37 * s, 0.37 * s, 0.08 * s, 0xffffff, 20); icyl(g, x, 0.6 * s, z, 0.31 * s, 0.31 * s, 0.05 * s, 0x5b4030, 16);
  for (let i = 0; i < 11; i++) { const a = i * 2.4, u = i / 11, L = (0.75 + (i % 3) * 0.14) * s, t = 0.25 + u * 0.75, geo = pGrid(8, 6, (q, v) => { const k = Math.sin(Math.min(1, v * 1.02) * Math.PI) ** 0.7 * 0.15 * s, r = q * Math.PI * 2; return [Math.sin(r) * k, v * L, Math.cos(r) * k * 0.18 - v * v * 0.22 * s, 0.8 + v * 0.35]; }); iput(g, geo, [0x3f9a4a, 0x54b058, 0x2f8544][i % 3], x, 0.58 * s, z, { ry: a, rx: -t * 0.75 }); }
}
function bingkai(g, x, y, z, w, h, ry, draw, frame = 0x8a5a2b) {              // gambar berbingkai di dinding
  const s = Math.sin(ry), c = Math.cos(ry); ibox(g, x, y, z, w + 0.18, h + 0.18, 0.08, frame, { ry });
  const cv = document.createElement('canvas'), k = 256 / Math.max(w, h); cv.width = Math.round(w * k * 1.5); cv.height = Math.round(h * k * 1.5); draw(cv.getContext('2d'), cv.width, cv.height);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tx })); m.position.set(x + s * 0.05, y, z + c * 0.05); m.rotation.y = ry; g.add(m); return m;
}
const kaligrafi = (t, bg = '#123f2f', ink = '#f3d27a') => (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.strokeStyle = ink; x.lineWidth = H * 0.02; x.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H - H * 0.12); x.fillStyle = ink; x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; let f = H * 0.56; do { x.font = `700 ${f}px "Amiri", "Scheherazade New", "Noto Naskh Arabic", "Traditional Arabic", serif`; f *= 0.94; } while (x.measureText(t).width > W * 0.84 && f > 8); x.fillText(t, W / 2, H * 0.52); };
const poster = (judul, baris, bg = '#fffdf6', tone = '#2f8a5c') => (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = tone; x.fillRect(0, 0, W, H * 0.24); x.textAlign = 'center'; x.textBaseline = 'middle'; const F = (t, y, s, c, w = 800) => { let f = s; do { x.font = `${w} ${f}px Nunito, system-ui, sans-serif`; f *= 0.95; } while (x.measureText(t).width > W * 0.9 && f > 6); x.fillStyle = c; x.fillText(t, W / 2, y); }; F(judul, H * 0.125, H * 0.14, '#fff', 900); baris.forEach((b, i) => F(b, H * (0.24 + 0.76 * (i + 0.5) / baris.length), Math.min(H * 0.12, H * 0.6 / baris.length), '#2b2b2b', 700)); };
function jendelaDalam(g, x, y, z, w, h, ry, tirai) {                        // jendela dilihat dari dalam ruangan, dengan tirai
  const s = Math.sin(ry), c = Math.cos(ry), p = (l, dy, q, pw, ph, pd, col) => ibox(g, x + c * l + s * q, y + dy, z - s * l + c * q, pw, ph, pd, col, { ry, polos: true, tajam: true });
  p(0, 0, 0.02, w + 0.2, h + 0.2, 0.06, 0xffffff); [-1, 1].forEach((k) => { p(k * w / 4, 0, 0.05, w / 2 - 0.07, h - 0.06, 0.04, 0xb4e0f4); }); p(0, -h / 2 - 0.12, 0.1, w + 0.34, 0.08, 0.24, 0xffffff);
  if (tirai) { p(0, h / 2 + 0.2, 0.12, w + 0.7, 0.06, 0.06, 0x8a6a4a); [-1, 1].forEach((k) => iput(g, pGrid(24, 5, (u, v) => { const a = u * Math.PI * 2, r = 0.17 + 0.035 * Math.cos(a * 6), pull = v > 0.6 ? 1 - (v - 0.6) * 0.5 : 1; return [Math.sin(a) * r * pull, -v * (h + 0.3), Math.cos(a) * r * 0.42, 0.9 + 0.12 * Math.cos(a * 6)]; }), tirai, x + c * k * (w / 2 + 0.12) + s * 0.13, y + h / 2 + 0.2, z - s * k * (w / 2 + 0.12) + c * 0.13, { ry })); }
}
const SOFA_C = new Set([0x2f6b4a, 0x3b5e9e, 0xb04a6e, 0x3b7dd8]);
function perabot(g, x, y, z, w, h, d, c) {
  const mn = Math.min(w, d), mx = Math.max(w, d);
  if (mn <= 0.31 && ((h >= 2.4 && mx > 0.9 && y > 1) || (Math.abs(h - 1) < 0.01 && Math.abs(y - 0.5) < 0.01 && mx > 3)) && !isKayu2(c)) return dinding(g, x, y, z, w, h, d, c);
  if (c === 0x3f8f44) return;                                              // daun kotak lama: diganti tanaman pot
  if (c === 0x7a4a2a && h > 1) return tanaman(g, x, z, 1.25);
  if (SOFA_C.has(c) && y <= 0.45 && h >= 0.8 && h <= 0.9 && mx > 2.5) return sofa(g, x, z, w, d, c, w < d ? (x < 0 ? '-x' : '+x') : (z > 5 ? '+z' : '-z'));
  if (c === 0x58b8e8) return dispenser(g, x, z);
  if (mn < 0.13 && h < 0.75 && w > 0.4 && (c === 0x333a40 || c === 0x2b2f36 || c === 0x1f2a36)) {      // monitor komputer
    ibox(g, x, y, z, w, h, 0.05, 0x24272c); ibox(g, x, y + 0.01, z + (d > 0 ? -0.03 : 0), w - 0.08, h - 0.08, 0.02, 0x7fc4ea, { tajam: true }); ibox(g, x, y - h / 2 - 0.06, z, 0.08, 0.14, 0.05, 0x24272c); ibox(g, x, y - h / 2 - 0.12, z, 0.3, 0.025, 0.2, 0x24272c); return;
  }
  ibox(g, x, y, z, w, h, d, c);
}
const isKayu2 = (c) => { new THREE.Color(c).getHSL(_hsl, THREE.SRGBColorSpace); return isKayu(c) && _hsl.l < 0.6 && _hsl.s > 0.25 && _hsl.l < 0.5; };
function dispenser(g, x, z) { ibox(g, x, 0.55, z, 0.52, 1.1, 0.5, 0xf6f8fa); ibox(g, x, 0.78, z + 0.24, 0.36, 0.3, 0.06, 0xcfd8de); [[-0.08, 0xd9443a], [0.08, 0x3b7dd8]].forEach(([d, c]) => icyl(g, x + d, 0.86, z + 0.29, 0.025, 0.025, 0.06, c, 8, { rx: Math.PI / 2 })); icyl(g, x, 1.14, z, 0.1, 0.16, 0.12, 0x7cc4ea, 14); icyl(g, x, 1.42, z, 0.2, 0.2, 0.46, 0x8fd0f0, 18); iput(g, pSph(0.2, true), 0x8fd0f0, x, 1.64, z, { sy: 0.45 }); }
function kursiKantor(g, x, z, rot, c) {                                     // kursi beroda berlengan
  const S = Math.sin(rot), C = Math.cos(rot), p = (l, y, q) => [x + C * l + S * q, y, z - S * l + C * q];
  const r = (l, y, q, w, h, d, col, e, rx = 0) => iround(g, ...p(l, y, q), w, h, d, col, e, { ry: rot, rx });
  r(0, 0.42, 0, 0.62, 0.13, 0.6, c, 0.5); r(0, 0.86, -0.3, 0.58, 0.72, 0.12, c, 0.5, -0.08); [-0.33, 0.33].forEach((l) => { r(l, 0.64, 0, 0.07, 0.05, 0.36, 0x2b2d31, 0.5); r(l, 0.53, -0.08, 0.05, 0.22, 0.05, 0x2b2d31, 0.5); });
  icyl(g, x, 0.24, z, 0.04, 0.04, 0.28, 0x9aa1a8, 10); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + rot; ibox(g, x + Math.sin(a) * 0.15, 0.1, z + Math.cos(a) * 0.15, 0.06, 0.05, 0.3, 0x2b2d31, { ry: a }); iput(g, new THREE.SphereGeometry(0.045, 8, 6), 0x1c1d20, x + Math.sin(a) * 0.29, 0.045, z + Math.cos(a) * 0.29); }
}
function kursiKayu(g, x, z, rot, seatC, kaki = 0x55595f) {                    // kursi sekolah berkaki besi; rot 0 = menghadap +z
  const S = Math.sin(rot), C = Math.cos(rot), p = (l, y, q) => [x + C * l + S * q, y, z - S * l + C * q];
  ibox(g, ...p(0, 0.44, 0), 0.5, 0.05, 0.46, seatC, { ry: rot, tajam: true }); ibox(g, ...p(0, 0.86, -0.24), 0.5, 0.3, 0.05, seatC, { ry: rot, rx: -0.1, tajam: true });
  [[-0.21, 0.19], [0.21, 0.19]].forEach(([l, q]) => icyl(g, ...p(l, 0.21, q), 0.022, 0.022, 0.42, kaki, 6)); [[-0.21, -0.21], [0.21, -0.21]].forEach(([l, q]) => icyl(g, ...p(l, 0.45, q), 0.022, 0.022, 0.9, kaki, 6));
}
function meja4(g, x, z, w, d, h, c, kaki = 0x55595f, laci = true) {            // meja berkaki empat
  ibox(g, x, h, z, w, 0.06, d, c); if (laci) ibox(g, x, h - 0.12, z, w - 0.14, 0.14, d - 0.12, mixc(c, 0x5a3a20, 0.25), { tajam: true });
  [-1, 1].forEach((a) => [-1, 1].forEach((b) => icyl(g, x + a * (w / 2 - 0.07), h / 2 - 0.02, z + b * (d / 2 - 0.07), 0.028, 0.028, h - 0.04, kaki, 8)));
}
const ubinHalus = (A, B, W, D) => { const t = canvasTex(256, (x, S) => { const R = seedR(17), c = [A, B, B, A]; for (let i = 0; i < 4; i++) { const px = (i % 2) * S / 2, py = (i >> 1) * S / 2; x.fillStyle = c[i]; x.fillRect(px, py, S / 2, S / 2); for (let k = 0; k < 5; k++) { x.strokeStyle = `rgba(255,255,255,${0.12 + R() * 0.16})`; x.lineWidth = 1 + R() * 3; x.beginPath(); const y = py + R() * S / 2; x.moveTo(px, y); x.bezierCurveTo(px + S / 6, y + (R() - 0.5) * 50, px + S / 3, y + (R() - 0.5) * 50, px + S / 2, y + (R() - 0.5) * 30); x.save(); x.clip(); x.restore(); x.stroke(); } } x.strokeStyle = 'rgba(120,100,70,0.33)'; x.lineWidth = 3; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) x.strokeRect(i * S / 2, j * S / 2, S / 2, S / 2); }); t.repeat.set(W / 2, D / 2); return t; };
// halaman rumput di sekeliling tiap ruangan supaya tidak mengambang di langit
// digambar paling akhir & memakai kedalaman, supaya bagian yang tertutup lantai tidak dihitung dua kali
const padat = (m, y) => { m.material = y < 0 ? new THREE.MeshBasicMaterial({ map: m.material.map, color: 0x8fc678 }) : m.material.clone(); m.material.depthWrite = true; m.renderOrder = y < 0 ? 6 : 5; m.position.y = y; m.receiveShadow = y > 0; return m; };
padat(plane(265, -200, 1095, 200, 0x86c86f, 0), -0.06); padat(plane(-420, 55, -262, 185, 0x86c86f, 0), -0.06);
function halamanRuang(o, D, jalan = true) { if (!jalan) return; padat(plane(o.x - 2.2, o.z + D / 2, o.x + 2.2, o.z + D / 2 + 26, 0xe9dcc0, 0.03), 0.004); [-1, 1].forEach((s) => { for (let i = 0; i < 5; i++) { SB.bushes.push([o.x + s * (3.4 + i * 1.5), 0.3, o.z + D / 2 + 1.1, 0.42]); SB.flowers.push([o.x + s * (3.4 + i * 1.5), 0.6, o.z + D / 2 + 1.3, 0.25]); } }); }
