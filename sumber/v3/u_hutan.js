// =====================================================================
//  🌲 JELAJAH HUTAN: berjalan bebas di hutan 3D (kamera dari belakang),
//  mencari Batu Ilmu. Di tiap batu ada soal; jawabannya dipilih dengan
//  bermain: melewati gapura, membuka peti, atau melompat ke jamur.
//  Setiap soal hanya sekali. Setelah semua soal, Gerbang Ilmu terbuka.
// =====================================================================
const HTN = new THREE.Vector3(1500, 0, -700), HUTB = 64;
let hutan = null, hpart = [];
const hutG = new THREE.Group(); hutG.position.copy(HTN); hutG.visible = false; scene.add(hutG);
const HUT_TEMA = [
  { n: 'Hutan Pagi', sky: 0xbfe6f2, near: 42, far: 125, daun: [0x4fae4a, 0x5cb850, 0x429a48, 0x6abf4f], rumput: '#6fb657', rumput2: '#5fa64b', tanah: '#c9a873' },
  { n: 'Hutan Senja', sky: 0xffd3a1, near: 38, far: 118, daun: [0x7fa544, 0xc98b35, 0x5f9a48, 0xd9a441], rumput: '#94b257', rumput2: '#84a34b', tanah: '#c79a66' },
  { n: 'Hutan Berkabut', sky: 0xd6e6e2, near: 24, far: 88, daun: [0x3f8f58, 0x4f9f63, 0x357f52, 0x5fae74], rumput: '#62a25c', rumput2: '#549351', tanah: '#b79a72' },
];
const HUT_POS = [[-24, 36], [22, 27], [-30, -6], [27, -10], [-6, -30], [34, -38]], HUT_AWAL = [0, 54], HUT_GERBANG = [6, -55];
const HUT_WARNA = [0xe0503e, 0x3b7dd8, 0xe8a51c, 0x2f9a5c], HUT_CSS = ['#d8452f', '#2f6fc9', '#b97c05', '#258350'], HURUF = ['A', 'B', 'C', 'D'];
const sungaiZ = (x) => 10 + Math.sin(x / 11) * 3.4, JEMBATAN = [-9, 30];
const hadd = (m) => { hutG.add(m); hpart.push(m); return m; };
const hlabel = (t, x, y, z, s = 0.7, acc = false) => { const l = label(t, 0, 0, 0, s, acc); scene.remove(l); const i = sceneLabels.indexOf(l); if (i >= 0) sceneLabels.splice(i, 1); l.position.set(x, y, z); return l; };
const pendek = (t, n = 20) => (t.length > n ? t.slice(0, n - 1).trim() + '…' : t);
function hutInst(geo, material, list, set, shadow = true) {
  if (!list.length) return; const m = new THREE.InstancedMesh(geo, material, list.length), q = new THREE.Object3D(), c = new THREE.Color();
  list.forEach((e, i) => { q.rotation.set(0, 0, 0); q.scale.set(1, 1, 1); set(e, q, c, i); q.updateMatrix(); m.setMatrixAt(i, q.matrix); m.setColorAt(i, c); });
  m.castShadow = shadow; m.receiveShadow = true; m.computeBoundingSphere(); hadd(m);
}
const HG = {}; const hgeo = (k, f) => (HG[k] ||= f());
const pinusGeo = () => hgeo('pinus', () => bakeGeo('pinus', (t) => { [[1.75, 2.3, 0], [1.4, 2.1, 1.25], [1.02, 1.9, 2.4], [0.6, 1.5, 3.4]].forEach(([r, h, y], i) => pmesh(t, new THREE.ConeGeometry(r, h, 9), [0xd8d8d8, 0xe4e4e4, 0xf0f0f0, 0xffffff][i], 0, y, 0)); }, true));
function rusa() {                                                         // rusa kecil penghuni hutan
  const g = new THREE.Group(), C = 0xb98150;
  const m = new THREE.Mesh(hgeo('rusa', () => bakeGeo('rusa', (t) => {
    pmesh(t, pRound(0.46, 0.5, 1.05, 0.7, 14, 8), C, 0, 0.98, 0); pmesh(t, pRound(0.22, 0.6, 0.24, 0.7, 10, 8), C, 0, 1.38, 0.5, 1, 1, 1, 0.35);
    pmesh(t, pRound(0.25, 0.27, 0.42, 0.7, 12, 8), C, 0, 1.72, 0.7); pmesh(t, pSph(0.055, true, 8, 6), 0x2a211c, 0, 1.69, 0.92);
    [-1, 1].forEach((s) => { pmesh(t, pSph(0.035, true, 8, 6), 0x1c1613, s * 0.11, 1.78, 0.82); pmesh(t, pRound(0.07, 0.22, 0.05, 0.7, 8, 6), C, s * 0.15, 1.93, 0.58, 1, 1, 1, 0, 0, -s * 0.7);
      pmesh(t, new THREE.CylinderGeometry(0.014, 0.024, 0.42, 6), 0xe5d2ae, s * 0.1, 2.06, 0.6, 1, 1, 1, -0.3, 0, -s * 0.35); pmesh(t, new THREE.CylinderGeometry(0.01, 0.016, 0.2, 6), 0xe5d2ae, s * 0.16, 2.14, 0.66, 1, 1, 1, 0.9, 0, -s * 0.35);
      [-0.36, 0.36].forEach((z) => pmesh(t, new THREE.CylinderGeometry(0.06, 0.045, 0.78, 7), 0x9d6b41, s * 0.14, 0.39, z)); });
    pmesh(t, pSph(0.1, true, 8, 6), 0xf6efe2, 0, 1.16, -0.56); for (let i = 0; i < 8; i++) pmesh(t, pSph(0.035, true, 6, 5), 0xf6efe2, (i % 2 ? 1 : -1) * 0.215, 1.05 + (i % 3) * 0.08, -0.35 + i * 0.09);
  }, true)), PMAT); m.castShadow = true; g.add(m); return g;
}
function hutTanah(T, jalur) {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), W = 160, p = (v) => (v + W / 2) / W * S, R = seedR(5);
  x.fillStyle = T.rumput; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) { x.globalAlpha = 0.16 + R() * 0.2; x.fillStyle = R() < 0.55 ? T.rumput2 : '#a9cf6a'; x.beginPath(); x.ellipse(R() * S, R() * S, 3 + R() * 15, 2 + R() * 7, R() * 3, 0, 7); x.fill(); }
  x.globalAlpha = 1; x.lineCap = x.lineJoin = 'round';
  const garis = (w, warna, a) => { x.globalAlpha = a; x.strokeStyle = warna; x.lineWidth = w / W * S; x.beginPath(); jalur.forEach(([u, v], i) => x[i ? 'lineTo' : 'moveTo'](p(u), p(v))); x.stroke(); };
  garis(5.2, T.tanah, 0.35); garis(4, T.tanah, 0.9); garis(2.2, '#e0c795', 0.35);
  [HUT_AWAL, HUT_GERBANG, ...HUT_POS].forEach(([u, v]) => { const g = x.createRadialGradient(p(u), p(v), 8, p(u), p(v), 9 / W * S); g.addColorStop(0, T.tanah); g.addColorStop(0.7, T.tanah); g.addColorStop(1, 'rgba(200,170,120,0)'); x.globalAlpha = 0.85; x.fillStyle = g; x.beginPath(); x.arc(p(u), p(v), 9 / W * S, 0, 7); x.fill(); });
  const sungai = (w, warna) => { x.globalAlpha = 1; x.strokeStyle = warna; x.lineWidth = w / W * S; x.beginPath(); for (let u = -82; u <= 82; u += 2) x[u > -82 ? 'lineTo' : 'moveTo'](p(u), p(sungaiZ(u))); x.stroke(); };
  sungai(7.4, '#d9c08c'); sungai(5.8, '#4f9fc8'); sungai(3.4, '#62b4da'); x.globalAlpha = 1; return c;
}
function startHutan(lesson, bank, done) {
  hutBersih();
  const h = [...lesson.s].reduce((a, c) => a + c.charCodeAt(0), 0), T = HUT_TEMA[(h + (state.day || 1)) % 3], qs = pickQs(bank, Math.min(6, bank.length)); REVIEW = [];
  const H = hutan = { lesson, done, T, qs, go: false, over: false, hearts: 3, score: 0, correct: 0, answered: 0, orb: 0, faint: 0, star: 0, p: { x: HUT_AWAL[0], y: 0, z: HUT_AWAL[1], vy: 0, rot: Math.PI, walk: 0, inv: 0, atk: 0 }, cp: [...HUT_AWAL], cy: 0, drag: null, dragT: -9,
    pos: [], pohon: [], padat: [], kabut: [], orbs: [], stars: [], hewan: [], kupu: [], fx: [], prevBg: scene.background.getHex(), prevFog: scene.fog.color.getHex(), prevNear: scene.fog.near, prevFar: scene.fog.far };
  const R = seedR(h * 7 + 13), P = HUT_POS.slice(0, qs.length);
  // ---- jalan setapak lewat jembatan ----
  const utara = P.filter(([, z]) => z > 12), selatan = P.filter(([, z]) => z <= 12), titik = [HUT_AWAL, ...utara, [JEMBATAN[1], 20], [JEMBATAN[1], 3], [10, -2]];
  selatan.forEach((q) => titik.push(q)); titik.push(HUT_GERBANG);
  const kurva = new THREE.CatmullRomCurve3(titik.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal').getPoints(220).map((v) => [v.x, v.z]);
  const potong = new THREE.CatmullRomCurve3([[-24, 36], [-13, 24], [JEMBATAN[0], 18], [JEMBATAN[0], 2], [-30, -6]].map(([x, z]) => new THREE.Vector3(x, 0, z))).getPoints(60).map((v) => [v.x, v.z]);
  H.jalur = kurva.concat(potong);
  const cv = hutTanah(T, kurva); { const x = cv.getContext('2d'), p = (v) => (v + 80) / 160 * 1024; x.strokeStyle = T.tanah; x.globalAlpha = 0.85; x.lineWidth = 3.4 / 160 * 1024; x.beginPath(); potong.forEach(([u, v], i) => x[i ? 'lineTo' : 'moveTo'](p(u), p(v))); x.stroke(); x.globalAlpha = 1; }
  H.peta = cv; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const gm = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshLambertMaterial({ map: tx })); gm.rotation.x = -Math.PI / 2; gm.receiveShadow = true; hadd(gm);
  const luar = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshLambertMaterial({ color: T.rumput2 })); luar.rotation.x = -Math.PI / 2; luar.position.y = -0.06; hadd(luar);
  // ---- air sungai yang mengalir + jembatan kayu ----
  { const V = [], U = [], I = []; let n = 0; for (let x = -80; x <= 80; x += 2.5, n++) { const z = sungaiZ(x); V.push(x, 0.035, z - 2.8, x, 0.035, z + 2.8); U.push(x / 7, 0, x / 7, 1); if (n) { const k = n * 2; I.push(k - 2, k - 1, k, k, k - 1, k + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'), q = seedR(3); x.fillStyle = '#58aed8'; x.fillRect(0, 0, 256, 128); for (let i = 0; i < 46; i++) { x.globalAlpha = 0.25 + q() * 0.4; x.fillStyle = q() < 0.7 ? '#a9dcf2' : '#3f93c0'; x.beginPath(); x.ellipse(q() * 256, 8 + q() * 112, 8 + q() * 24, 1.2 + q() * 1.8, 0, 0, 7); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; H.air = t; hadd(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, transparent: true, opacity: 0.93 }))); }
  JEMBATAN.forEach((bx) => { const g = new THREE.Group(), z = sungaiZ(bx); g.position.set(bx, 0, z); for (let k = -5; k <= 5; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 0.72), mat(k % 2 ? 0xb07d4b : 0xa37143)); b.position.set(0, 0.1, k * 0.76); b.receiveShadow = true; g.add(b); }
    [-1, 1].forEach((s) => { [-3.8, 0, 3.8].forEach((q) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.3, 8), mat(0x7d5533)); b.position.set(s * 1.75, 0.65, q); b.castShadow = true; g.add(b); }); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 7.8, 8), mat(0x8f6540)); r.rotation.x = Math.PI / 2; r.position.set(s * 1.75, 1.16, 0); g.add(r); }); hadd(g); });
  // ---- pepohonan ----
  const jauhJalur = (x, z) => { let m = 1e9; for (let i = 0; i < H.jalur.length; i += 2) { const d = (H.jalur[i][0] - x) ** 2 + (H.jalur[i][1] - z) ** 2; if (d < m) m = d; } return Math.sqrt(m); };
  const lega = [[...HUT_AWAL, 9], [...HUT_GERBANG, 9], ...P.map(([x, z]) => [x, z, 10.5])], bebas = (x, z, r) => lega.every(([a, b, q]) => Math.hypot(a - x, b - z) > q + r - 1) && Math.abs(z - sungaiZ(x)) > 4 + r * 0.5;
  const A = [], B = [], C = [], N = HP_RINGAN() ? 220 : 340; let coba = 0;
  while (A.length + B.length + C.length < N && coba++ < 6000) {
    const x = (R() - 0.5) * 2 * (HUTB + 9), z = (R() - 0.5) * 2 * (HUTB + 9), tepi = Math.max(Math.abs(x), Math.abs(z)) > HUTB - 3;
    if (!bebas(x, z, 1.5) || jauhJalur(x, z) < 4.4 || H.pohon.some((t) => Math.hypot(t[0] - x, t[1] - z) < (tepi ? 2.6 : 4.2))) continue;
    const s = 1.1 + R() * 0.75, k = R(), e = [x, z, s, R() * 6.3]; (k < 0.42 ? A : k < 0.72 ? B : C).push(e); H.pohon.push([x, z, s, k >= 0.72]); H.padat.push([x, z, 0.5 * s]);
  }
  const batang = A.concat(B), daun = (e, q, c, i) => { q.position.set(e[0], 3.5 * e[2], e[1]); q.scale.set(1.35 * e[2], 1.2 * e[2], 1.35 * e[2]); q.rotation.y = e[3]; c.set(T.daun[i % 4]); };
  hutInst(hgeo('btg', () => new THREE.CylinderGeometry(0.2, 0.36, 3.2, 8)), mat0, batang, (e, q, c) => { q.position.set(e[0], 1.6 * e[2], e[1]); q.scale.setScalar(e[2]); q.rotation.y = e[3]; c.set(0x8a6242); });
  hutInst(treeGeoL, PMAT, A, daun); hutInst(hgeo('daun2', () => clumpGeo(23, 6)), PMAT, B, daun);
  hutInst(hgeo('btg2', () => new THREE.CylinderGeometry(0.16, 0.26, 2, 7)), mat0, C, (e, q, c) => { q.position.set(e[0], e[2], e[1]); q.scale.setScalar(e[2]); c.set(0x7a5538); });
  hutInst(pinusGeo(), PMAT, C, (e, q, c, i) => { q.position.set(e[0], 2.5 * e[2], e[1]); q.scale.setScalar(e[2] * 1.05); q.rotation.y = e[3]; c.set([0x3f8f58, 0x4a9d5c, 0x37824f][i % 3]); });
  // ---- semak, batu, bunga, jamur kecil, rumput ----
  const sebar = (n, rj, f) => { const L = []; let k = 0; while (L.length < n && k++ < n * 12) { const x = (R() - 0.5) * 2 * HUTB, z = (R() - 0.5) * 2 * HUTB; if (Math.abs(z - sungaiZ(x)) < 4.2 || jauhJalur(x, z) < rj || lega.some(([a, b, q]) => Math.hypot(a - x, b - z) < q * 0.72)) continue; L.push(f ? f(x, z) : [x, z, 0.7 + R() * 0.7, R() * 6.3]); } return L; };
  hutInst(hgeo('semak', () => clumpGeo(31, 3, 7)), PMAT, sebar(130, 3), (e, q, c, i) => { q.position.set(e[0], 0.28 * e[2], e[1]); q.scale.setScalar(0.62 * e[2]); q.rotation.y = e[3]; c.set(T.daun[i % 4]).multiplyScalar(0.95); }, false);
  const batu = sebar(34, 3.2); batu.forEach((e) => { if (e[2] > 1) H.padat.push([e[0], e[1], 0.55 * e[2]]); });
  hutInst(hgeo('batu', () => new THREE.DodecahedronGeometry(0.7, 1)), mat0, batu, (e, q, c, i) => { q.position.set(e[0], 0.22 * e[2], e[1]); q.scale.set(e[2], e[2] * 0.72, e[2] * 0.9); q.rotation.y = e[3]; c.set([0xa9aca6, 0x97a09a, 0xb8b3a6][i % 3]); });
  hutInst(hgeo('bunga', () => new THREE.SphereGeometry(0.1, 7, 5)), mat0, sebar(230, 2.3), (e, q, c, i) => { q.position.set(e[0], 0.2 + e[2] * 0.08, e[1]); c.set([0xff6f91, 0xffd23f, 0xffffff, 0xff8c42, 0xc77dff][i % 5]); }, false);
  hutInst(hgeo('rmp', () => { const g = new THREE.ConeGeometry(0.11, 0.55, 3); g.translate(0, 0.27, 0); return g; }), mat0, sebar(620, 1.9), (e, q, c, i) => { q.position.set(e[0], 0, e[1]); q.scale.setScalar(e[2] * 0.9); q.rotation.set((i % 5 - 2) * 0.1, e[3], (i % 3 - 1) * 0.16); c.set(T.daun[i % 4]); }, false);
  // ---- perkemahan awal & pemandu ----
  { const g = new THREE.Group(); g.position.set(-6.2, 0, 56); g.rotation.y = 0.7; const t = new THREE.Mesh(new THREE.ConeGeometry(2.3, 2.6, 4, 1), mat(0xe07b39)); t.position.y = 1.3; t.rotation.y = Math.PI / 4; t.castShadow = true; g.add(t); const d = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.6, 3, 1), mat(0x6b3a1c)); d.position.set(0, 0.8, 1.02); d.scale.z = 0.25; g.add(d); hadd(g); H.padat.push([-6.2, 56, 2.1]); }
  const gg = !lesson.lab && lesson.g && lesson.g[0] && TEACH[lesson.g[0]] ? teacherInfo(lesson.g[0]) : (lesson.gp ? { g: lesson.gg || 'L', p: lesson.gp } : guruMapel(lesson.s)), ti = gg || { g: 'L', p: 'Ustadz Pemandu' };
  const pandu = makePerson(teacherModel(ti.g, 2)); pandu.position.set(3.6, 0, 50.5); pandu.rotation.y = -0.5; pandu.name = ti.p; nameTag(pandu, ti.p + ' · Pemandu', 0.5); hadd(pandu); H.pandu = pandu; H.padat.push([3.6, 50.5, 0.6]);
  // ---- pos soal: Batu Ilmu + pilihan jawaban ----
  const jenis = ['gapura', 'peti', 'jamur'], urut = [HUT_AWAL, ...P];
  qs.forEach((q, i) => {
    const [x, z] = P[i], dari = i === 0 ? HUT_AWAL : i === utara.length ? [JEMBATAN[1], 3] : urut[i], arah = Math.atan2(x - dari[0], z - dari[1]);
    const g = new THREE.Group(); g.position.set(x, 0, z); hadd(g);
    const kaki = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 0.35, 10), mat(0x9a9f98)); kaki.position.y = 0.17; kaki.receiveShadow = true; g.add(kaki);
    const batuM = new THREE.Mesh(pRound(1.25, 1.9, 0.5, 0.5, 16, 10), mat(0xb9bdb2)); batuM.position.y = 1.25; batuM.rotation.y = arah; batuM.castShadow = true; g.add(batuM);
    const tanda = hlabel('?', 0, 3.1, 0, 0.95, true); g.add(tanda);
    const sinar = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.1, 26, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, fog: false })); sinar.position.y = 13; g.add(sinar);
    const ops = q.t === 'ox' ? [{ t: 'Benar', ok: q.a === true }, { t: 'Salah', ok: q.a === false }] : shuffle(q.o.slice(0, 4).map((t, k) => ({ t: plainText(t), ok: k === 0 }))), kind = jenis[(i + h) % 3], n = ops.length, lebar = n > 3 ? 0.52 : 0.64;
    const st = { i, q, x, z, kind, ops, g, tanda, sinar, done: false, naik: 0, aktif: false };
    ops.forEach((o, k) => {
      const a = arah + (k - (n - 1) / 2) * lebar * -1, r = 6.4, e = o.g = new THREE.Group(); o.x = x + Math.sin(a) * r; o.z = z + Math.cos(a) * r; o.a = a; e.position.set(o.x, -4.4, o.z); e.rotation.y = a + Math.PI; hadd(e);
      const W = mat(HUT_WARNA[k]);
      if (kind === 'gapura') { [-1, 1].forEach((s) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 2.9, 10), mat(0xd9d2c0)); t.position.set(s * 1.1, 1.45, 0); t.castShadow = true; e.add(t); }); const b = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.2, 10, 20, Math.PI), W); b.position.y = 2.85; b.castShadow = true; e.add(b); o.cat = b; }
      if (kind === 'peti') { const b = new THREE.Mesh(pRound(1.5, 0.8, 1, 0.3, 14, 8), W); b.position.y = 0.42; b.castShadow = true; e.add(b); const tp = new THREE.Group(); tp.position.set(0, 0.8, -0.48); const tt = new THREE.Mesh(pRound(1.56, 0.42, 1.06, 0.5, 14, 8), mat(darker(HUT_WARNA[k], 0.8))); tt.position.set(0, 0.14, 0.48); tt.castShadow = true; tp.add(tt); e.add(tp); o.tutup = tp; const k2 = new THREE.Mesh(pRound(0.26, 0.3, 0.1, 0.4, 10, 6), mat(0xffd84d)); k2.position.set(0, 0.78, 0.54); e.add(k2); o.cat = b; }
      if (kind === 'jamur') { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 1, 12), mat(0xf6ecd8)); b.position.y = 0.5; b.castShadow = true; e.add(b); const d = new THREE.Mesh(new THREE.SphereGeometry(1.25, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), W); d.scale.y = 0.62; d.position.y = 0.9; d.castShadow = true; e.add(d); for (let q2 = 0; q2 < 7; q2++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), mat(0xffffff)), b1 = q2 * 0.9, r1 = q2 === 0 ? 0 : 0.78; s.position.set(Math.cos(b1) * r1, 0.9 + 0.775 * Math.sqrt(Math.max(0, 1 - (r1 / 1.25) ** 2)), Math.sin(b1) * r1); s.scale.y = 0.4; e.add(s); } o.cat = d; }
      o.lbl = hlabel(`${q.t === 'ox' ? '' : HURUF[k] + '. '}${pendek(o.t)}`, 0, kind === 'gapura' ? 4.75 : kind === 'peti' ? 2.3 + (k % 2) * 0.55 : 2.6 + (k % 2) * 0.55, 0, 0.52); e.add(o.lbl);
    });
    H.pos.push(st); H.padat.push([x, z, 1.15]);
  });
  // ---- Gerbang Ilmu ----
  { const g = new THREE.Group(); g.position.set(HUT_GERBANG[0], 0, HUT_GERBANG[1]); const K = mat(0xf0ead8), E = mat(0x2f9a68);
    [-1, 1].forEach((s) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 6, 14), K); t.position.set(s * 3, 3, 0); t.castShadow = true; g.add(t); const c = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.5, 14), E); c.position.set(s * 3, 6.7, 0); g.add(c); H.padat.push([HUT_GERBANG[0] + s * 3, HUT_GERBANG[1], 1]); });
    const l = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.42, 12, 28, Math.PI), E); l.position.y = 4.2; l.castShadow = true; g.add(l);
    H.daunPintu = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 2.3, 0, 0); const d = new THREE.Mesh(pRound(2.25, 4.6, 0.25, 0.25, 12, 8), mat(0xa8713d)); d.position.set(-s * 1.13, 2.3, 0); d.castShadow = true; p.add(d); [1, 2.3, 3.6].forEach((y) => { const b = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.3), mat(0x7b4f29)); b.position.set(-s * 1.13, y, 0); p.add(b); }); g.add(p); return p; });
    g.add(hlabel('Gerbang Ilmu', 0, 8.6, 0, 1.15, true)); hadd(g); }
  // ---- cahaya ilmu, bintang tersembunyi, kabut lupa, hewan ----
  for (let i = 12; i < kurva.length - 8; i += 11) { const [x, z] = kurva[i]; if (Math.abs(z - sungaiZ(x)) < 3) continue; const m = new THREE.Mesh(hgeo('orb', () => new THREE.SphereGeometry(0.24, 12, 8)), glow(0xfff07a)); m.position.set(x, 1.1, z); hadd(m); H.orbs.push({ m, x, z, on: true }); }
  sebar(40, 9).slice(0, 3).forEach(([x, z]) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), glow(0xffc62e)); m.position.set(x, 1.5, z); hadd(m); H.stars.push({ m, x, z, on: true }); });
  [34, 62, 88, 128, 158, 190].forEach((i, k) => { const [x, z] = kurva[i] || kurva[40]; if (lega.some(([a, b, q]) => Math.hypot(a - x, b - z) < q)) return; const g = new THREE.Group(), M = new THREE.MeshLambertMaterial({ color: 0x8a72b8, transparent: true, opacity: 0.86 });
    [[0, 0.75, 0, 0.72], [-0.55, 0.55, 0.1, 0.45], [0.55, 0.55, -0.05, 0.48], [0.1, 1.25, 0, 0.42]].forEach(([a, b, c, r]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), M); s.position.set(a, b, c); g.add(s); }); [-0.22, 0.22].forEach((a) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), glow(0xffffff)); s.position.set(a, 0.92, 0.66); g.add(s); const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), glow(0x2b2140)); p.position.set(a, 0.92, 0.78); g.add(p); });
    g.position.set(x, 0, z); hadd(g); H.kabut.push({ g, x, z, hx: x, hz: z, on: true, ph: k * 1.7, die: 0 }); });
  sebar(30, 5).slice(0, 4).forEach(([x, z, , r]) => { const g = rusa(); g.position.set(x, 0, z); g.rotation.y = r; g.scale.setScalar(0.85); hadd(g); H.hewan.push({ g, x, z, r, t: 2 + R() * 4, lari: 0 }); });
  for (let i = 0; i < 12; i++) { const [x, z] = kurva[15 + i * 16] || [0, 40], g = new THREE.Group(), M = new THREE.MeshBasicMaterial({ color: [0xff8fb3, 0xffd84d, 0x8fd0ff, 0xffffff][i % 4], side: THREE.DoubleSide }); g.w = [-1, 1].map((s) => { const w = new THREE.Mesh(hgeo('kupu', () => { const q = new THREE.CircleGeometry(0.16, 10); q.translate(0.15, 0, 0); q.rotateX(-Math.PI / 2); return q; }), M); if (s < 0) w.rotation.y = Math.PI; g.add(w); return w; }); hadd(g); H.kupu.push({ g, x, z, ph: i }); }
  // ---- pemain & penunjuk arah ----
  H.me = makePlayer(meP()); nameTag(H.me, state.nama, 0.5); hadd(H.me);
  H.panah = new THREE.Group(); { const s = new THREE.Shape(); s.moveTo(0, 0.62); s.lineTo(0.36, -0.12); s.lineTo(0, 0.1); s.lineTo(-0.36, -0.12); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: 0xffc83d, side: THREE.DoubleSide, fog: false })); m.rotation.x = Math.PI / 2; H.panah.add(m); } hadd(H.panah);
  fade(`Menuju ${T.n}…`, 700, () => {
    zone = 'hutan'; hud(); Audio.setTrack('aksi'); player.visible = false; hutG.visible = true; document.body.classList.add('hutan');
    scene.background.set(T.sky); scene.fog.color.set(T.sky); scene.fog.near = T.near; scene.fog.far = T.far;
    $('top').style.display = 'none'; $('qhud').classList.add('show'); hutHud(); hutTombol(true); hutKamera(1, true); gambarPeta();
    const pintro = () => say([
      { p: pandu, t: `Assalamu'alaikum, ${state.nama}! Selamat datang di ${T.n}. Di dalam hutan ini ada ${qs.length} Batu Ilmu. Cari semuanya!` },
      { p: pandu, t: 'Berjalanlah bebas. Ikuti panah kuning atau cahaya emas di kejauhan. Geser sisi kanan layar untuk memutar pandangan.' },
      { p: pandu, t: 'Di setiap Batu Ilmu ada soal. Jawab dengan bermain: lewati gapura, buka peti, atau lompat ke jamur jawabanmu. Setiap soal hanya sekali, jadi pikirkan baik-baik.' },
      { p: pandu, t: 'Awas Kabut Lupa yang ungu! Tepis atau hindari. Kalau semua soal selesai, Gerbang Ilmu akan terbuka. Bismillah!' },
    ], () => { H.go = true; Audio.sfx('bell'); toast('🌲 Jelajah dimulai!'); });
    modal(`<div class="tag">${lessonTag(lesson)}</div><div class="big">🌲 Jelajah Hutan ${esc(SUBJ[lesson.s] || lesson.s)}</div><p>Masuk ke hutan, temukan <b>${qs.length} Batu Ilmu</b>, dan jawab soalnya sambil bermain.</p><p class="muted">Setiap soal hanya sekali: salah langsung lanjut.<br>Paling seru dengan HP mendatar 📱↔️</p>`,
      [['▶️ Masuk hutan', () => { closeModal(); if (matchMedia('(pointer:coarse)').matches && innerHeight > innerWidth && !document.fullscreenElement) goLandscape(); pintro(); }, 'main']]);
  });
}
const HP_RINGAN = () => MOBILE && (navigator.hardwareConcurrency || 8) <= 4;
function hutHud() { const H = hutan; $('qhud').innerHTML = `${'❤️'.repeat(Math.max(0, H.hearts))}${'🤍'.repeat(Math.max(0, 3 - H.hearts))} · ⭐ ${H.score} · Batu Ilmu ${H.answered}/${H.pos.length} · 🌟 ${H.star}/${H.stars.length}`; }
function hutTombol(paksa) {
  const H = hutan, k = H.dekat ? H.dekat.k : ''; if (!paksa && H.tb === k) return; H.tb = k;
  const b = [['⤴️ Lompat', hutLompat], ['👋 Tepis', hutTepis]]; if (H.dekat) b.unshift([`🔓 Buka ${H.dekat.huruf}`, () => hutPilih(H.dekat.st, H.dekat.o)]); ctl(b);
}
function hutLompat() { const H = hutan; if (!H || !H.go || H.over || paused) return; if (H.p.y <= 0.001) H.p.vy = 9; }
function hutTepis() {
  const H = hutan; if (!H || !H.go || H.over || paused || H.p.atk > 0) return; H.p.atk = 0.35; Audio.sfx('tick');
  H.kabut.forEach((k) => { if (k.on && Math.hypot(k.x - H.p.x, k.z - H.p.z) < 2.9) { k.on = false; k.die = 0.5; H.score += 50; Audio.sfx('ok'); toast('💨 Kabut Lupa pergi! +50'); hutPercik(k.x, 1, k.z, 12); hutHud(); } });
}
function hutPercik(x, y, z, n = 24) {
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(hgeo('ptg', () => new THREE.BoxGeometry(0.13, 0.13, 0.04)), glow([0xffd84d, 0x3fa35a, 0x3b7dd8, 0xe0623e, 0xff7aa8][i % 5])); m.position.set(x, y, z); hutG.add(m); hutan.fx.push({ m, t: 0, v: new THREE.Vector3((Math.random() - 0.5) * 6, 4 + Math.random() * 4, (Math.random() - 0.5) * 6) }); }
}
function hutPilih(st, o) {
  const H = hutan; if (!st || st.done || !H.go) return; st.done = true; H.answered++; H.dekat = null; logAns(st.q, o.t, o.ok);
  const benar = st.ops.find((q) => q.ok); if (o.tutup) o.buka = true;
  st.ops.forEach((q) => { q.cat.material = mat(q.ok ? 0x6fdc78 : q === o ? 0xb9402f : 0xa9a9a9); if (!q.ok && q !== o) q.turun = true; });
  st.tanda.visible = false; st.sinar.material.color.set(o.ok ? 0x7fe37f : 0xbfc4c9); st.sinar.material.opacity = 0.16;
  if (o.ok) { H.correct++; H.score += 200; Audio.sfx('ok'); toast('✓ Benar! +200'); hutPercik(o.x, 2, o.z); playAnim(H.me, 'lambai', 0.9); bubble(H.me, 'Alhamdulillah!', 1400); }
  else { Audio.sfx('no'); toast('✗ Salah · jawaban benar: ' + benar.t); bubble(H.me, 'Yah, salah…', 1400); }
  H.cp = [st.x, st.z + 0.01]; const bn = $('qbanner'); bn.classList.remove('show'); bn.dataset.k = ''; hutHud(); hutTombol(true);
  if (H.answered >= H.pos.length) setTimeout(() => { if (hutan !== H) return; H.buka = true; Audio.sfx('bell'); toast('🚪 Semua soal selesai! Gerbang Ilmu terbuka'); }, 1900);
}
function hutKena(pesan, dx, dz) {
  const H = hutan, P = H.p; if (P.inv > 0 || H.over) return; P.inv = 1.7; H.hearts--; Audio.sfx('no'); toast('💔 ' + pesan); bubble(H.me, 'Aduh!', 900);
  const L = Math.hypot(dx, dz) || 1, nx = P.x + dx / L * 2.2, nz = P.z + dz / L * 2.2; if (!hutPadat(nx, nz)) { P.x = nx; P.z = nz; }
  if (H.hearts <= 0) { H.faint++; H.hearts = 3; H.score = Math.max(0, H.score - 100); H.go = false; fade('😵 Istirahat sebentar…', 500, () => { P.x = H.cp[0] + 2.2; P.z = H.cp[1] + 2.2; P.y = P.vy = 0; H.go = true; toast('Nyawa pulih · skor −100'); }); }
  hutHud();
}
function hutPadat(x, z) {
  const H = hutan, r = 0.45; if (Math.abs(x) > HUTB || Math.abs(z) > HUTB) return true;
  if (Math.abs(z - sungaiZ(x)) < 2.9 && !JEMBATAN.some((b) => Math.abs(x - b) < 1.45)) return true;
  if (!H.buka && Math.abs(z - HUT_GERBANG[1]) < 0.9 && Math.abs(x - HUT_GERBANG[0]) < 3) return true;
  for (const q of H.padat) { const dx = q[0] - x, dz = q[1] - z, R = q[2] + r; if (dx * dx + dz * dz < R * R) return true; }
  for (const st of H.pos) if (st.naik > 0.5) for (const o of st.ops) { if (o.turun) continue; const d = Math.hypot(o.x - x, o.z - z); if (st.kind === 'peti' && d < 1.15) return true; if (st.kind === 'jamur' && H.p.y < 0.5 && d < 0.95) return true; }
  return false;
}
function gambarPeta() {
  const H = hutan, c = $('hmap'); if (!c || !H) return; const x = c.getContext('2d'), S = c.width, p = (v) => (v + 68) / 136 * S; x.save(); x.beginPath(); x.arc(S / 2, S / 2, S / 2, 0, 7); x.clip();
  const k = 1024 / 160; x.drawImage(H.peta, 12 * k, 12 * k, 136 * k, 136 * k, 0, 0, S, S); const ttk = (a, b, r, w) => { x.fillStyle = w; x.strokeStyle = '#2b2b2b'; x.lineWidth = 2; x.beginPath(); x.arc(p(a), p(b), r, 0, 7); x.fill(); x.stroke(); };
  H.pos.forEach((s) => ttk(s.x, s.z, 8, s.done ? '#9fb0a4' : '#ffd23f')); ttk(HUT_GERBANG[0], HUT_GERBANG[1], 8, H.buka ? '#4fd07a' : '#a8713d');
  x.translate(p(H.p.x), p(H.p.z)); x.rotate(Math.PI - H.p.rot); x.fillStyle = '#e0402f'; x.strokeStyle = '#fff'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, -11); x.lineTo(8, 9); x.lineTo(0, 4); x.lineTo(-8, 9); x.closePath(); x.fill(); x.stroke(); x.restore();
}
function hutKamera(dt, langsung) {
  const H = hutan, P = H.p, por = innerWidth < innerHeight, D0 = por ? 9.2 : 7.6; let D = D0; const sx = Math.sin(H.cy), sz = Math.cos(H.cy);
  for (const t of H.pohon) {                                                     // kamera mendekat bila tajuk pohon menghalangi
    const dx = t[0] - P.x, dz = t[1] - P.z, al = dx * sx + dz * sz; if (al < 1.5 || al > D0 + 2.5) continue; const sm = Math.abs(dx * sz - dz * sx), r = (t[3] ? 1.5 : 1.75) * t[2];
    const y = 1.6 + al / D0 * 2.9, dasar = (t[3] ? 1.5 : 2.6) * t[2]; if (y < dasar - 0.4) { if (sm < 0.6) D = Math.min(D, Math.max(2.6, al - 0.9)); continue; } if (sm < r) D = Math.min(D, Math.max(2.6, al - Math.sqrt(r * r - sm * sm) - 0.4));
  }
  H.cd = langsung ? D : H.cd + (D - H.cd) * Math.min(1, dt * (D < H.cd ? 9 : 2.2)); const q = H.cd / D0;
  tmp.set(P.x + sx * H.cd, 1.9 + 2.9 * q + P.y * 0.5 + (por ? 0.9 : 0), P.z + sz * H.cd).add(HTN);
  if (langsung) camera.position.copy(tmp); else camera.position.lerp(tmp, 1 - Math.pow(0.0008, dt));
  camera.lookAt(HTN.x + P.x - sx * 2.2, 1.55 + P.y * 0.4, HTN.z + P.z - sz * 2.2);
}
function updateHutan(dt) {
  if (zone !== 'hutan' || !hutan) return; const H = hutan, P = H.p, t = clock.elapsedTime; let L = 0;
  if (H.go && !H.over && !paused) {
    let jx = 0, jy = 0; if (keys.has('a') || keys.has('arrowleft')) jx -= 1; if (keys.has('d') || keys.has('arrowright')) jx += 1; if (keys.has('w') || keys.has('arrowup')) jy -= 1; if (keys.has('s') || keys.has('arrowdown')) jy += 1; if (joy.active) { jx += joy.dx; jy += joy.dy; }
    if (keys.has('q')) { H.cy += dt * 2; H.dragT = t; } if (keys.has('e')) { H.cy -= dt * 2; H.dragT = t; }
    L = Math.min(1, Math.hypot(jx, jy));
    if (L > 0.12) {
      const s = Math.sin(H.cy), c = Math.cos(H.cy), n = Math.hypot(jx, jy), mx = (jx * c + jy * s) / n, mz = (-jx * s + jy * c) / n, sp = 7.6 * L * dt, macet = hutPadat(P.x, P.z);
      if (macet || !hutPadat(P.x + mx * sp, P.z)) P.x += mx * sp; if (macet || !hutPadat(P.x, P.z + mz * sp)) P.z += mz * sp;
      const w = Math.atan2(mx, mz); let d = w - P.rot; d = Math.atan2(Math.sin(d), Math.cos(d)); P.rot += d * Math.min(1, dt * 11); P.walk += dt * 11 * (0.5 + L * 0.5);
      if (t - H.dragT > 1.4 && jy < 0.55) { let e = w + Math.PI - H.cy; e = Math.atan2(Math.sin(e), Math.cos(e)); H.cy += e * Math.min(1, dt * 1.35); }
    }
    if (P.vy !== 0 || P.y > 0) { P.vy -= 24 * dt; P.y += P.vy * dt; if (P.y <= 0) { P.y = 0; P.vy = 0; } }
    if (P.inv > 0) P.inv -= dt; if (P.atk > 0) P.atk -= dt;
    // ---- Batu Ilmu terdekat ----
    let aktif = null, dekat = null;
    for (const st of H.pos) { const d = Math.hypot(st.x - P.x, st.z - P.z); if (!st.done && d < 9.5 && (!aktif || d < aktif.d)) aktif = { st, d }; if (!st.aktif && d < 9.5) { st.aktif = true; if (!st.done) Audio.sfx('greet'); } }
    if (aktif) { const st = aktif.st;
      for (let k = 0; k < st.ops.length; k++) { const o = st.ops[k], d = Math.hypot(o.x - P.x, o.z - P.z);
        if (st.naik < 0.95) continue;
        if (st.kind === 'gapura') { const dx = P.x - o.x, dz = P.z - o.z, al = dx * Math.sin(o.a) + dz * Math.cos(o.a), sm = dx * Math.cos(o.a) - dz * Math.sin(o.a); if (o.al !== undefined && Math.abs(sm) < 1 && o.al < 0 && al >= 0) { hutPilih(st, o); break; } o.al = al; }
        if (st.kind === 'jamur' && d < 1.25 && P.y > 0.5 && P.vy < 0 && P.y < 1.6) { P.vy = 10; hutPilih(st, o); break; }
        if (st.kind === 'peti' && d < 2.3 && (!dekat || d < dekat.d)) dekat = { st, o, d, k: st.i + '-' + k, huruf: st.q.t === 'ox' ? o.t : HURUF[k] }; } }
    H.dekat = aktif && !aktif.st.done ? dekat : null; hutTombol();
    const bn = $('qbanner');
    if (aktif && !aktif.st.done) { const st = aktif.st, key = 'h' + st.i; if (bn.dataset.k !== key || !bn.classList.contains('show')) { bn.dataset.k = key; bn.classList.remove('mini'); const ar = { gapura: 'Berjalan melewati <b>gapura</b> jawabanmu', peti: 'Dekati <b>peti</b> jawabanmu lalu tekan <b>🔓 Buka</b>', jamur: 'Lompat ke atas <b>jamur</b> jawabanmu' }[st.kind];
      bn.innerHTML = `❓ ${st.q.q}<div class="lanes" style="grid-template-columns:1fr 1fr">${st.ops.map((o, k) => `<span style="background:${HUT_CSS[k]}">${st.q.t === 'ox' ? '' : HURUF[k] + '. '}${esc(o.t)}</span>`).join('')}</div><div class="hint">${ar} · <b>hanya sekali</b></div>`; bn.classList.add('show'); } }
    else if (bn.classList.contains('show')) { bn.classList.remove('show'); bn.dataset.k = ''; }
    // ---- cahaya, bintang, kabut ----
    for (const o of H.orbs) if (o.on && Math.hypot(o.x - P.x, o.z - P.z) < 1.25) { o.on = false; o.m.visible = false; H.orb++; H.score += 10; Audio.sfx('tick'); hutHud(); }
    for (const o of H.stars) if (o.on && Math.hypot(o.x - P.x, o.z - P.z) < 1.6) { o.on = false; o.m.visible = false; H.star++; H.score += 100; Audio.sfx('bell'); toast(`🌟 Bintang tersembunyi ${H.star}/${H.stars.length} · +100`); hutPercik(o.x, 1.5, o.z, 14); hutHud(); }
    for (const k of H.kabut) if (k.on) { const d = Math.hypot(k.x - P.x, k.z - P.z), pul = Math.hypot(k.x - k.hx, k.z - k.hz), kejar = d < 8.5 && pul < 11 && !aktif; const tx2 = kejar ? P.x : k.hx + Math.cos(t * 0.5 + k.ph) * 2.6, tz2 = kejar ? P.z : k.hz + Math.sin(t * 0.5 + k.ph) * 2.6, dx = tx2 - k.x, dz = tz2 - k.z, q = Math.hypot(dx, dz) || 1, v = (kejar ? 4.3 : 1.8) * dt; if (q > 0.2) { k.x += dx / q * Math.min(v, q); k.z += dz / q * Math.min(v, q); k.g.rotation.y = Math.atan2(dx, dz); } if (d < 1.15 && P.y < 1.3) hutKena('Terkena Kabut Lupa!', P.x - k.x, P.z - k.z); }
    if (H.buka && P.z < HUT_GERBANG[1] - 1.2 && Math.abs(P.x - HUT_GERBANG[0]) < 3) hutSelesai();
  }
  // ---- gerak dunia ----
  if (H.air) H.air.offset.x = -t * 0.12;
  for (const st of H.pos) { st.naik += ((st.aktif ? 1 : 0) - st.naik) * Math.min(1, dt * 3.2); { const dk = Math.hypot(st.x - P.x, st.z - P.z); st.tanda.visible = !st.done && dk > 7.5; st.sinar.visible = dk > 6; } st.tanda.position.y = 3.1 + Math.sin(t * 2 + st.i) * 0.14; if (!st.done) st.sinar.material.opacity = 0.24 + Math.sin(t * 2.4 + st.i) * 0.08;
    for (const o of st.ops) { o.jt = (o.jt || 0) + ((o.turun ? 1 : 0) - (o.jt || 0)) * Math.min(1, dt * 1.6); o.g.position.y = -4.6 * (1 - st.naik) - 4.6 * o.jt; o.g.visible = o.g.position.y > -4.3; if (o.buka) o.tutup.rotation.x += (-1.9 - o.tutup.rotation.x) * Math.min(1, dt * 6); } }
  H.daunPintu.forEach((d, i) => { d.rotation.y += ((H.buka ? (i ? 1.75 : -1.75) : 0) - d.rotation.y) * Math.min(1, dt * 2); });
  for (const o of H.orbs) if (o.on) o.m.position.y = 1.1 + Math.sin(t * 2.5 + o.x) * 0.14; for (const o of H.stars) if (o.on) { o.m.rotation.y = t * 2; o.m.position.y = 1.5 + Math.sin(t * 2) * 0.2; }
  for (const k of H.kabut) { if (k.on) { k.g.position.set(k.x, Math.sin(t * 2.2 + k.ph) * 0.12 + 0.1, k.z); } else if (k.die > 0) { k.die -= dt; k.g.scale.setScalar(Math.max(0.01, k.die * 2)); if (k.die <= 0) k.g.visible = false; } }
  for (const r of H.hewan) { const d = Math.hypot(r.x - P.x, r.z - P.z); r.t -= dt; if (d < 6 && r.lari <= 0) { r.lari = 1.5; r.r = Math.atan2(r.x - P.x, r.z - P.z); } if (r.t < 0) { r.t = 3 + Math.random() * 5; r.r += (Math.random() - 0.5) * 2.4; r.jalan = Math.random() < 0.6 ? 2 : 0; } const v = r.lari > 0 ? 8 : r.jalan > 0 ? 1.1 : 0; if (r.lari > 0) r.lari -= dt; if (r.jalan > 0) r.jalan -= dt; if (v) { const nx = r.x + Math.sin(r.r) * v * dt, nz = r.z + Math.cos(r.r) * v * dt; if (!hutPadat(nx, nz)) { r.x = nx; r.z = nz; } else r.r += 1.2; } let e = r.r - r.g.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); r.g.rotation.y += e * Math.min(1, dt * 6); r.g.position.set(r.x, r.lari > 0 ? Math.abs(Math.sin(t * 11)) * 0.35 : v ? Math.abs(Math.sin(t * 6)) * 0.05 : 0, r.z); }
  for (const k of H.kupu) { k.g.position.set(k.x + Math.sin(t * 0.7 + k.ph) * 2.4, 1.4 + Math.sin(t * 1.9 + k.ph) * 0.4, k.z + Math.cos(t * 0.6 + k.ph) * 2.4); k.g.rotation.y = t * 0.7 + k.ph; const a = Math.sin(t * 16 + k.ph) * 0.9; k.g.w[0].rotation.z = a; k.g.w[1].rotation.z = a; }
  H.fx = H.fx.filter((f) => { f.t += dt; f.v.y -= 12 * dt; f.m.position.addScaledVector(f.v, dt); f.m.rotation.x += dt * 9; if (f.t > 1.2) { hutG.remove(f.m); return false; } return true; });
  H.pandu.rotation.y = Math.atan2(P.x - 3.6, P.z - 50.5);
  // ---- tokoh ----
  const me = H.me, ani = updateAnim(me, dt); me.position.set(P.x, P.y + (JEMBATAN.some((b) => Math.abs(P.x - b) < 1.8 && Math.abs(P.z - sungaiZ(b)) < 4.1) ? 0.17 : 0), P.z); me.rotation.y = P.rot; me.visible = !(P.inv > 0 && Math.sin(t * 30) > 0.3);
  const sw = L > 0.12 ? Math.sin(P.walk) * 0.68 * (0.5 + L * 0.5) : 0; if (P.y > 0.05) { me.legL.rotation.x = -0.7; me.legR.rotation.x = 0.35; me.armL.rotation.x = -2.2; me.armR.rotation.x = -2.2; } else { me.legL.rotation.x = sw; me.legR.rotation.x = -sw; if (!ani) { me.armL.rotation.x = -sw; me.armR.rotation.x = P.atk > 0 ? -1.5 - Math.sin(P.atk / 0.35 * Math.PI) * 0.7 : sw; } }
  const tj = H.pos.filter((s) => !s.done).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0] || { x: HUT_GERBANG[0], z: HUT_GERBANG[1] }, jd = Math.hypot(tj.x - P.x, tj.z - P.z);
  H.panah.visible = H.go && jd > 10 && !H.over; H.panah.position.set(P.x, 0.14, P.z); H.panah.rotation.y = Math.atan2(tj.x - P.x, tj.z - P.z); H.panah.children[0].position.z = 1.5 + Math.sin(t * 5) * 0.12;
  if (Math.floor(t * 8) !== H.pt) { H.pt = Math.floor(t * 8); gambarPeta(); }
  hutKamera(dt);
}
function hutSelesai() {
  const H = hutan; if (H.over) return; H.over = true; H.go = false; ctl([]); $('qbanner').classList.remove('show'); H.score += H.hearts * 50; Audio.sfx('bell'); bubble(H.me, 'Alhamdulillah, sampai!', 1800); playAnim(H.me, 'lambai', 1.6); hutPercik(H.p.x, 3, H.p.z, 50);
  setTimeout(() => {
    gameResult('🌲 Jelajah selesai!', H.lesson, H.correct, H.pos.length, H.score, null, [[GURU ? 'Selesai' : labReturn ? 'Kembali ke lab' : 'Kembali ke kelas', () => { const d = H.done; hutBersih(); returnToClass(d); }, 'main']], 'jelajah');
    const e = document.createElement('p'); e.className = 'muted'; e.textContent = `✨ Cahaya ilmu ${H.orb} · 🌟 Bintang ${H.star}/${H.stars.length} · ❤️ sisa ${H.hearts}${H.faint ? ` · istirahat ${H.faint}×` : ''}`; $('mbody').appendChild(e);
  }, 1200);
}
function hutBersih() {
  hpart.forEach((m) => { hutG.remove(m); m.traverse && m.traverse((o) => { if (o.tagEl) { o.tagEl.remove(); tagged.delete(o); } if (o.isInstancedMesh) o.dispose(); if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); }); hpart = [];
  const H = hutan; if (!H) return; H.fx.forEach((f) => hutG.remove(f.m)); hutan = null; hutG.visible = false; document.body.classList.remove('hutan');
  scene.background.set(H.prevBg); scene.fog.color.set(H.prevFog); scene.fog.near = H.prevNear; scene.fog.far = H.prevFar;
}
addEventListener('keydown', (e) => { if (zone !== 'hutan' || e.target.tagName === 'INPUT') return; const k = e.key.toLowerCase(); if (k === ' ') { e.preventDefault(); hutLompat(); } else if (k === 'f' || k === 'j') hutTepis(); else if (k === 'enter' && hutan && hutan.dekat) hutPilih(hutan.dekat.st, hutan.dekat.o); });
// sisi kanan layar: memutar pandangan
renderer.domElement.addEventListener('pointerdown', (e) => { if (zone === 'hutan' && hutan && !paused && !(joy.active && joy.id === e.pointerId)) { hutan.drag = { id: e.pointerId, x: e.clientX }; } });
renderer.domElement.addEventListener('pointermove', (e) => { const H = hutan; if (!H || !H.drag || H.drag.id !== e.pointerId) return; H.cy -= (e.clientX - H.drag.x) * 0.0075; H.drag.x = e.clientX; H.dragT = clock.elapsedTime; });
['pointerup', 'pointercancel'].forEach((n) => renderer.domElement.addEventListener(n, (e) => { if (hutan && hutan.drag && hutan.drag.id === e.pointerId) hutan.drag = null; }));
// memilih permainan untuk tugas guru (murid boleh memilih; pilihan guru ditandai)
function mainkan(m, b, bank, fin) { if (m === 'battle') startBattle(b, bank, fin); else if (m === 'balap') startRace(b, bank, fin); else if (m === 'petualangan') startAdventure(b, bank, fin); else if (m === 'hutan') startRimba(b, bank, fin); else if (m === 'jelajah') startHutan(b, bank, fin); else startQuiz(b, bank, fin); }
function pilihGame(b, bank, fin, kembali) {
  const d = modeFor(b), K = { hutan: 'Jelajahi hutan bebas, cari kotak soal, hadapi pemain lain', jelajah: 'Berjalan bebas di hutan, temukan Batu Ilmu', petualangan: 'Lompat, panah, dan rakit di jalur petualangan', arena: 'Jelajahi pos soal sampai garis finish', battle: 'Lawan Raksasa Lupa', balap: 'Pilih jalur jawaban yang benar' };
  modal(`<div class="tag">${lessonTag(b)}</div><div class="big">Pilih permainanmu</div><p class="muted">Soalnya sama, cara bermainnya kamu yang pilih.</p>`, Object.keys(K).map((m) => [`${MODES[m]}${m === d ? ' <small style="display:inline">(pilihan guru)</small>' : ''}<br><small>${K[m]}</small>`, () => { closeModal(); paused = true; mainkan(m, b, bank, fin); }, 'opt left']).concat([['Kembali', kembali, 'small']]));
}
