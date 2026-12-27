
// =====================================================================
//  DENAH BARU (lebih luas): area tengah bersama + sayap PUTRA (barat) & sayap PUTRI (timur)
// =====================================================================
const WING = 44;                 // batas sayap: x < -44 area putra, x > 44 area putri
plane(-200, -160, 200, 160, 0x86c86f, 0);                 // rumput (hanya di sekitar sekolah agar tidak bertumpuk dengan lantai ruangan)
plane(-98, -70, 98, 54, 0xdcd6cc, 0.02);                  // halaman berpaving
// jalan raya
plane(-200, 60, 200, 72, 0x55585c, 0.03);
for (let x = -195; x < 195; x += 11) plane(x, 65.6, x + 6, 66.4, 0xffffff, 0.06);
for (let i = 0; i < 6; i++) plane(-6 + i * 2.2, 61, -4.6 + i * 2.2, 71, 0xf2f2f2, 0.07);
plane(-200, 56.5, 200, 60, 0xa9a9a9, 0.035);
// jalur utama
plane(-4, 14, 4, 56, 0xe9dcc0, 0.05);                    // jalan masuk dari gerbang
plane(-98, 8, 98, 14, 0xe9dcc0, 0.06);                   // koridor utama timur–barat
plane(-52, -40, -46, 8, 0xe9dcc0, 0.05);
// jalan utama ke lapangan: dari belakang gedung kelas putra, lewat gerbang di pagar tanaman
plane(-56, -62, -26, -58, 0xe9dcc0, 0.055); plane(-52, -62, -46, -40, 0xe9dcc0, 0.055);
// jalan pintas di tengah (antara perpustakaan & lab) dan di sela gedung
plane(-2.2, -40, 2.2, -14, 0xe9dcc0, 0.055); plane(-30.6, -40, -27.1, -20, 0xe9dcc0, 0.055); plane(-16.8, -40, -13.3, -20, 0xe9dcc0, 0.055); plane(13.3, -40, 16.8, -20, 0xe9dcc0, 0.055); plane(27.1, -40, 30.6, -20, 0xe9dcc0, 0.055); plane(-52, 14, -46, 34, 0xe9dcc0, 0.05); plane(46, -40, 52, 8, 0xe9dcc0, 0.05); plane(46, 14, 52, 34, 0xe9dcc0, 0.05);  // koridor sayap
// taman & tempat santai
[[-40, -20, -32, -4], [32, -20, 40, -4], [8, 44, 30, 54], [-42, -66, -28, -40], [28, -66, 42, -40]]
  .forEach(([a, b, c, d]) => plane(Math.min(a, c), b, Math.max(a, c), d, 0x78bf5e, 0.04));

// lapangan sepak bola
const doorOutLater = [];
const FIELD = { ax: -24, az: -66, bx: 24, bz: -40 };
FIELD.cx = (FIELD.ax + FIELD.bx) / 2; FIELD.cz = (FIELD.az + FIELD.bz) / 2;
{
  plane(FIELD.ax - 2, FIELD.az - 2, FIELD.bx + 2, FIELD.bz + 2, 0x58ad4e, 0.05);
  const { ax, az, bx, bz, cx, cz } = FIELD, W = bx - ax, D = bz - az;
  for (let i = 0; i < 8; i += 2) plane(ax + i * 6, az, ax + i * 6 + 6, bz, 0x63b758, 0.055);
  const line = (x, z, w, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(0xffffff)); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.08, z); scene.add(m); };
  line(cx, az, W, 0.25); line(cx, bz, W, 0.25); line(ax, cz, 0.25, D); line(bx, cz, 0.25, D); line(cx, cz, 0.25, D);
  const ring = new THREE.Mesh(new THREE.RingGeometry(3, 3.25, 40), mat(0xffffff)); ring.rotation.x = -Math.PI / 2; ring.position.set(cx, 0.08, cz); scene.add(ring);
  [ax, bx].forEach((gx, i) => { const s = i ? 1 : -1; box(gx + s * 0.6, 1.1, cz - 2.4, 0.2, 2.2, 0.2, 0xffffff); box(gx + s * 0.6, 1.1, cz + 2.4, 0.2, 2.2, 0.2, 0xffffff); box(gx + s * 0.6, 2.2, cz, 0.2, 0.2, 5, 0xffffff); });
  label('Lapangan Sepak Bola', cx, 4, cz, 1.8);
  doorOutLater.push(['bola', 0, -37.2, 2.4]);
}

// pagar keliling
const fence = (x1, z1, x2, z2) => building(x1, z1, x2, z2, 1.4, 0xf0e7d4, 0x2f6fae);
fence(-100, 55.5, -7.4, 56.5); fence(7.4, 55.5, 100, 56.5); fence(-101, -72, -100, 56.5); fence(100, -72, 101, 56.5); fence(-101, -73, 101, -72);

// pagar tanaman pembatas area putra / putri (ada celah di koridor utama)
const hedge = (x, z1, z2) => { hedgeWall(x - 0.6, z1, x + 0.6, z2, 1.3); };
hedge(-WING, -71, -64); hedge(-WING, -56, 7);          // celah = gerbang utama ke lapangan dari area putra
{ // gapura kecil di celah pagar tanaman
  [-64.4, -55.6].forEach((z) => box(-WING, 1.6, z, 0.7, 3.2, 0.7, 0xf3efe2));
  box(-WING, 3.35, -60, 0.6, 0.4, 9.4, 0x2f8a5c);
  label('⚽ Jalan ke Lapangan', -WING, 4.6, -60, 0.9, true);
} hedge(-WING, 15, 55); hedge(WING, -71, 7); hedge(WING, 15, 55);
label('AREA PUTRA', -WING - 4, 4.2, 11, 1.6, true);
label('AREA PUTRI', WING + 4, 4.2, 11, 1.6, true);
box(-WING, 3.4, 7.2, 0.5, 6.8, 0.5, 0x2e4b80); box(-WING, 3.4, 14.8, 0.5, 6.8, 0.5, 0x2e4b80); sbox(-WING, 6.6, 11, 0.7, 0.4, 8.6, 0xfaf6ec); hipRoof(-WING, 11, 1, 8.6, 6.7, 0x2f6fae, 0.45, 0.6);
box(WING, 3.4, 7.2, 0.5, 6.8, 0.5, 0x8a3b5c); box(WING, 3.4, 14.8, 0.5, 6.8, 0.5, 0x8a3b5c); sbox(WING, 6.6, 11, 0.7, 0.4, 8.6, 0xfaf6ec); hipRoof(WING, 11, 1, 8.6, 6.7, 0xb04a6e, 0.45, 0.6);

const PEACH = 0xf6dcc4, RED = 0xe0623e, PINKWALL = 0xf6dde4, PLUM = 0xb04a6e;
const doorsOut = [];   // pintu yang bisa dimasuki: {id, x, z (titik picu), r, label}
function doorOut(id, x, z, r = 1.8) { doorsOut.push({ id, x, z, r }); }
doorOutLater.forEach((a) => doorOut(...a));

// ---------- gedung kelas per tingkat, per jenis ----------
const classDoors = {};     // nama kelas -> {x, z} titik picu di depan pintu
function classBlock(sign, zTop, grade, list, wall, roof) {
  const x1 = sign < 0 ? -95 : 55, x2 = sign < 0 ? -55 : 95;
  const b = building(x1, zTop, x2, zTop + 10, 7, wall, roof);
  windowBand(b, 'S', 2); windowBand(b, 'N', 2);
  label(`Gedung Kelas ${grade} ${sign < 0 ? 'Putra' : 'Putri'}`, b.cx, 10.2, b.cz, 1.6);
  list.forEach((c, i) => {
    const x = sign * (59 + i * 8), z = b.bz;
    door(x, z + 0.05, 'S', 0x8a5a2b, true);
    label(c, x, 3.35, z + 1.0, 0.9, true);
    classDoors[c] = { x, z: z + 2.2 };
  });
  // balkon lantai 2 dengan pagar, ditopang tiang ramping
  sbox(b.cx, 3.86, b.bz + 0.42, x2 - x1, 0.18, 0.84, 0xfaf6ec); sbox(b.cx, 4.78, b.bz + 0.78, x2 - x1, 0.1, 0.12, roof);
  for (let x = x1 + 0.3; x < x2; x += 0.8) sbox(x, 4.35, b.bz + 0.78, 0.07, 0.8, 0.07, 0xffffff);
  for (let i = 0; i <= 5; i++) scyl(x1 + 0.3 + i * 7.88, 1.9, b.bz + 0.78, 0.14, 0.16, 3.8, 0xfaf6ec, 10);
  plane(x1, zTop + 10, x2, zTop + 14, 0xe9d3a6, 0.05);   // selasar
  return b;
}
const byGrade = (g, side) => DATA.classes.filter((c) => c.startsWith(g + ' ' + side + ' '));
classBlock(-1, -46, 'X', byGrade('X', 'PA'), PEACH, RED);
classBlock(-1, -24, 'XI', byGrade('XI', 'PA'), PEACH, RED);
classBlock(-1, 18, 'XII', byGrade('XII', 'PA'), PEACH, RED);
classBlock(1, -46, 'X', byGrade('X', 'PI'), PINKWALL, PLUM);
classBlock(1, -24, 'XI', byGrade('XI', 'PI'), PINKWALL, PLUM);
classBlock(1, 18, 'XII', byGrade('XII', 'PI'), PINKWALL, PLUM);

// ---------- kantin & toilet terpisah ----------
function kantinBlock(sign, wall, roof) {
  const b = building(sign < 0 ? -95 : 75, 38, sign < 0 ? -75 : 95, 50, 4, wall, roof);
  door(b.cx, b.az - 0.05, 'N'); windowBand(b, 'N');
  label(sign < 0 ? 'Kantin Putra' : 'Kantin Putri', b.cx, 7.4, b.cz, 1.5);
  doorOut(sign < 0 ? 'kantinPA' : 'kantinPI', b.cx, b.az - 2);
}
kantinBlock(-1, 0xf3dcc0, 0xe8714a); kantinBlock(1, 0xf6dde4, 0xd9577a);
function toiletBlock(sign, color) {
  const b = building(sign < 0 ? -70 : 58, 40, sign < 0 ? -58 : 70, 50, 3.5, 0xeef0f5, 0x6b7079);
  door(b.cx, b.az - 0.05, 'N', color);
  label(sign < 0 ? 'Toilet Putra' : 'Toilet Putri', b.cx, 6.1, b.cz, 1.1);
  doorOut(sign < 0 ? 'toiletPA' : 'toiletPI', b.cx, b.az - 2);
}
toiletBlock(-1, 0x3b7dd8); toiletBlock(1, 0xe06aa0);

// ---------- masjid & tempat wudhu (putra di barat, putri di timur) ----------
const masjid = { ax: -14, az: -14, bx: 14, bz: 4 };
{
  const W = 0xfbf8ef, G = 0x2fa06c, L = 0xfdf0bf, H = 5.6;
  colliders.push({ x1: -14, z1: -14, x2: 14, z2: 4 });
  sbox(0, H / 2, -5, 28, H, 18, W); sbox(0, 0.3, -5, 28.4, 0.6, 18.4, 0xcfc6b2);
  sbox(0, H + 0.1, -5, 29, 0.34, 19, G); sbox(0, H + 0.55, -5, 28.4, 0.6, 18.4, W); sbox(0, H + 0.9, -5, 28.8, 0.16, 18.8, G); sbox(0, H + 0.93, -5, 27.2, 0.16, 17.2, 0xe9e2cf);
  door(-6, 4.05, 'S', 0x6b4a2b, true); door(6, 4.05, 'S', 0x6b4a2b, true);
  [-6, 6].forEach((x) => { stat(archGeo(3.9, 5.0, 0.12), G, x, 0, 4.0); stat(archGeo(3.4, 4.6, 0.16), 0xffffff, x, 0, 4.0); stat(archGeo(2.6, 4.2, 0.18), 0x9fd4ea, x, 0, 4.0); });
  [-11.6, -2.4, 0, 2.4, 11.6].forEach((x) => arch(x, 1.1, 4.0, 1.5, 3.1, 0, L));
  [-11, -7.5, -4, -0.5, 2].forEach((z) => { arch(14, 1.1, z, 1.5, 3.1, Math.PI / 2, L); arch(-14, 1.1, z, 1.5, 3.1, -Math.PI / 2, L); });
  [-11, -7, -3, 3, 7, 11].forEach((x) => arch(x, 1.1, -14, 1.5, 3.1, Math.PI, L));
  label('Pintu Putra', -6, 5.35, 5.7, 0.75); label('Pintu Putri', 6, 5.35, 5.7, 0.75);
  // rak & sepatu jamaah di kiri-kanan tiap pintu (tidak menghalangi pintu)
  [[-6, 0], [6, 1]].forEach(([dx, pi]) => [-1, 1].forEach((sd) => {
    const x0 = dx + sd * 2.55; [0.12, 0.4].forEach((y) => sbox(x0, y, 6.05, 1.5, 0.05, 0.42, 0xa9703f)); [-0.74, 0.74].forEach((d) => sbox(x0 + d, 0.25, 6.05, 0.06, 0.5, 0.42, 0x8a5a2b));
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { if ((i * 3 + r + pi + sd + 5) % 5 === 0) continue; [-0.065, 0.065].forEach((e) => { const x = x0 - 0.54 + i * 0.36 + e, y = r * 0.28 + 0.2; sbox(x, y, 6.06, 0.1, 0.08, 0.26, pi ? [0x4a3a34, 0x8a5a6a, 0x2b2b2b][i % 3] : [0x222226, 0x3b4a66, 0x5a3a22][i % 3]); sbox(x, y - 0.045, 6.06, 0.11, 0.02, 0.27, 0xf6f6f2); }); }
  }));
  doorOut('masjidPA', -6, 6.4); doorOut('masjidPI', 6, 6.4);
  // leher kubah berjendela lengkung, kubah utama, dan dua kubah kecil
  scyl(0, H + 1.9, -5, 5.5, 5.7, 2.0, W, 32); scyl(0, H + 2.95, -5, 5.85, 5.85, 0.26, G, 32);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; stat(archGeo(0.9, 1.35, 0.12), L, Math.sin(a) * 5.52, H + 1.2, -5 + Math.cos(a) * 5.52, { ry: a }); }
  onion(0, H + 3.0, -5, 5.5, 0x35a572, 40);
  [[-11, 1.2], [11, 1.2]].forEach(([x, z]) => { scyl(x, H + 1.35, z, 1.35, 1.4, 0.9, W, 18); scyl(x, H + 1.85, z, 1.5, 1.5, 0.16, G, 18); onion(x, H + 1.9, z, 1.35, 0x35a572, 18); });
  minaret(-12.3, -12.3); minaret(12.3, -12.3);
  label('Masjid', 0, 8.0, 4.9, 1.7);
  const wa = building(-28, -12, -18, 0, 3.5, 0xf8f8f8, 0x3b7dd8); windowBand(wa, 'E'); door(-18 + 0.05, -6, 'E'); label('Wudhu Putra', wa.cx, 6.7, wa.cz, 1.0);
  const wi = building(18, -12, 28, 0, 3.5, 0xf8f8f8, 0xd9577a); windowBand(wi, 'W'); door(18 - 0.05, -6, 'W'); label('Wudhu Putri', wi.cx, 6.7, wi.cz, 1.0);
  doorOut('wudhuPA', -15.8, -6); doorOut('wudhuPI', 15.8, -6);
}

// ---------- ruang Ustadz & ruang Ustadzah ----------
{
  const a = building(-34, 30, -12, 42, 4, 0xf3e0c8, 0x3b5e9e); windowBand(a, 'N'); door(a.cx, a.az - 0.05, 'N');
  label('Ruang Ustadz', a.cx, 7.4, a.cz, 1.4); doorOut('ruangPA', a.cx, a.az - 2);
  const b = building(12, 30, 34, 42, 4, 0xf3e0c8, 0x8a3b5c); windowBand(b, 'N'); door(b.cx, b.az - 0.05, 'N');
  label('Ruang Ustadzah', b.cx, 7.4, b.cz, 1.4); doorOut('ruangPI', b.cx, b.az - 2);
}
// ---------- perpustakaan, lab, UKS, kepala sekolah ----------
// deretan simetris: 3 gedung di kiri & 3 di kanan jalan tengah, lebar sama (10,3 m), jalan pintas 3,5 m, ±3 m dari pagar tanaman
[[-40.9, -30.6, 'Kantor Kepala Sekolah', 0xf3e0c8, 0xc98a5a], [-27.1, -16.8, 'TU & Bendahara', 0xe6eef3, 0x4a7a99], [-13.3, -3, 'Perpustakaan', 0xdde8f3, 0x6b7079], [3, 13.3, 'Lab Komputer', 0xdde8f3, 0x6b7079], [16.8, 27.1, 'UKS', 0xffffff, 0xc0392b], [30.6, 40.9, 'Koperasi Sekolah', 0xf3e0c8, 0xc98a5a]]
  .forEach(([x1, x2, n, w, r]) => { const b = building(x1, -30, x2, -22, 4, w, r); windowBand(b, 'S'); roofSign(n, b); /* semua gedung sejajar (z -30..-22); nama tertulis di atap */ door(b.cx, b.bz + 0.05, 'S', 0x9b6b3c); label(n, b.cx, 7.0, b.cz, n.length > 14 ? 1.0 : 1.3); if (n === 'Lab Komputer') { doorOut('lab', b.cx, b.bz + 2); label('🎮 Arcade', b.cx, 4.2, b.bz + 0.8, 0.8, true); }
    if (n === 'Perpustakaan') { doorOut('perpus', b.cx, b.bz + 2); label('📚 Baca', b.cx, 4.2, b.bz + 0.8, 0.8, true); }
    if (n === 'UKS') { doorOut('uks', b.cx, b.bz + 2); label('🩺 Berobat', b.cx, 4.2, b.bz + 0.8, 0.8, true); }
    if (n.startsWith('Kantor')) doorOut('kepsek', b.cx, b.bz + 2);
    if (n.startsWith('Koperasi')) doorOut('koperasi', b.cx, b.bz + 2);
    if (n.startsWith('TU')) { doorOut('tu', b.cx, b.bz + 2); label('💳 SPP', b.cx, 4.2, b.bz + 0.8, 0.8, true); } });

// ---------- gerbang & pos satpam ----------
{
  box(-6.6, 2.4, 56, 1.3, 4.8, 1.3, 0xf1e2c2); box(6.6, 2.4, 56, 1.3, 4.8, 1.3, 0xf1e2c2);
  colliders.push({ x1: -7.3, z1: 55.3, x2: -5.9, z2: 56.7 }, { x1: 5.9, z1: 55.3, x2: 7.3, z2: 56.7 });
  [-6.6, 6.6].forEach((x) => { sbox(x, 0.35, 56, 1.7, 0.7, 1.7, 0xb9b2a4); sbox(x, 4.6, 56, 1.6, 0.25, 1.6, 0x2f6fae); });
  sbox(0, 4.95, 56, 14.8, 0.55, 1.3, 0xfaf6ec); hipRoof(0, 56, 14.8, 1.6, 5.2, 0x3b7dd8, 0.5, 0.75);
  label(`Gerbang Utama ${SCHOOL.nama}`, 0, 7.1, 56, 1.2);
  const s = building(10, 45, 16, 52, 3, 0xffffff, 0x3b7dd8); windowBand(s, 'W'); label('Pos Satpam', s.cx, 5.4, s.cz, 0.9);
}
// ---------- lapangan upacara (lapangan utama) ----------
const UPC = { ax: -40, az: 15.5, bx: 40, bz: 29 };
plane(UPC.ax, UPC.az, UPC.bx, UPC.bz, 0xcfd8c4, 0.045);
[[UPC.ax, UPC.az, UPC.bx, UPC.az + 0.2], [UPC.ax, UPC.bz - 0.2, UPC.bx, UPC.bz], [UPC.ax, UPC.az, UPC.ax + 0.2, UPC.bz], [UPC.bx - 0.2, UPC.az, UPC.bx, UPC.bz]].forEach(([a, b, c, e]) => plane(a, b, c, e, 0xffffff, 0.07));
box(0, 0.3, 17.2, 6, 0.6, 2.2, 0x9b6b3c); box(0, 0.62, 17.2, 5.6, 0.06, 1.8, 0xb98652);          // mimbar pembina
// tiang bendera di tengah, tepat di belakang mimbar pembina
const flagPole = box(0, 5, 15.7, 0.2, 10, 0.2, 0xdddddd);
box(0, 0.2, 15.7, 1.4, 0.4, 1.4, 0xcfd6dc);
const flag = new THREE.Group(); { const r = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 0.03), mat(0xe53935)); r.position.set(0.95, 0.3, 0); flag.add(r); const w = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 0.03), mat(0xffffff)); w.position.set(0.95, -0.3, 0); flag.add(w); }
flag.position.set(0, 9.3, 15.7); scene.add(flag);
const LBL_UPC = label('Lapangan Upacara', 0, 3.6, 22, 1.4);
// pepohonan
for (let z = -66, i = 0; z < 54; z += 8, i++) { tree(-97.5, z, true, i % 2 === 0); tree(97.5, z, true, i % 2 === 0); }
for (let x = -92; x < 95; x += 9) { tree(x, -69); if (Math.abs(x) > 10) tree(x, 58.5, false); }
[[-42, 22], [42, 22], [-37, -16], [37, -16], [-37, -8], [37, -8], [-35.7, -37], [35.7, -37], [10, 48], [26, 50]]
  .forEach(([x, z]) => tree(x, z));
// semak dan bunga di taman
[[-39.5, -32.5, -19, -5], [32.5, 39.5, -19, -5], [-41, -29, -65, -41], [29, 41, -65, -41]].forEach(([x1, x2, z1, z2]) => {
  for (let i = 0; i < 9; i++) { const x = i % 2 ? x1 + 0.4 : x2 - 0.4, z = z1 + (z2 - z1) * (i + 0.5) / 9; SB.bushes.push([x, 0.3, z, 0.42]); SB.flowers.push([x, 0.62, z, 0.26]); }
  const cx = (x1 + x2) / 2, cz = (z1 + z2) / 2; sbox(cx, 0.45, cz, 2.2, 0.1, 0.6, 0xa9703f); sbox(cx, 0.8, cz - 0.3, 2.2, 0.45, 0.08, 0xa9703f); [-0.85, 0.85].forEach((d) => sbox(cx + d, 0.22, cz, 0.1, 0.44, 0.5, 0x3b4048)); colliders.push({ x1: cx - 1.1, x2: cx + 1.1, z1: cz - 0.35, z2: cz + 0.35 });   // bangku taman
});

// ---------- tempat-tempat (info lokasi) ----------
const places = [
  ['Gerbang Utama', 0, 50, 8], ['Pos Satpam', 13, 48, 5], ['Ruang Ustadz', -23, 28, 7], ['Ruang Ustadzah', 23, 28, 7],
  ['Masjid', 0, 6, 9], ['Wudhu Putra', -16, -6, 5], ['Wudhu Putri', 16, -6, 5], ['Lapangan Upacara', 0, 22, 30], ['Taman', -35, -50, 8], ['Taman', 35, -50, 8],
  ['Lapangan Sepak Bola', 0, -50, 22], ['Perpustakaan', -8.15, -20, 5], ['Lab Komputer', 8.15, -20, 5], ['UKS', 21.95, -20, 5], ['Kantor Kepala Sekolah', -35.75, -20, 5], ['TU & Bendahara', -21.95, -20, 5], ['Koperasi Sekolah', 35.75, -20, 5], ['Gerbang Lapangan (Putra)', -44, -60, 5], ['Jalan ke Lapangan', 0, -34, 4],
  ['Kantin Putra', -85, 35, 8], ['Kantin Putri', 85, 35, 8], ['Toilet Putra', -64, 37, 6], ['Toilet Putri', 64, 37, 6],
  ['Gedung Kelas X Putra', -75, -32, 18], ['Gedung Kelas XI Putra', -75, -10, 18], ['Gedung Kelas XII Putra', -75, 31, 18],
  ['Gedung Kelas X Putri', 75, -32, 18], ['Gedung Kelas XI Putri', 75, -10, 18], ['Gedung Kelas XII Putri', 75, 31, 18],
  ['Area Putra', -70, 11, 26], ['Area Putri', 70, 11, 26],
].map(([n, x, z, r]) => ({ n, x, z, r }));
