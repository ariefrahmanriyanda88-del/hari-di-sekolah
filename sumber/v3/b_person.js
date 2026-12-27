// ---------- tokoh (siswa, guru, satpam) ----------
// wajah & rambut: geometri dipakai bersama agar ringan
const FG = {
  eyeW: new THREE.SphereGeometry(0.062, 10, 8), pupil: new THREE.SphereGeometry(0.036, 8, 6),
  brow: new THREE.BoxGeometry(0.12, 0.024, 0.03), mouth: new THREE.BoxGeometry(0.11, 0.022, 0.03),
  smile: new THREE.TorusGeometry(0.06, 0.013, 6, 12, Math.PI), nose: new THREE.SphereGeometry(0.035, 8, 6),
  ring: new THREE.TorusGeometry(0.075, 0.012, 6, 16), bar: new THREE.BoxGeometry(0.08, 0.014, 0.014),
  cheek: new THREE.SphereGeometry(0.035, 8, 6), curl: new THREE.SphereGeometry(0.1, 8, 6),
};
const darker = (c, k = 0.82) => { const o = new THREE.Color(c); o.multiplyScalar(k); return o.getHex(); };
// f: { eye: 0 bulat|1 sipit|2 besar, brow: 0 tipis|1 tebal, mouth: 0 senyum|1 datar|2 lebar, glasses: warna|null }
function addFace(g, head, cz, r, skin, f = {}, s = 1) {
  const fz = (x, y) => cz + Math.sqrt(Math.max(0, r * r - x * x - y * y)) - 0.012;
  const m = (geo, c, x, y, z, sx = 1, sy = 1, sz = 1, rz = 0) => { const o = new THREE.Mesh(geo, mat(c)); o.position.set(x, head + y, z); o.scale.set(sx * s, sy * s, sz * s); o.rotation.z = rz; g.add(o); return o; };
  const ex = 0.13 * s, ey = 0.04 * s, X = f.expr || '', eyS = (f.eye === 1 ? 0.55 : f.eye === 2 ? 1.2 : 1) * (X === 'kaget' ? 1.35 : 1);
  [-1, 1].forEach((k) => {
    if (X === 'senang') { const o = m(FG.smile, 0x2a1d14, k * ex, ey + 0.01 * s, fz(ex, ey) + 0.01, 0.8, 0.8, 1); o.rotation.z = 0; }   // mata tersenyum ^ ^
    else {
      m(FG.eyeW, 0xffffff, k * ex, ey, fz(ex, ey), 1, eyS, 0.6);
      m(FG.pupil, 0x2a1d14, k * ex, ey - 0.005, fz(ex, ey) + 0.025, X === 'kaget' ? 0.8 : 1, eyS * (f.eye === 1 ? 1.1 : 1) * (X === 'kaget' ? 0.8 : 1), 0.6);
    }
    const bt = X === 'sedih' ? k * 0.35 : X === 'marah' ? k * -0.4 : k * -0.12, by = X === 'kaget' ? 0.13 : 0.1;
    m(FG.brow, f.browC ?? 0x2a1d14, k * ex, ey + by * s, fz(ex, ey + by * s), 1, f.brow ? 1.6 : 1, 1, bt);
  });
  m(FG.nose, darker(skin, 0.9), 0, -0.03 * s, fz(0, -0.03 * s) + 0.015);
  const my = -0.13 * s;
  if (X === 'kaget') m(FG.ring, 0x8a3b3b, 0, my, fz(0, my), 0.55, 0.7, 1);
  else if (X === 'sedih') m(FG.smile, 0x8a3b3b, 0, my - 0.02 * s, fz(0, my), 0.9, 0.8, 1);
  else if (f.mouth === 1 && X !== 'senang') m(FG.mouth, 0x8a3b3b, 0, my, fz(0, my));
  else { const o = m(FG.smile, 0x8a3b3b, 0, my + 0.03 * s, fz(0, my), f.mouth === 2 || X === 'senang' ? 1.35 : 1, X === 'senang' ? 1.3 : 1, 1); o.rotation.z = Math.PI; }
  if (f.glasses) { [-1, 1].forEach((k) => m(FG.ring, f.glasses, k * ex, ey, fz(ex, ey) + 0.04)); m(FG.bar, f.glasses, 0, ey + 0.01, fz(0, ey) + 0.03); }
}
// rambut putra: 0 pendek rapi · 1 cepak · 2 belah samping · 3 ikal pendek
function addHair(g, style = 0, c = 0x222222) {
  const m = (geo, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, mat(c)); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; g.add(o); return o; };
  if (style === 1) { m(new THREE.SphereGeometry(0.395, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.6), 0, 2.03, -0.02, 1, 0.85, 1); return; }
  m(new THREE.SphereGeometry(0.405, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.2), 0, 2.0, -0.03);
  if (style === 2) { const o = m(new THREE.BoxGeometry(0.42, 0.1, 0.16), 0.08, 2.29, 0.27); o.rotation.z = -0.25; }
  if (style === 3) [[-0.22, 2.25, 0.18], [0, 2.33, 0.22], [0.22, 2.25, 0.18], [-0.3, 2.15, -0.1], [0.3, 2.15, -0.1], [0, 2.36, -0.05]].forEach(([x, y, z]) => m(FG.curl, x, y, z));
  if (style === 0) m(new THREE.BoxGeometry(0.5, 0.08, 0.12), 0, 2.24, 0.3).rotation.x = 0.4;
}
// ---------- tokoh 3D bersendi (v2) ----------
// Tubuh dibuat lebih manusiawi: badan melengkung, leher, telinga, bahu, siku, lutut, telapak tangan & sepatu.
// Bagian yang tidak bergerak sendiri digabung (bake) jadi satu mesh berwarna-verteks, sehingga tiap tokoh
// hanya ±9 mesh (lebih ringan di HP daripada model lama) dan tokoh yang berpenampilan sama berbagi geometri.
const PMAT = new THREE.MeshLambertMaterial({ vertexColors: true });
const BAKE = new Map();
function bakeMesh(key, build) {
  let geo = BAKE.get(key);
  if (!geo) {
    const tmp = new THREE.Group(); build(tmp); tmp.updateMatrixWorld(true);
    const P = [], N = [], C = [];
    tmp.traverse((m) => {
      if (!m.isMesh) return;
      const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()); g.applyMatrix4(m.matrixWorld);
      const pa = g.attributes.position, na = g.attributes.normal, c = m.material.color;
      for (let i = 0; i < pa.count; i++) { P.push(pa.getX(i), pa.getY(i), pa.getZ(i)); N.push(na.getX(i), na.getY(i), na.getZ(i)); C.push(c.r, c.g, c.b); }
      g.dispose();
    });
    geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    geo.computeBoundingSphere(); BAKE.set(key, geo);
  }
  const mesh = new THREE.Mesh(geo, PMAT); mesh.castShadow = true; return mesh;
}
// bentuk dasar yang dipakai bersama
const PGEO = {
  cap: (r, l) => (PGEO['c' + r + l] ||= new THREE.CapsuleGeometry(r, l, 2, 7)),
  sph: (r, w = 8, h = 6) => (PGEO['s' + r + '_' + w] ||= new THREE.SphereGeometry(r, w, h)),
  lathe: (k, pts, seg = 12) => (PGEO['l' + k] ||= new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg)),
};
function pmesh(parent, geo, c, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, 0, rz); parent.add(m); return m; }
// proporsi manusia (±7 kepala): kepala kecil, kaki panjang. HIP = tinggi pinggul (dipakai pose duduk/naik motor)
const HIP = 1.05, DH = HIP - 0.8, HEAD_Y = 2.1, HEAD_R = 0.2;
const TORSO_PA = [[0.2, 0.98], [0.215, 1.06], [0.205, 1.22], [0.215, 1.38], [0.25, 1.55], [0.265, 1.68], [0.23, 1.78], [0.1, 1.83], [0.07, 1.84]];
const TUNIC_PI = [[0.26, 0.9], [0.235, 1.05], [0.205, 1.22], [0.215, 1.38], [0.24, 1.55], [0.245, 1.68], [0.21, 1.78], [0.09, 1.83], [0.07, 1.84]];
const SKIRT_PI = [[0.33, 0.02], [0.33, 0.06], [0.3, 0.4], [0.26, 0.75], [0.22, 1.0], [0.2, 1.06]];
const PANTS_PA = [[0.205, 0.9], [0.21, 0.98], [0.2, 1.06]];
const hijabPts = (long) => long
  ? [[0.001, 2.345], [0.12, 2.325], [0.2, 2.25], [0.235, 2.1], [0.225, 1.97], [0.21, 1.9], [0.27, 1.82], [0.34, 1.72], [0.39, 1.55], [0.42, 1.3], [0.42, 1.15], [0.38, 1.14]]
  : [[0.001, 2.345], [0.12, 2.325], [0.2, 2.25], [0.235, 2.1], [0.225, 1.97], [0.21, 1.9], [0.27, 1.82], [0.33, 1.72], [0.36, 1.58], [0.37, 1.46], [0.34, 1.45]];
// rambut (bukan peci): tudung rambut mengikuti kepala + poni / belahan / ikal
function addHair2(t, style = 0, c = 0x222222) {
  const R = HEAD_R, Y = HEAD_Y;
  // tudung rambut: hanya bagian atas kepala (garis rambut di atas alis), sedikit lebih rendah di belakang
  const cap = (r, th, y, z, sy, rx) => { const m = pmesh(t, new THREE.SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, th), c, 0, y, z, 0.95, sy, 1.02); m.rotation.x = rx; return m; };
  if (style === 1) { cap(R + 0.008, Math.PI / 1.95, Y + 0.01, -0.005, 1.1, -0.55); return; }               // cepak
  cap(R + 0.016, Math.PI / 1.9, Y + 0.01, -0.01, 1.12, -0.5);
  pmesh(t, PGEO.sph(0.12, 10, 6), c, 0, Y + 0.02, -0.075, 1.5, 1.3, 1.05);                                  // belakang kepala
  if (style === 0) pmesh(t, new THREE.BoxGeometry(0.26, 0.045, 0.07), c, 0.015, Y + 0.165, 0.14, 1, 1, 1, 0.45, -0.1);   // poni rapi
  if (style === 2) pmesh(t, new THREE.BoxGeometry(0.22, 0.055, 0.09), c, 0.05, Y + 0.185, 0.11, 1, 1, 1, 0.4, -0.35);    // belah samping
  if (style === 3) [[-0.1, 0.2, 0.07], [0, 0.235, 0.08], [0.1, 0.2, 0.07], [-0.15, 0.15, -0.04], [0.15, 0.15, -0.04], [0, 0.23, -0.06]].forEach(([x, y, z]) => pmesh(t, PGEO.sph(0.058, 8, 6), c, x, Y + y, z));
}
function makePerson(o = {}) {
  const g = new THREE.Group(); g.model = o;
  g.rotation.order = 'YXZ';
  const shirt = o.shirt ?? 0xffffff, bottom = o.bottom ?? 0x6d6f73, skin = o.skin ?? 0xf0c8a0, sleeve = o.sleeve ?? shirt;
  const shoe = o.shoe ?? (o.putri ? 0x3a2f2a : 0x1f1f22), K = JSON.stringify(o);
  const Y = HEAD_Y, R = HEAD_R;
  // ---- badan + kepala (satu mesh) ----
  const body = bakeMesh('body|' + K, (t) => {
    if (o.putri) {
      pmesh(t, PGEO.lathe('skirt', SKIRT_PI), bottom, 0, 0, 0, 1, 1, 0.8);
      pmesh(t, PGEO.lathe('tunic', TUNIC_PI), shirt, 0, 0, 0, 1, 1, 0.68);
      const hc = o.hijab ?? 0xf4f4f4;
      pmesh(t, PGEO.lathe('hij' + (o.hijabStyle === 1 ? 1 : 0), hijabPts(o.hijabStyle === 1).slice().reverse(), 18), hc, 0, 0, -0.012, 1, 1, 0.88);
      pmesh(t, PGEO.sph(0.162, 14, 10), darker(hc, 0.9), 0, Y, 0.06, 1, 1.12, 0.9);                       // ciput: bingkai wajah
      pmesh(t, PGEO.sph(0.14, 16, 12), skin, 0, Y - 0.005, 0.1, 0.92, 1.12, 0.9);
      if (o.face !== false) addFace(t, Y - 0.005, 0.1, 0.13, skin, o.face, 0.36);
    } else {
      pmesh(t, PGEO.lathe('pants', PANTS_PA.map(([r, y]) => [r + 0.012, y])), bottom, 0, 0, 0, 1, 1, 0.7);                                  // pinggul celana
      pmesh(t, new THREE.CylinderGeometry(0.205, 0.205, 0.04, 12), 0x2a2522, 0, 1.0, 0, 1, 1, 0.71);        // ikat pinggang
      pmesh(t, PGEO.lathe('torso', TORSO_PA), shirt, 0, 0, 0, 1, 1, 0.62);
      pmesh(t, new THREE.TorusGeometry(0.085, 0.025, 4, 12), darker(shirt, 0.9), 0, 1.83, 0.005, 1, 0.8, 1, Math.PI / 2);   // kerah
      if (o.tie !== false) pmesh(t, new THREE.BoxGeometry(0.06, 0.34, 0.025), o.tie ?? 0x7a7d82, 0, 1.6, 0.15, 1, 1, 1, -0.1);
      else for (let k = 0; k < 3; k++) pmesh(t, PGEO.sph(0.014, 4, 3), darker(shirt, 0.7), 0, 1.72 - k * 0.12, 0.152);   // kancing baju koko
      pmesh(t, new THREE.CylinderGeometry(0.07, 0.078, 0.16, 10), skin, 0, 1.88, 0);                        // leher
      pmesh(t, PGEO.sph(R, 16, 12), skin, 0, Y, 0, 0.94, 1.12, 1);                                          // kepala oval
      pmesh(t, PGEO.sph(0.07, 8, 6), skin, 0, Y - 0.13, 0.05, 1.1, 0.7, 1);                                 // dagu & rahang
      [-1, 1].forEach((k) => pmesh(t, PGEO.sph(0.042, 6, 4), darker(skin, 0.95), k * 0.188, Y - 0.01, -0.01, 0.5, 1, 0.8));  // telinga
      if (o.face !== false) addFace(t, Y - 0.01, 0, R * 0.98, skin, o.face, 0.5);
      if (o.peci) { addHair2(t, 1, o.hairC ?? 0x222222); pmesh(t, new THREE.CylinderGeometry(0.19, 0.2, 0.15, 18), o.peci, 0, Y + 0.17, -0.005); }
      else addHair2(t, o.hair ?? 0, o.hairC ?? 0x222222);
    }
  });
  g.add(body); g.bodyMesh = body;
  // ---- tangan: lengan atas (bahu→siku) + lengan bawah & telapak (siku→pergelangan) ----
  // tokoh menghadap +z, jadi tangan KANAN berada di sisi -x (salim, hormat, makan, salam memakai tangan kanan)
  const mkArm = (x) => {
    const a = new THREE.Group(); a.position.set(x, 1.75, 0); g.add(a);
    a.add(bakeMesh(`armU2|${sleeve}|${o.putri ? 1 : 0}`, (t) => { if (!o.putri) pmesh(t, PGEO.sph(0.071), sleeve, 0, -0.02, 0); pmesh(t, PGEO.cap(0.07, 0.29), sleeve, 0, -0.19, 0); }));
    const f = new THREE.Group(); f.position.y = -0.38; a.add(f); a.fore = f;
    f.add(bakeMesh(`armF2|${sleeve}|${skin}`, (t) => {
      pmesh(t, PGEO.cap(0.06, 0.25), sleeve, 0, -0.15, 0);
      pmesh(t, PGEO.sph(0.058), skin, 0, -0.37, 0.005, 0.72, 1.3, 0.55);                    // telapak
      pmesh(t, PGEO.sph(0.022, 6, 4), skin, 0, -0.34, 0.04, 1, 1.4, 1);                    // ibu jari
    }));
    const h = new THREE.Object3D(); h.position.y = -0.38; f.add(h); a.hand = h;
    return a;
  };
  g.armL = mkArm(o.putri ? 0.28 : 0.3); g.armR = mkArm(o.putri ? -0.28 : -0.3);
  // ---- kaki: paha (pinggul→lutut) + betis & sepatu (lutut→lantai) ----
  const mkLeg = (x) => {
    const l = new THREE.Group(); l.position.set(x, HIP, 0); g.add(l);
    if (!o.putri) l.add(bakeMesh(`legU2|${bottom}`, (t) => pmesh(t, PGEO.cap(0.1, 0.38), bottom, 0, -0.25, 0)));
    const s = new THREE.Group(); s.position.y = -0.52; l.add(s); l.shin = s;
    s.add(bakeMesh(`legL2|${o.putri ? 1 : 0}|${bottom}|${shoe}`, (t) => {
      if (!o.putri) pmesh(t, PGEO.cap(0.082, 0.34), bottom, 0, -0.22, 0);
      pmesh(t, PGEO.sph(0.08, 10, 6), shoe, 0, -0.495, 0.045, 0.95, 0.5, 1.7);
    }));
    return l;
  };
  g.legL = mkLeg(o.putri ? 0.1 : 0.11); g.legR = mkLeg(o.putri ? -0.1 : -0.11);
  if (o.bag) g.bag = pmesh(g, new THREE.BoxGeometry(0.36, 0.44, 0.16), o.bag, 0, 1.45, -0.22), g.bag.castShadow = true;
  // sendi otomatis: lutut & siku mengikuti ayunan paha/lengan (semua kode gerak lama tetap berlaku)
  body.onBeforeRender = () => jointTick(g);
  g.anim = null; g.walkT = 0;
  return g;
}
function jointTick(g) {
  for (const l of [g.legL, g.legR]) {
    const t = l.rotation.x;
    l.shin.rotation.x = g.knee ?? (t < -0.85 ? Math.min(1.65, -t) : t > -0.25 ? Math.max(0, t) * 1.15 + Math.abs(t) * 0.12 : 0);
  }
  for (const a of [g.armL, g.armR]) {
    const t = a.rotation.x;
    a.fore.rotation.x = g.elbow ?? (t > -1.3 && t < 0.9 ? -(0.14 + Math.max(0, -t) * 0.4) : -0.05);
    a.fore.rotation.z = (a === g.armR ? g.elbowZ : g.elbowZL) ?? 0;
  }
}
