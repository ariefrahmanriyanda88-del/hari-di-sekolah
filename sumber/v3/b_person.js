// ---------- tokoh (siswa, guru, satpam, warga) ----------
// Gaya tokoh mengikuti film Kampung Lubuk Teduh: kepala bulat telur, mata besar berkilau, alis melengkung,
// pipi merona, rambut pendek rapi, jari lengkap lima, kerudung berbingkai, dan sepatu bersol putih.
const darker = (c, k = 0.82) => { const o = new THREE.Color(c); o.multiplyScalar(k); return o.getHex(); };
const mixc = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex();
const HIP = 0.86, DH = HIP - 0.8, HEAD_Y = 1.88, HEAD_R = 0.335;      // tinggi pinggul, pusat kepala, jari-jari kepala
const HT = 0.36, HB = 0.375;                                           // setengah tinggi kepala: atas & bawah (dagu)

// ---- penggabungan bagian menjadi satu mesh berwarna-verteks (hemat gambar), dengan versi dekat & jauh ----
const PMAT = new THREE.MeshLambertMaterial({ vertexColors: true });
const BAKE = new Map();
let LOWQ = false;                                                       // sedang membuat versi jauh (segmen dikurangi)
function bakeGeo(key, build, hi) {
  key += hi ? '|H' : '|L';
  let geo = BAKE.get(key); if (geo) return geo;
  const tmpG = new THREE.Group(); LOWQ = !hi; build(tmpG, hi); LOWQ = false; tmpG.updateMatrixWorld(true);
  const P = [], N = [], C = [], I = [];
  tmpG.traverse((m) => {
    if (!m.isMesh) return;
    const g = m.geometry.clone(); g.applyMatrix4(m.matrixWorld);
    const pa = g.attributes.position, na = g.attributes.normal, ca = g.attributes.color, c = m.material.color, off = P.length / 3;
    const flip = m.matrixWorld.determinant() < 0;
    for (let i = 0; i < pa.count; i++) {
      P.push(pa.getX(i), pa.getY(i), pa.getZ(i)); N.push(na.getX(i), na.getY(i), na.getZ(i));
      if (ca) C.push(c.r * ca.getX(i), c.g * ca.getY(i), c.b * ca.getZ(i)); else C.push(c.r, c.g, c.b);
    }
    const id = g.index, n = id ? id.count : pa.count;
    for (let i = 0; i < n; i += 3) { const a = off + (id ? id.getX(i) : i), b = off + (id ? id.getX(i + 1) : i + 1), d = off + (id ? id.getX(i + 2) : i + 2); if (flip) I.push(a, d, b); else I.push(a, b, d); }
    g.dispose(); m.geometry.dispose();
  });
  geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  geo.setIndex(I); geo.computeBoundingSphere(); BAKE.set(key, geo); return geo;
}
function lodMesh(g, key, build, nanti) {
  const m = new THREE.Mesh(nanti ? undefined : bakeGeo(key, build, false), PMAT); m.castShadow = true; m.lodKey = key; m.lodBuild = build; g.lod.push(m); return m;
}
const _cp = new THREE.Vector3(), _mp = new THREE.Vector3();
function lodTick(g, cam) {
  const d = _cp.setFromMatrixPosition(cam.matrixWorld).distanceToSquared(_mp.setFromMatrixPosition(g.matrixWorld));
  const hi = d < (g.near ? 256 : 169);
  if (hi === g.near) return; g.near = hi;
  g.lod.forEach((m) => { m.geometry = bakeGeo(m.lodKey, m.lodBuild, hi); });
}
function pmesh(parent, geo, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0, ry = 0) { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz); parent.add(m); return m; }

// ---- bentuk dasar ----
const pSph = (r, hi, w = 18, h = 12) => new THREE.SphereGeometry(r, hi ? w : 8, hi ? h : 6);
// permukaan tertutup mengelilingi sumbu: fn(u 0..1, v 0..1) -> [x, y, z, terang?]
function pGrid(U, V, fn) {
  const P = [], C = [], I = [];
  for (let j = 0; j <= V; j++) for (let i = 0; i < U; i++) { const p = fn(i / U, j / V); P.push(p[0], p[1], p[2]); const k = p[3] ?? 1; C.push(k, p[4] ?? k, p[5] ?? k); }
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * U + i, b = j * U + (i + 1) % U, c = a + U, d = b + U; I.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
// badan putar dari atas ke bawah dengan lipatan kain halus di bagian bawah; pts: [[r, y], ...] urut dari atas
function pCloth(pts, hi, zs = 0.8, folds = 0, amp = 0, seg = 28) {
  const curve = new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))), V = hi ? pts.length * 2 : pts.length;
  return pGrid(hi ? seg : 12, V, (u, v) => {
    const p = curve.getPoint(v), a = u * Math.PI * 2, w = hi && folds ? Math.cos(a * folds) * amp * v * v : 0, r = p.x + w;
    return [Math.sin(a) * r, p.y, Math.cos(a) * r * zs, 1 + (amp ? w / amp * 0.07 : 0)];
  });
}
// ruas lengan/kaki yang mengecil, ujungnya membulat sehingga sendi menyatu mulus
function pLimb(r0, r1, L, hi) {
  const pts = [], n = hi ? 4 : 2;
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; pts.push([Math.max(0.001, Math.sin(a) * r0), Math.cos(a) * r0]); }
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; pts.push([Math.max(0.001, Math.cos(a) * r1), -L - Math.sin(a) * r1]); }
  return pGrid(hi ? 14 : 7, pts.length - 1, (u, v) => { const p = pts[Math.round(v * (pts.length - 1))], a = u * Math.PI * 2; return [Math.sin(a) * p[0], p[1], Math.cos(a) * p[0]]; });
}
// kotak bersudut bulat
function pRound(w, h, d, e = 0.4, U = 20, V = 12) {
  if (LOWQ) { U = 8; V = 4; }
  const s = (x) => Math.sign(x) * Math.pow(Math.abs(x), e);
  return pGrid(U, V, (u, v) => { const a = u * Math.PI * 2, t = Math.max(0.001, Math.min(Math.PI - 0.001, v * Math.PI)); return [w / 2 * s(Math.sin(t)) * s(Math.sin(a)), h / 2 * s(Math.cos(t)), d / 2 * s(Math.sin(t)) * s(Math.cos(a))]; });
}

// ---- kepala bulat telur: lebar di atas, mengecil ke dagu ----
const headTaper = (ny) => (ny < 0 ? 1 - 0.2 * Math.pow(-ny, 1.4) : 1);
function headAt(ny, a, k = 1) { const r = HEAD_R * Math.sqrt(Math.max(0, 1 - ny * ny)) * headTaper(ny) * k; return [Math.sin(a) * r, ny * (ny > 0 ? HT : HB) * k, Math.cos(a) * r * 0.97]; }
const headGeo = (hi) => pGrid(hi ? 40 : 14, hi ? 26 : 9, (u, v) => {
  const p = headAt(Math.cos(Math.max(0.001, Math.min(Math.PI - 0.001, v * Math.PI))), u * Math.PI * 2);
  const b = p[2] > 0 ? Math.exp(-(((Math.abs(p[0]) - 0.205) / 0.062) ** 2) - ((p[1] + 0.115) / 0.05) ** 2) : 0;      // rona pipi lembut
  return [...p, 1 + 0.03 * b, 1 - 0.2 * b, 1 - 0.24 * b];
});
function faceZ(x, y) { const ny = y / (y > 0 ? HT : HB), r = HEAD_R * Math.sqrt(Math.max(0, 1 - ny * ny)) * headTaper(ny); return Math.sqrt(Math.max(0, r * r - x * x)) * 0.97; }
// tempel bagian wajah mengikuti lengkung kepala
function onFace(t, geo, c, x, y, off = 0, sx = 1, sy = 1, sz = 1, rz = 0) {
  const e = 0.004, z = faceZ(x, y), n = new THREE.Vector3(-(faceZ(x + e, y) - faceZ(x - e, y)) / (2 * e), -(faceZ(x, y + e) - faceZ(x, y - e)) / (2 * e), 1).normalize();
  const h = new THREE.Group(); h.position.set(x + n.x * off, HEAD_Y + y + n.y * off, z + n.z * off); h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); t.add(h);
  return pmesh(h, geo, c, 0, 0, 0, sx, sy, sz, 0, rz);
}
const pArc = (r, w, arc, hi, up = true) => { const g = new THREE.TorusGeometry(r, w, hi ? 6 : 3, hi ? 14 : 5, arc); g.rotateZ((up ? Math.PI / 2 : -Math.PI / 2) - arc / 2); return g; };
// f: { eye: 0 bulat|1 sipit|2 besar, brow: 0 tipis|1 tebal, mouth: 0 senyum|1 kalem|2 ceria, glasses: warna|null, expr }
function addFace(t, skin, f = {}, putri, hi) {
  const X = f.expr || '', ex = 0.128, ey = 0.0, ink = 0x2a1a12;
  const k = (f.eye === 1 ? 0.74 : f.eye === 2 ? 1.1 : 0.97) * (X === 'kaget' ? 1.12 : 1);
  [-1, 1].forEach((s) => {
    if (X === 'senang') onFace(t, pArc(0.058, 0.012, 2.5, hi), ink, s * ex, ey - 0.03, 0.006);                 // mata tersenyum
    else {
      onFace(t, pSph(0.07, hi, 16, 10), 0xffffff, s * ex, ey, 0, 1, 1.22 * k, 0.34);
      onFace(t, pSph(0.048, hi, 14, 8), 0x5a3018, s * ex * 0.95, ey - 0.006, 0.017, 1, Math.min(1.1, 1.1 * k), 0.3);  // iris cokelat
      onFace(t, pSph(0.03, hi, 12, 8), 0x120b08, s * ex * 0.95, ey - 0.006, 0.026, 1, Math.min(1.1, 1.1 * k), 0.3);
      if (hi) {
        onFace(t, pSph(0.013, hi, 8, 6), 0xffffff, s * ex * 0.95 + 0.017, ey + 0.02 * k, 0.035, 1, 1, 0.4);     // kilau mata
        onFace(t, pArc(0.073, 0.009, 2.5, hi), ink, s * ex, ey + 0.001, 0.013, 1, 1.22 * k, 1);                // garis kelopak
        if (putri) onFace(t, pSph(0.012, hi, 6, 4), ink, s * (ex + 0.074), ey + 0.034 * k, 0.012, 1.9, 0.7, 0.7, s * 0.5);   // bulu mata
      }
    }
    const tilt = X === 'sedih' ? s * -0.38 : X === 'marah' ? s * 0.42 : s * -0.06, by = 0.128 + (X === 'kaget' ? 0.035 : 0) + (f.eye === 1 ? -0.015 : 0);
    onFace(t, pArc(0.085, f.brow ? 0.016 : 0.011, 1.5, hi), f.browC ?? ink, s * (ex + 0.004), ey + by - 0.062, 0.006, 1, 0.8, 0.8, tilt);
  });
  onFace(t, pSph(0.04, hi, 12, 8), mixc(skin, 0xc0552e, 0.16), 0, -0.078, 0.008, 1.08, 0.86, 0.85);                       // hidung
  const lip = 0x8a2f2b, my = -0.19;
  if (X === 'kaget') onFace(t, pSph(0.036, hi, 12, 8), 0x5a1c1c, 0, my, 0.002, 0.85, 1.15, 0.2);
  else if (X === 'sedih') onFace(t, pArc(0.05, 0.009, 1.9, hi), lip, 0, my - 0.05, 0.004);
  else if (f.mouth === 2 || X === 'senang') {
    const m = new THREE.CircleGeometry(0.066, hi ? 16 : 6, Math.PI, Math.PI); onFace(t, m, 0x7a2024, 0, my + 0.022, 0.012, 1, 0.85, 1);
    if (hi) { onFace(t, new THREE.PlaneGeometry(0.1, 0.017), 0xffffff, 0, my + 0.012, 0.0165); onFace(t, pArc(0.066, 0.006, Math.PI, hi, false), lip, 0, my + 0.022, 0.012, 1, 0.85, 1); }
  } else onFace(t, pArc(0.062, 0.009, f.mouth === 1 ? 1.0 : 1.75, hi, false), lip, 0, my + 0.05, 0.004);
  if (f.glasses) {
    [-1, 1].forEach((s) => onFace(t, new THREE.TorusGeometry(0.098, 0.009, hi ? 6 : 3, hi ? 24 : 8), f.glasses, s * ex, ey - 0.004, 0.036));
    onFace(t, new THREE.BoxGeometry(0.06, 0.012, 0.012), f.glasses, 0, ey + 0.012, 0.03);
  }
}

// ---- rambut pendek anak sekolah: 0 pendek rapi · 1 cepak · 2 belah samping · 3 ikal pendek ----
// Rambut dibuat sebagai lapisan yang tumbuh mengikuti kepala, dengan garis dahi, cambang, lekuk telinga, dan tengkuk.
const HAIRLINE = [[0, 0.5], [38, 0.5], [54, 0.4], [66, 0.12], [75, -0.06], [84, 0.18], [100, 0.18], [111, -0.16], [135, -0.38], [180, -0.44]];
function hairEnd(deg) { for (let i = 1; i < HAIRLINE.length; i++) if (deg <= HAIRLINE[i][0]) { const [a, p] = HAIRLINE[i - 1], [b, q] = HAIRLINE[i]; let k = (deg - a) / (b - a); k = k * k * (3 - 2 * k); return p + (q - p) * k; } return -0.44; }
function hairGeo(style, hi) {
  const U = hi ? 60 : 16, V = hi ? 16 : 6, side = style === 2 ? 0.95 : 0.6;                // arah belahan
  return pGrid(U, V, (u, v) => {
    let a = u * Math.PI * 2; if (a > Math.PI) a -= Math.PI * 2;                               // 0 = depan
    const deg = Math.abs(a) * 180 / Math.PI, front = Math.exp(-(a * a) / 0.75);
    let end = hairEnd(deg);
    if (style === 0) end += front * (0.05 * Math.sin(a * 2.2) + (hi ? 0.022 * Math.sin(a * 13) : 0));
    if (style === 2) end += front * (0.13 * Math.sin((a - 0.25) * 1.9) + 0.02);
    if (style === 3 && hi) end += 0.025 * Math.sin(a * 17);
    if (style === 1) end += front * 0.06;
    const vv = v < 0.9 ? v / 0.9 * 0.96 : 0.96 + (v - 0.9) / 0.1 * 0.04, th = Math.max(0.001, vv * Math.acos(Math.max(-0.99, Math.min(0.99, end)))), ny = Math.cos(th);
    const top = Math.max(0, ny), edge = Math.sqrt(Math.max(0, 1 - Math.pow(vv, 14)));
    let t, k = 1;
    if (style === 1) t = 0.013 + 0.012 * top;
    else if (style === 3) { const b = Math.sin(a * 11 + Math.sin(th * 7) * 1.2) * Math.sin(th * 13 + a * 2); t = 0.03 + 0.03 * top + (hi ? 0.013 * b * Math.min(1, th * 1.5) : 0); k = 1 + 0.35 * b; }
    else {
      const flow = Math.sin(style === 2 ? (a - side) * 9 + th * 5 : a * 14 + th * 3), part = style === 2 ? Math.exp(-Math.pow((a - side) / 0.09, 2)) * (th > 0.25 ? 1 : th * 4) * front ** 0.2 : 0;
      t = 0.02 + 0.034 * top + 0.03 * front * vv + (hi ? 0.006 * flow * Math.min(1, th * 1.4) : 0) - 0.03 * part; k = 1 + 0.3 * flow * Math.min(1, th);
    }
    const p = headAt(ny, a), L = Math.hypot(...p), q = (t * edge + 0.001) / L;
    return [p[0] * (1 + q), HEAD_Y + p[1] * (1 + q), p[2] * (1 + q), k];
  });
}
// kerudung: menutup kepala dengan bingkai bulat di wajah, lalu menjuntai menutup dada dan bahu
function addHijab(t, c, long, hi) {
  const rim = (b) => { const up = Math.cos(b); return 0.86 + (up > 0 ? -0.1 * up * up : -0.36 * up * up * -1) + 0.02 * Math.cos(2 * b); };
  const at = (al, b, k) => { const s = Math.sin(al), y = s * Math.cos(b), tx = headTaper(y); return [HEAD_R * k * s * Math.sin(b) * tx, HEAD_Y + y * (y > 0 ? HT : HB) * k, HEAD_R * k * Math.cos(al) * 0.98 - 0.012]; };
  pmesh(t, pGrid(hi ? 30 : 12, hi ? 14 : 6, (u, v) => { const b = -u * Math.PI * 2, a0 = rim(b); return at(a0 + (Math.PI - 0.001 - a0) * v, b, 1.1); }), c);
  const pts = []; for (let i = 0; i < 24; i++) { const b = i / 24 * Math.PI * 2; pts.push(new THREE.Vector3(...at(rim(b), b, 1.085))); }
  pmesh(t, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), hi ? 40 : 14, 0.027, hi ? 8 : 4, true), darker(c, 0.93));
  pmesh(t, pCloth(long ? [[0.2, 1.68], [0.215, 1.56], [0.27, 1.48], [0.35, 1.38], [0.385, 1.2], [0.4, 1.0], [0.41, 0.84]] : [[0.2, 1.68], [0.215, 1.56], [0.27, 1.48], [0.345, 1.38], [0.37, 1.25], [0.375, 1.12]], hi, 0.84, 9, 0.016, 36), c, 0, 0, 0.012);
}
function addFist(t, skin, y, s, hi) {                                                       // tangan menggenggam (stang motor)
  if (!hi) { pmesh(t, pSph(0.06, false), skin, 0, y - 0.05, 0.005); return; }
  pmesh(t, pRound(0.062, 0.085, 0.1, 0.7, 12, 8), skin, 0, y - 0.03, -0.004);
  [-0.036, -0.012, 0.012, 0.036].forEach((x) => { pmesh(t, pLimb(0.0145, 0.014, 0.034, true), skin, x, y - 0.052, 0.036, 1, 1, 1, 0.25); pmesh(t, pLimb(0.014, 0.0135, 0.03, true), skin, x, y - 0.092, 0.03, 1, 1, 1, 1.35); });
  pmesh(t, pLimb(0.016, 0.014, 0.045, true), skin, s * -0.04, y - 0.045, -0.03, 1, 1, 1, 0.5, s * -0.35);
}
function addHand(t, skin, y, s, hi) {                                                       // telapak + lima jari yang terpisah (terlihat juga dari jauh)
  const J = [[-0.041, 0.05, 0.0135], [-0.0145, 0.062, 0.015], [0.0125, 0.066, 0.0152], [0.039, 0.058, 0.015]];
  if (!hi) {
    pmesh(t, new THREE.BoxGeometry(0.042, 0.085, 0.1), skin, 0, y - 0.045, 0);
    J.forEach(([z, L, r]) => pmesh(t, new THREE.BoxGeometry(r * 1.9, L + 0.02, r * 1.6), skin, s * -0.004, y - 0.085 - L / 2, z * 1.12, 1, 1, 1, z * -2.6));
    pmesh(t, new THREE.BoxGeometry(0.03, 0.065, 0.026), skin, s * -0.012, y - 0.055, 0.066, 1, 1, 1, -0.8); return;
  }
  pmesh(t, pRound(0.054, 0.1, 0.112, 0.6, 14, 8), skin, 0, y - 0.045, 0);
  J.forEach(([z, L, r]) => pmesh(t, pLimb(r, r * 0.86, L, true), skin, s * -0.003, y - 0.086, z, 1, 1, 1, z * -2.6, s * -0.1));
  pmesh(t, pLimb(0.0185, 0.0148, 0.05, true), skin, s * -0.012, y - 0.034, 0.05, 1, 1, 1, -0.85, s * -0.25);
}
// kaki tanpa sepatu: putra bertelanjang kaki (lima jari), putri memakai kaus kaki. s = sisi kaki, jempol di sisi dalam
function addFoot(t, c, s, hi, kaus) {
  if (kaus) {
    pmesh(t, hi ? pRound(0.118, 0.1, 0.262, 0.62, 16, 8) : new THREE.BoxGeometry(0.105, 0.08, 0.24), c, 0, -0.41, 0.045);
    pmesh(t, new THREE.CylinderGeometry(0.05, 0.052, 0.07, hi ? 12 : 6), c, 0, -0.35, -0.02); return;
  }
  pmesh(t, new THREE.CylinderGeometry(0.043, 0.05, 0.08, hi ? 12 : 6), c, 0, -0.375, -0.02);
  pmesh(t, hi ? pRound(0.1, 0.082, 0.2, 0.6, 16, 8) : new THREE.BoxGeometry(0.088, 0.062, 0.18), c, 0, -0.42, 0.018);
  pmesh(t, hi ? pRound(0.122, 0.056, 0.115, 0.6, 14, 8) : new THREE.BoxGeometry(0.114, 0.044, 0.09), c, s * 0.003, -0.432, 0.088);
  [[-0.047, 0.158, 0.021], [-0.0185, 0.163, 0.0148], [0.0065, 0.156, 0.0138], [0.029, 0.145, 0.0128], [0.05, 0.131, 0.0118]].forEach(([x, z, r]) => {
    if (!hi) return pmesh(t, new THREE.BoxGeometry(r * 1.55, r * 1.7, 0.055), c, s * x, -0.44, z - 0.004);
    pmesh(t, pSph(r, true, 10, 8), c, s * x, -0.458 + r, z, 1, 0.95, 1.6); pmesh(t, pSph(r * 0.62, true, 8, 6), mixc(c, 0xffe9e0, 0.55), s * x, -0.458 + r * 1.62, z + r * 0.75, 1, 0.45, 1);   // jari + kuku
  });
}
function makePerson(o = {}) {
  const g = new THREE.Group(); g.model = o; g.rotation.order = 'YXZ'; g.lod = []; g.near = false;
  const shirt = o.shirt ?? 0xffffff, bottom = o.bottom ?? 0x6d6f73, skin = o.skin ?? 0xe0a878, sleeve = o.sleeve ?? shirt, putri = !!o.putri;
  const shoe = o.shoe ?? (putri ? 0x4a3a34 : 0x222226), koko = o.tie === false, K = JSON.stringify({ ...o, bag: 0 });
  // ---- badan + kepala ----
  const body = lodMesh(g, 'badan|' + K, (t, hi) => {
    pmesh(t, headGeo(hi), skin, 0, HEAD_Y, 0);
    if (o.face !== false) addFace(t, skin, o.face, putri, hi);
    pmesh(t, new THREE.CylinderGeometry(0.095, 0.105, 0.16, hi ? 14 : 7), darker(skin, 0.95), 0, 1.5, 0);
    if (putri) {
      pmesh(t, pCloth([[0.09, 1.5], [0.2, 1.46], [0.245, 1.38], [0.235, 1.22], [0.215, 1.05], [0.235, 0.9], [0.27, 0.74]], hi, 0.78, 8, 0.008), shirt);
      addHijab(t, o.hijab ?? 0xf4f4f4, o.hijabStyle === 1, hi);
    } else {
      pmesh(t, pCloth([[0.1, 1.5], [0.2, 1.465], [0.248, 1.38], [0.245, 1.25], [0.228, 1.1], [0.222, 0.98], [0.226, koko ? 0.74 : 0.9]], hi, 0.76), shirt);
      pmesh(t, pCloth([[0.2, 0.95], [koko ? 0.2 : 0.219, 0.88], [koko ? 0.198 : 0.214, 0.82], [0.13, 0.775], [0.01, 0.765]], hi, 0.76), bottom);        // pinggul celana
      const fz = 0.182;
      if (koko) {
        pmesh(t, new THREE.CylinderGeometry(0.112, 0.122, 0.06, hi ? 18 : 8, 1), darker(shirt, 1.12), 0, 1.505, 0.004);    // kerah koko
        pmesh(t, new THREE.BoxGeometry(0.06, 0.34, 0.012), darker(shirt, 1.14), 0, 1.27, fz, 1, 1, 1, -0.02);
        if (hi) for (let k = 0; k < 4; k++) pmesh(t, pSph(0.012, true, 8, 6), 0xf0ead8, 0, 1.4 - k * 0.085, fz + 0.01);
      } else {
        pmesh(t, new THREE.CylinderGeometry(0.21, 0.226, 0.045, hi ? 24 : 10, 1, true), 0x241f1c, 0, 0.92, 0, 1.1, 1, 0.85);   // ikat pinggang
        pmesh(t, new THREE.CylinderGeometry(0.108, 0.13, 0.055, hi ? 18 : 8, 1), darker(shirt, 0.97), 0, 1.5, 0.004);
        if (hi) {
          [-1, 1].forEach((s) => pmesh(t, pRound(0.1, 0.06, 0.018, 0.5, 12, 6), darker(shirt, 0.96), s * 0.062, 1.468, 0.14, 1, 1, 1, -0.55, s * 0.5));   // daun kerah
          pmesh(t, pRound(0.055, 0.03, 0.02, 0.4, 12, 6), 0xc9b36a, 0, 0.92, fz);                                        // gesper
          pmesh(t, pRound(0.095, 0.1, 0.014, 0.3, 12, 6), darker(shirt, 0.93), 0.105, 1.27, 0.165, 1, 1, 1, -0.03, 0, 0.42);  // saku
        }
        const tie = o.tie ?? 0x74777d;
        pmesh(t, pRound(0.05, 0.045, 0.035, 0.6, 10, 6), darker(tie, 0.85), 0, 1.452, 0.16);
        pmesh(t, new THREE.CylinderGeometry(0.024, 0.043, 0.3, 4, 1), tie, 0, 1.285, fz + 0.006, 1, 1, 0.3, -0.05, 0, Math.PI / 4);
        pmesh(t, new THREE.ConeGeometry(0.043, 0.05, 4), tie, 0, 1.11, fz + 0.014, 1, 1, 0.3, Math.PI, 0, Math.PI / 4);
      }
      [-1, 1].forEach((s) => { pmesh(t, pSph(0.062, hi, 14, 10), skin, s * 0.325, HEAD_Y - 0.03, -0.01, 0.5, 1.15, 0.85); if (hi) pmesh(t, pSph(0.04, hi, 10, 8), darker(skin, 0.82), s * 0.342, HEAD_Y - 0.03, 0.004, 0.42, 1.1, 0.8); });
      pmesh(t, hairGeo(o.peci ? 1 : (o.hair ?? 0), hi), o.hairC ?? 0x222222);
      if (o.peci) {
        pmesh(t, new THREE.CylinderGeometry(0.292, 0.318, 0.21, hi ? 30 : 12), o.peci, 0, HEAD_Y + 0.275, -0.012, 1, 1, 1.02, -0.05);
        if (hi) [[0.29, 0.378], [0.318, 0.172]].forEach(([r, y]) => pmesh(t, new THREE.TorusGeometry(r, 0.007, 6, 30), darker(o.peci, 0.8), 0, HEAD_Y + y, -0.012 - (y - 0.275) * 0.05, 1, 1.02, 1, Math.PI / 2 - 0.05));
      }
    }
  });
  g.add(body); g.bodyMesh = body;
  // ---- tangan: lengan atas (bahu→siku) + lengan bawah & telapak (siku→jari) ----
  // tokoh menghadap +z, jadi tangan KANAN berada di sisi -x (salim, hormat, makan, salam memakai tangan kanan)
  const mkArm = (s) => {
    const a = new THREE.Group(); a.position.set(s * (putri ? 0.225 : 0.232), 1.385, 0); g.add(a);
    const u = new THREE.Group(); u.rotation.z = s * 0.13; a.add(u);
    u.add(lodMesh(g, `lenganA|${sleeve}`, (t, hi) => pmesh(t, pLimb(0.08, 0.066, 0.28, hi), sleeve)));
    const f = new THREE.Group(); f.position.y = -0.28; u.add(f); a.fore = f;
    const lower = (fist) => (t, hi) => {
      pmesh(t, pLimb(0.066, 0.05, 0.19, hi), sleeve);
      pmesh(t, new THREE.CylinderGeometry(0.056, 0.058, 0.04, hi ? 14 : 7), darker(sleeve, 0.94), 0, -0.2, 0);              // manset
      pmesh(t, new THREE.CylinderGeometry(0.036, 0.036, 0.06, hi ? 10 : 5), skin, 0, -0.235, 0);
      (fist ? addFist : addHand)(t, skin, -0.245, s, hi);
    }, key = `lenganB|${sleeve}|${skin}|${s}`, fm = lodMesh(g, key, lower(false)); f.add(fm);
    a.genggam = (on) => { fm.lodKey = key + (on ? '|genggam' : ''); fm.lodBuild = lower(on); fm.geometry = bakeGeo(fm.lodKey, fm.lodBuild, g.near); };
    const h = new THREE.Object3D(); h.position.y = -0.31; f.add(h); a.hand = h; return a;
  };
  g.armL = mkArm(1); g.armR = mkArm(-1);
  // ---- kaki: paha (pinggul→lutut) + betis & sepatu (lutut→lantai) ----
  const mkLeg = (s) => {
    const l = new THREE.Group(); l.position.set(s * (putri ? 0.085 : 0.105), HIP, 0); g.add(l);
    const d = new THREE.Group(); l.add(d); l.damp = d;
    if (!putri) d.add(lodMesh(g, `paha|${bottom}`, (t, hi) => pmesh(t, pLimb(0.112, 0.09, 0.38, hi), bottom)));
    const c = new THREE.Group(); c.position.y = -0.4; d.add(c); l.shin = c;
    l.kaki = lodMesh(g, '', null, true); c.add(l.kaki);
    return l;
  };
  g.legL = mkLeg(1); g.legR = mkLeg(-1);
  // betis + alas kaki; g.lepasSepatu(true) dipakai saat sholat di masjid
  g.lepasSepatu = (lepas, polos) => {                               // polos: kaus kaki pun dilepas (saat berwudhu)
    const st = lepas ? (putri && !polos ? 'kaus' : 'polos') : 'sepatu'; if (g.alas === st) return; g.alas = st; g.tanpaSepatu = !!lepas;
    [[g.legL, 1], [g.legR, -1]].forEach(([l, s]) => {
      const build = (t, hi) => {
        if (!putri) { pmesh(t, pLimb(0.09, 0.075, 0.3, hi), bottom); pmesh(t, new THREE.CylinderGeometry(0.08, 0.086, 0.06, hi ? 14 : 7), bottom, 0, lepas ? -0.325 : -0.35, 0); }
        else pmesh(t, new THREE.CylinderGeometry(0.045, 0.045, 0.2, 8), st === 'polos' ? skin : 0xf2ece4, 0, -0.33, 0);
        if (lepas) return addFoot(t, st === 'kaus' ? 0xf2ece4 : skin, s, hi, st === 'kaus');
        pmesh(t, hi ? pRound(0.135, 0.115, 0.27, 0.62, 16, 8) : pSph(0.1, false), shoe, 0, -0.395, 0.045, hi ? 1 : 0.68, hi ? 1 : 0.6, (hi ? 1 : 1.35) * 0.95);
        pmesh(t, hi ? pRound(0.145, 0.035, 0.285, 0.5, 16, 6) : new THREE.BoxGeometry(0.135, 0.03, 0.27), 0xf6f6f2, 0, -0.442, 0.045);    // sol putih
      };
      const key = `betis|${putri ? 1 : 0}|${bottom}|${st}|${lepas ? skin + '|' + s : shoe}`;
      l.kaki.lodKey = key; l.kaki.lodBuild = build; l.kaki.geometry = bakeGeo(key, build, g.near);
    });
  };
  g.lepasSepatu(false);
  if (putri) {      // rok panjang: bentuk berdiri, duduk di kursi, dan bersimpuh (sujud memakai bentuk duduk yang diputar)
    const r = new THREE.Group(); r.position.y = HIP; g.add(r); g.skirt = r;
    const S = [
      (t, hi) => pmesh(t, pCloth([[0.13, 0.12], [0.2, 0.02], [0.24, -0.2], [0.265, -0.5], [0.285, -0.79]], hi, 0.84, 9, 0.016, 32), bottom),
      (t, hi) => { pmesh(t, hi ? pRound(0.46, 0.27, 0.62, 0.62, 24, 12) : pRound(0.46, 0.27, 0.62, 0.62, 10, 6), bottom, 0, 0.0, 0.17); pmesh(t, pCloth([[0.19, 0.06], [0.2, -0.1], [0.215, -0.25], [0.23, -0.4]], hi, 0.62, 7, 0.012, 24), bottom, 0, 0, 0.36); },
      (t, hi) => pmesh(t, hi ? pRound(0.56, 0.34, 0.72, 0.7, 24, 12) : pRound(0.56, 0.34, 0.72, 0.7, 10, 6), bottom, 0, -0.06, 0.13),
    ].map((b, i) => { const m = lodMesh(g, `rok${i}|${bottom}`, b); m.visible = i === 0; r.add(m); return m; });
    r.shapes = S; r.cur = 0;
  }
  if (o.bag) {
    g.bag = pmesh(g, BAGGEO(), o.bag, 0, 1.17, putri ? -0.37 : -0.27); g.bag.castShadow = true;
  }
  // sendi otomatis: lutut & siku mengikuti ayunan paha/lengan (semua kode gerak lama tetap berlaku)
  body.onBeforeRender = (r, s, cam) => { jointTick(g); lodTick(g, cam); };
  g.anim = null; g.walkT = 0;
  return g;
}
let bagGeo = null;
const BAGGEO = () => (bagGeo ||= pRound(0.36, 0.44, 0.18, 0.45, 20, 12));
// kedua tangan menggenggam titik (y, z) relatif terhadap tokoh; siku dihitung dari panjang lengan (dua ruas)
function pegangStang(g, y, z) {
  const A = 0.28, B = 0.3, dy = 1.385 - y, d = Math.min(A + B - 0.005, Math.hypot(dy, z) / Math.cos(0.13));
  const f = Math.acos((d * d - A * A - B * B) / (2 * A * B)), t = -(Math.atan2(z, dy) - Math.atan2(B * Math.sin(f), A + B * Math.cos(f)));
  for (const a of [g.armL, g.armR]) { a.rotation.set(t, 0, 0); a.genggam(true); } g.elbow = -f; g.elbowT = t; g.elbowZ = g.elbowZL = undefined; g.pegang = true;
}
// g.knee / g.elbow: tekukan khusus dari pose; otomatis lepas bila kaki/lengan sudah digerakkan kode lain
function jointTick(g) {
  const lt = g.legL.rotation.x, held = g.knee !== undefined && (g.kneeT === undefined || Math.abs(lt - g.kneeT) < 0.01);
  let kn = 0;
  for (const l of [g.legL, g.legR]) {
    const t = l.rotation.x, sit = t < -0.85;
    l.shin.rotation.x = kn = held ? g.knee : sit ? Math.min(1.65, -t) : t > -0.25 ? Math.max(0, t) * 1.15 + Math.abs(t) * 0.12 : 0;
    if (g.skirt) l.damp.rotation.x = held || sit ? 0 : -0.55 * t;
  }
  if (g.skirt) {
    const m = (g.legL.rotation.x + g.legR.rotation.x) / 2, k = held ? (kn > 2 ? 2 : kn > 0.9 ? 1 : 0) : m < -0.85 ? 1 : 0;
    if (k !== g.skirt.cur) { g.skirt.shapes.forEach((s, i) => (s.visible = i === k)); g.skirt.cur = k; }
    g.skirt.rotation.x = k ? m + Math.PI / 2 : m;
  }
  const eh = g.elbow !== undefined && (g.elbowT === undefined || Math.abs(g.armR.rotation.x - g.elbowT) < 0.01);
  if (g.pegang && !eh) { g.pegang = false; g.armL.genggam(false); g.armR.genggam(false); }
  for (const a of [g.armL, g.armR]) {
    const t = a.rotation.x, me = eh && (a === g.armR || g.elbowT !== undefined);
    a.fore.rotation.x = me ? g.elbow : t > -1.3 && t < 0.9 ? -(0.16 + Math.max(0, -t) * 0.4) : -0.05;
    a.fore.rotation.z = a === g.armR ? (g.elbowZ ?? 0) : (g.elbowZL ?? 0);
  }
}
