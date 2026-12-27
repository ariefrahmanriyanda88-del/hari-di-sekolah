
// =====================================================================
//  RUANGAN YANG DIBUKA: UKS, Lab Komputer, Kepala Sekolah & TU, Masjid (bisa dijelajahi)
// =====================================================================
const UKS = new THREE.Vector3(520, 0, -120), LABR = new THREE.Vector3(620, 0, -120), KEPS = new THREE.Vector3(620, 0, 120);
let roomSpots = [];           // titik interaksi di dalam ruangan aktif: {x, z, id}
function spot(origin, x, z, g) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.62, 24), new THREE.MeshBasicMaterial({ color: 0xffc83d })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.06, z); g.add(m);
  return { x: origin.x + x, z: origin.z + z };
}
// ---------- UKS ----------
const uks = makeHall(UKS, 18, 12, 0xf0f7fa, '#eef3f6', '#e0eaef', { tirai: 0x9fd3c7 });
const UKS_SPOTS = {};
{
  const { add } = uks;
  [-5, 0, 5].forEach((x) => { const g = uks.g; add(x, 0.45, -3.6, 2, 0.12, 3.6, 0xb9c4cc, true); iround(g, x, 0.62, -3.6, 1.9, 0.26, 3.5, 0xffffff, 0.25); iround(g, x, 0.82, -4.85, 1.5, 0.24, 0.65, 0xf2f7fb, 0.6); iround(g, x, 0.7, -2.95, 1.96, 0.26, 2.0, 0x7fc4b8, 0.25); ibox(g, x, 0.84, -3.85, 1.9, 0.04, 0.3, 0xe6f5f1);
    [-0.88, 0.88].forEach((a) => [-5.3, -1.9].forEach((z) => icyl(g, x + a, 0.22, z, 0.035, 0.035, 0.44, 0x9aa1a8, 8))); ibox(g, x, 0.85, -5.38, 1.9, 0.7, 0.07, 0xd7dfe5);
    iput(g, pGrid(40, 3, (u, v) => { const q = u < 0.5 ? u * 2 : (1 - u) * 2; return [(u < 0.5 ? 0.03 : -0.03) + 0.06 * Math.sin(q * 50), 2.7 - v * 2.4, -1.7 + q * 3.4, 0.95 + 0.1 * Math.sin(q * 50)]; }), 0x9fd3c7, x + 1.45, 0, -3.6); icyl(g, x + 1.45, 2.75, -3.6, 0.025, 0.025, 3.6, 0x9aa1a8, 8, { rx: Math.PI / 2 }); });                                                                        // ranjang + tirai
  add(7.6, 1.2, -5.2, 1.4, 2.4, 0.8, 0xffffff, true); add(7.6, 1.0, -4.79, 1.2, 1.5, 0.04, 0xcfe9f3); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) icyl(uks.g, 7.15 + i * 0.22, 0.55 + r * 0.45, -4.72, 0.06, 0.06, 0.24, [0xe0623e, 0x3b7dd8, 0x58ad4e, 0xf2a33a, 0xffffff][(i + r) % 5], 10);   // lemari obat
  bingkai(uks.g, 7.6, 2.12, -4.8, 0.5, 0.36, 0, (x, W, H) => { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#e53935'; x.beginPath(); x.arc(W * 0.47, H * 0.5, H * 0.36, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(W * 0.57, H * 0.5, H * 0.29, 0, 7); x.fill(); }, 0xffffff);   // bulan sabit merah
  bingkai(uks.g, -5.4, 2.2, -5.78, 2.4, 1.1, 0, poster('Cuci Tangan', ['Pakai sabun 20 detik', 'Sebelum makan & sesudah dari toilet'], '#fffdf6', '#2f8fb5'));
  add(-7.4, 0.5, 2.5, 1.2, 1, 2.2, 0xb98652, true);                                                                              // meja petugas
  add(5.5, 0.08, 3, 0.6, 0.12, 0.5, 0x555b63); add(5.5, 1.1, 2.8, 0.08, 2.2, 0.08, 0x9aa1a8);                                     // timbangan & pengukur tinggi
  bingkai(uks.g, 0.2, 2.2, -5.78, 3.2, 1.1, 0, kaligrafi('النَّظَافَةُ مِنَ الْإِيمَانِ'));
  const s = label('UKS · Unit Kesehatan Sekolah', 0, 0, 0, 0.6); scene.remove(s); s.position.set(0, 3.5, -5.7); uks.g.add(s);
  UKS_SPOTS.petugas = spot(UKS, -5.6, 2.5, uks.g);
  UKS_SPOTS.ranjang = spot(UKS, 3.2, -1.2, uks.g);
}
let uksPeople = [];
function enterUKS() {
  uksPeople.forEach((p) => scene.remove(p)); uksPeople = [];
  const pt = makePerson({ putri: true, shirt: 0xffffff, bottom: 0x3a3a3a, hijab: 0x8fd3c7 }); pt.position.set(UKS.x - 8.4, 0, UKS.z + 2.5); pt.rotation.y = Math.PI / 2; nameTag(pt, (SCHOOL.demo ? 'Ustadzah Rini' : 'Ustadzah Endang') + ' · Petugas UKS', 0.5); pt.name = SCHOOL.demo ? 'Ustadzah Rini' : 'Ustadzah Endang'; scene.add(pt); uksPeople.push(pt);
  const dd = doorsOut.find((d) => d.id === 'uks');
  enterHall('UKS', UKS, 12, { x: dd.x, z: dd.z + 1.5, rot: 0 }, () => {
    roomSpots = [{ ...UKS_SPOTS.petugas, id: 'uks-petugas' }, { ...UKS_SPOTS.ranjang, id: 'uks-ranjang' }];
    bubble(player, "Assalamu'alaikum…", 1500);
    setTimeout(() => bubble(pt, `Wa'alaikumussalam. Silakan ke meja, ${state.nama}, ceritakan keluhanmu.`, 2800), 900);
    toast('🩺 Dekati meja petugas untuk berobat');
  }, 'room');
}
const KELUHAN = {
  pusing: ['🤕 Pusing', 'Duduk atau berbaring sebentar, minum air putih, dan jangan lupa sarapan, ya. Kalau pusingnya tidak hilang, kami hubungi orang tuamu.'],
  perut: ['🤢 Sakit perut', 'Istirahat dulu di ranjang dan minum air hangat. Kalau makin sakit atau muntah, kami hubungi orang tuamu untuk dibawa ke dokter.'],
  luka: ['🩹 Luka kecil / lecet', 'Lukanya kita bersihkan dengan air bersih, lalu ditutup plester. Hati-hati kalau main bola, ya.'],
  lemas: ['😴 Badan lemas', 'Berbaring sebentar dan minum air putih. Pastikan cukup tidur dan makan teratur.'],
};
function uksPetugas() {
  modal(`<div class="tag">🩺 UKS</div><div class="big">Keluhan apa?</div><p class="muted">Petugas UKS akan memberi pertolongan pertama.</p>`,
    Object.entries(KELUHAN).map(([k, v]) => [v[0], () => {
      bubble(uksPeople[0], 'Baik, sebentar ya.', 1500);
      modal(`<div class="tag">🩺 ${SCHOOL.demo ? 'Ustadzah Rini' : 'Ustadzah Endang'} · Petugas UKS</div><p>${v[1]}</p><p class="muted">Di game ini hanya simulasi. Kalau benar-benar sakit, segera beri tahu guru atau orang tua.</p>`,
        [['🛏️ Berbaring istirahat sebentar', () => { closeModal(); uksRest(); }, 'main'], ['Terima kasih, Bu', closeModal, 'small']]);
    }, 'opt']).concat([['Tidak jadi', closeModal, 'small']]));
}
function uksRest() {
  paused = true;
  fade('Beristirahat sebentar di ranjang UKS…', 1600, () => {
    player.position.set(UKS.x + 3.2, 0, UKS.z - 1.2); player.rotation.y = 0;
    toast('Alhamdulillah, badan terasa lebih baik'); bubble(player, 'Alhamdulillah, sudah enakan.', 2000);
    paused = false;
  });
}
// ---------- Lab Komputer ----------
const labr = makeHall(LABR, 22, 14, 0xe6eef6, '#e6ebf0', '#d8dfe6', { tirai: 0x8fb2cf });
const LAB_PCS = [];
{
  const { add } = labr;
  for (let r = 0; r < 3; r++) {
    const z = -4 + r * 3.4;
    add(0, 0.4, z, 17, 0.8, 1.0, 0xb98652, true);
    for (let c = 0; c < 6; c++) {
      const x = -7 + c * 2.8;
      ibox(labr.g, x, 1.25, z - 0.25, 1.1, 0.68, 0.06, 0x1f2a36); ibox(labr.g, x, 1.25, z - 0.215, 1.0, 0.58, 0.02, [0x3b7dd8, 0x2f8a5c, 0x8f5fb0, 0xe0623e][(r + c) % 4]);
      add(x, 0.82, z + 0.15, 0.7, 0.03, 0.25, 0x3a3f46); icyl(labr.g, x + 0.5, 0.83, z + 0.15, 0.05, 0.06, 0.03, 0x24272c, 10); ibox(labr.g, x, 0.82, z - 0.25, 0.34, 0.03, 0.24, 0x24272c); ibox(labr.g, x, 0.9, z - 0.25, 0.08, 0.16, 0.05, 0x24272c); kursiKantor(labr.g, x, z + 1.0, Math.PI, 0x34506e);
      LAB_PCS.push({ x, z: z + 1.0, r, c });
    }
  }
  add(0, 1.95, -6.82, 6.2, 1.7, 0.08, 0x9aa1a8); add(0, 1.95, -6.78, 6, 1.5, 0.05, 0xffffff); bingkai(labr.g, -7, 2.2, -6.78, 2.6, 1.1, 0, poster('Tertib di Lab', ['Tangan bersih · Tanpa makanan', 'Matikan komputer setelah selesai'], '#fffdf6', '#3b5e9e')); bingkai(labr.g, 7, 2.2, -6.78, 2.6, 1.0, 0, kaligrafi('مَنْ جَدَّ وَجَدَ')); tanaman(labr.g, 10.2, -6.1); tanaman(labr.g, -10.2, 5.8); add(-8.8, 0.45, -5.6, 2, 0.9, 1, 0x9b6b3c, true);
  const s = label('Lab Komputer · 🎮 Arcade Edukasi', 0, 0, 0, 0.6); scene.remove(s); s.position.set(0, 3.5, -6.7); labr.g.add(s);
}
const LAB_FREE = LAB_PCS.find((p) => p.r === 2 && p.c === 3);
const LAB_SPOT = spot(LABR, LAB_FREE.x, LAB_FREE.z + 0.9, labr.g);
let labPeople = [];
function enterLabRoom() {
  labPeople.forEach((p) => { scene.remove(p); const i = npcs.indexOf(p); if (i >= 0) npcs.splice(i, 1); }); labPeople = [];
  const putri = meP();
  LAB_PCS.forEach((p, i) => { if (p === LAB_FREE || i % 3 === 1) return; const m = makePerson(studentModel(putri, i)); m.position.set(LABR.x + p.x, 0, LABR.z + p.z); m.rotation.y = Math.PI; sitPose(m, true); m.armL.rotation.x = m.armR.rotation.x = -1.2; scene.add(m); labPeople.push(m); });
  const labNm = SCHOOL.demo ? 'Ustadz Laboran' : 'Ustadz Syabirin';                // penjaga Lab Komputer
  const g = makePerson(teacherModel('L', 4)); g.position.set(LABR.x - 8.8, 0, LABR.z - 4.4); g.rotation.y = 0; nameTag(g, `${labNm} · Penjaga Lab`, 0.5);
  Object.assign(g, { fixed: true, kind: 'guru', putri: false, sapaan: 'Ustadz', name: labNm, greetDay: 0, homeRot: 0 }); npcs.push(g); scene.add(g); labPeople.push(g);
  const dd = doorsOut.find((d) => d.id === 'lab');
  enterHall('Lab Komputer', LABR, 14, { x: dd.x, z: dd.z + 1.5, rot: 0 }, () => {
    roomSpots = [{ ...LAB_SPOT, id: 'lab-pc' }];
    bubble(g, `Silakan pakai komputer yang kosong, ${state.nama}.`, 2600);
    toast('🎮 Duduk di komputer kosong (lingkaran kuning)');
  }, 'room');
}
// ---------- kursi untuk petugas/guru yang duduk ----------
function chairAt(g, x, z, rot, c = 0x2b2b2b) {
  kursiKantor(g, x, z, rot, c);
}
function piala(g, x, y, z) { icyl(g, x, y + 0.04, z, 0.09, 0.11, 0.08, 0x3a2a1e, 14); icyl(g, x, y + 0.13, z, 0.02, 0.05, 0.12, 0xf0c445, 10); iput(g, new THREE.LatheGeometry([[0.02, 0], [0.09, 0.05], [0.11, 0.14], [0.125, 0.24]].map(([a, b]) => new THREE.Vector2(a, b)), 16), 0xf5cf4f, x, y + 0.18, z); [-1, 1].forEach((s) => iput(g, new THREE.TorusGeometry(0.055, 0.013, 6, 12), 0xf0c445, x, y + 0.32, z + s * 0.13, { ry: Math.PI / 2 })); }
function seatPerson(p, wx, wz, rot) { p.position.set(wx, 0, wz); p.rotation.y = rot; sitPose(p, true); p.seated = true; p.homeRot = rot; }
// ---------- Kantor Kepala Sekolah & Wakil Kepala Sekolah ----------
//  depan: ruang tamu · belakang: 3 ruangan tertutup berpintu:
//  ruang kepala sekolah | ruang waka ustadz | ruang waka ustadzah (terpisah)
const KEPS_STAFF = [
  { n: 'Rusli Supriatna, S.Pd.', p: 'Ustadz Rusli', j: 'Kepala Sekolah', g: 'L', x: -8.75, look: 1 },
  { n: 'Mudiar Efendi, S.Pd.I.', p: 'Ustadz Mudiar', j: "Waka Ulumus Syar'i", g: 'L', x: -2.9, look: 2 },
  { n: 'Rahmat Doni, M.Sos., Gr.', p: 'Ustadz Rahmat', j: 'Waka Humas', g: 'L', x: 0, look: 3 },
  { n: 'Hendri Dunan, S.Pd', p: 'Ustadz Hendri', j: 'Waka Sarpras', g: 'L', x: 2.9, look: 4 },
  { n: 'Rustiyani', p: 'Ustadzah Rustiyani', j: 'Waka Kurikulum', g: 'P', x: 7.0, look: 1 },
  { n: 'Retmi Hartati, S.Sos', p: 'Ustadzah Retmi', j: 'Waka Kesiswaan', g: 'P', x: 10.6, look: 3 },
];
if (SCHOOL.demo) [['Ustadz Hasyim', 'L'], ['Ustadz Mahmud', 'L'], ['Ustadz Ridwan', 'L'], ['Ustadz Syamsul', 'L'], ['Ustadzah Khadijah', 'P'], ['Ustadzah Rosidah', 'P']].forEach(([p], i) => { KEPS_STAFF[i].p = p; KEPS_STAFF[i].n = p; });
const KEPS_Z = -6.5;   // posisi duduk di belakang meja
const keps = makeHall(KEPS, 26, 16, 0xf3e6cf, '#e8dcc4', '#dccfb4');
{
  const { add } = keps, H = 3.0, wl = 0xe9dcc2, tag = (t, x, y, z, sz = 0.5) => { const l = label(t, 0, 0, 0, sz); scene.remove(l); l.position.set(x, y, z); keps.g.add(l); };
  // dinding pemisah tiga ruangan belakang (z -8..-0.5)
  add(-4.5, H / 2, -4.25, 0.25, H, 7.5, wl, true); add(4.5, H / 2, -4.25, 0.25, H, 7.5, wl, true);
  // dinding depan masing-masing ruangan + pintu
  const front = (x1, x2, g1, g2) => { add((x1 + g1) / 2, H / 2, -0.5, g1 - x1, H, 0.25, wl, true); add((g2 + x2) / 2, H / 2, -0.5, x2 - g2, H, 0.25, wl, true); add((g1 + g2) / 2, 2.85, -0.5, g2 - g1, 0.3, 0.25, wl); addDoor(keps.g, g1, -0.5, g2 - g1, 2.6, 1); };
  front(-13, -4.5, -9.75, -7.75); front(-4.5, 4.5, -1, 1); front(4.5, 13, 7.8, 9.8);
  // ruang kepala sekolah
  add(-8.75, 0.45, -5.1, 3.4, 0.9, 1.3, 0x6b4a2b, true); add(-8.75, 0.93, -5.1, 3.5, 0.07, 1.4, 0x8a5a2b);
  add(-8.75, 1.15, -4.6, 1.1, 0.25, 0.04, 0x2f6b4a);
  add(-12.5, 1.2, -5.0, 0.6, 2.4, 2.8, 0x8a5a2b, true); [0, 1, 2].forEach((r) => [0, 1, 2].forEach((c) => piala(keps.g, -12.1, 0.42 + r * 0.7, -6.0 + c * 0.9)));
  add(-6.2, 2.1, -7.85, 1.4, 0.45, 0.04, 0xe53935); add(-6.2, 1.65, -7.85, 1.4, 0.45, 0.04, 0xffffff);
  bingkai(keps.g, -10.9, 2.15, -7.78, 1.9, 0.9, 0, kaligrafi('بِسْمِ اللّٰهِ')); tanaman(keps.g, -5.2, -7.2, 0.95);
  [-9.9, -7.6].forEach((x) => chairAt(keps.g, x, -3.4, Math.PI, 0x3b5e9e));   // kursi tamu di depan meja
  tag('Ruang Kepala Sekolah', -8.75, 3.5, -0.6, 0.42);
  tag('Ruang Waka · Ustadz', 0, 3.5, -0.6, 0.42);
  tag('Ruang Waka · Ustadzah', 8.8, 3.5, -0.6, 0.42);
  add(0, 2.1, -7.85, 3.6, 1.3, 0.05, 0xffffff); tag('Struktur Sekolah', 0, 3.0, -7.7, 0.32);
  add(12.6, 1.1, -5.5, 0.6, 2.2, 2.2, 0x8a5a2b, true);                     // lemari arsip ustadzah
  KEPS_STAFF.forEach((w, i) => {
    chairAt(keps.g, w.x, KEPS_Z, 0);
    if (i === 0) return;
    add(w.x, 0.4, -5.2, 2.0, 0.8, 1.0, 0x8a5a2b, true); add(w.x, 0.83, -5.2, 2.1, 0.06, 1.1, 0xa8774a);
    add(w.x + 0.6, 1.1, -5.4, 0.5, 0.35, 0.06, 0x333a40);
    add(w.x - 0.3, 0.95, -4.8, 0.9, 0.18, 0.06, 0xf5f0e0); tag(w.j, w.x - 0.3, 1.4, -4.7, 0.26);
  });
  // ruang tamu (depan kiri)
  add(-12.3, 0.4, 4.2, 1.1, 0.8, 3.6, 0x2f6b4a, true); add(-9.6, 0.4, 1.6, 3.4, 0.8, 1.1, 0x2f6b4a, true);
  add(-9.4, 0.25, 4.2, 2.4, 0.5, 1.3, 0x9b6b3c, true); add(-9.4, 0.53, 4.2, 2.5, 0.05, 1.4, 0xc9a26b);
  [[-9.9, 4.0], [-8.9, 4.4]].forEach(([x, z]) => { icyl(keps.g, x, 0.57, z, 0.17, 0.12, 0.03, 0xffffff, 18); icyl(keps.g, x, 0.65, z, 0.09, 0.06, 0.13, 0xffffff, 16); }); tanaman(keps.g, 12.2, 7.0);
  add(-12.3, 0.6, 7.2, 0.7, 1.2, 0.7, 0x7a4a2a); add(-12.3, 1.6, 7.2, 1.1, 1.0, 1.1, 0x3f8f44);
  tag('Ruang Tamu', -9.6, 2.5, 6.6, 0.45);
  // meja penerima tamu (depan kanan)
  add(5, 0.55, 5.4, 2.6, 1.1, 0.8, 0xb98652, true); chairAt(keps.g, 5, 4.4, 0);
}
let kepsPeople = [];
function enterKepsek() {
  kepsPeople.forEach((p) => { scene.remove(p); const i = npcs.indexOf(p); if (i >= 0) npcs.splice(i, 1); }); kepsPeople = [];
  KEPS_STAFF.forEach((w, i) => {
    const p = makePerson(teacherModel(w.g, w.look));
    Object.assign(p, { fixed: true, kind: 'guru', role: 'kepsek', jab: w.j, putri: w.g === 'P', sapaan: w.g === 'P' ? 'Ustadzah' : 'Ustadz', name: w.p, greetDay: 0 });
    seatPerson(p, KEPS.x + w.x, KEPS.z + KEPS_Z, 0);
    nameTag(p, i === 0 ? `${w.p} · ${w.j}` : w.p, 0.42, 2.4);
    scene.add(p); npcs.push(p); kepsPeople.push(p);
  });
  const r = makePerson(teacherModel('L', 5));
  Object.assign(r, { fixed: true, kind: 'guru', putri: false, sapaan: 'Ustadz', name: 'Penerima Tamu', greetDay: 0 });
  seatPerson(r, KEPS.x + 5, KEPS.z + 4.4, 0); nameTag(r, 'Penerima Tamu', 0.42, 2.4);
  scene.add(r); npcs.push(r); kepsPeople.push(r);
  const dd = doorsOut.find((d) => d.id === 'kepsek');
  enterHall('Kantor Kepala Sekolah', KEPS, 16, { x: dd.x, z: dd.z + 1.5, rot: 0 }, () => {
    roomSpots = [{ ...KEPS_SPOTS.tamu, id: 'keps-tamu' }];
    say([{ p: player, t: "Assalamu'alaikum… permisi." }, { p: r, t: `Wa'alaikumussalam, ${state.nama}. Silakan duduk dulu di ruang tamu, ya.`, e: 'senang' }]);
    toast('Ruang tamu di kiri · ruangan Kepala Sekolah & Waka di belakang');
  }, 'room');
}
const KEPS_SPOTS = { tamu: spot(KEPS, -6.6, 4.2, keps.g) };
function kepsTamu() {
  paused = true;
  fade('Duduk di ruang tamu…', 900, () => {
    player.position.set(KEPS.x - 6.6, 0, KEPS.z + 4.2); player.rotation.y = -Math.PI / 2; paused = false;
    setTimeout(() => say([{ p: kepsPeople[0], t: `${state.nama}, silakan masuk ke ruangan saya.`, e: 'senang',
      ch: [['"Baik, Ustadz. Terima kasih."', () => {}], ['"Afwan Ustadz, saya hanya mampir."', () => say([{ p: kepsPeople[0], t: 'Tidak apa-apa. Belajar yang rajin, ya!', e: 'senang' }])]] }]), 600);
    toast('Dipanggil Kepala Sekolah — masuk lewat pintu ruangannya, lalu ketuk 💬 Sapa');
  });
}
// ---------- Gedung Tata Usaha & Bendahara (LKMS) ----------
//  depan: lobi + ruang tamu TU · kiri: Kantor TU (berpintu) · kanan: Ruang Bendahara (berpintu, ada antrean)
const TUR = new THREE.Vector3(720, 0, 120);
// [nama, jabatan, L/P, model, x, z]  (duduk menghadap +z, meja di depannya)
const TU_STAFF = [
  ['Ustadz Dede', 'Kepala TU', 'L', 1, -6.8, -9.0],
  ['Ustadzah Ridanty', 'Staf TU', 'P', 2, -11.2, -9.0],
  ['Ustadz Rifzen', 'Staf TU', 'L', 3, -3.2, -9.0],
  ['Ustadzah Santi', 'Staf TU', 'P', 4, -14.8, -9.0],
  ['Ustadz Sakti', 'Bendahara Sekolah', 'L', 2, 4.0, -8.6],
  ['Ustadzah Sakinah', 'Bendahara LKMS', 'P', 1, 12.5, -8.6],
];
if (SCHOOL.demo) ['Ustadz Darmawan', 'Ustadzah Nurul', 'Ustadz Hanafi', 'Ustadzah Siti', 'Ustadz Bahar', 'Ustadzah Mutia'].forEach((p, i) => (TU_STAFF[i][0] = p));
// gedung diperluas: lebar 34, dalam 24 · ruangan di belakang (z -12..0), lobi lapang di depan (z 0..12)
const tur = makeHall(TUR, 34, 24, 0xe6eef3, '#dde6ec', '#cfdbe3', { tirai: 0x8fb2cf });
const TU_SPOTS = {}, TU_Q = -6.0, TU_LOKET = [4.0, 12.5];
{
  const { add } = tur, H = 3.0, wl = 0xd5e0e8, tag = (t, x, y, z, sz = 0.42) => { const l = label(t, 0, 0, 0, sz); scene.remove(l); l.position.set(x, y, z); tur.g.add(l); };
  const wallX = (z, x1, x2, g1, g2) => {                  // dinding depan ruangan dengan pintu di g1..g2
    add((x1 + g1) / 2, H / 2, z, g1 - x1, H, 0.25, wl, true); add((g2 + x2) / 2, H / 2, z, x2 - g2, H, 0.25, wl, true);
    add((g1 + g2) / 2, 2.85, z, g2 - g1, 0.3, 0.25, wl); addDoor(tur.g, g1, z, g2 - g1, 2.6, 1);
  };
  // sekat antar-ruang: TU ustadzah (x -17..-9) | TU ustadz (x -9..-1) | ruang bendahara (x -1..17)
  add(-9, H / 2, -6, 0.25, H, 12, wl, true); add(-1, H / 2, -6, 0.25, H, 12, wl, true);
  // dinding depan + pintu lebar (2,2 m); ruang bendahara punya dua pintu, satu untuk tiap loket
  (() => { const z = 0;
    add(-15.6, H / 2, z, 2.8, H, 0.25, wl, true); add(-10.5, H / 2, z, 3.0, H, 0.25, wl, true); add(-13.1, 2.85, z, 2.2, 0.3, 0.25, wl); addDoor(tur.g, -14.2, z, 2.2, 2.6, 1);   // TU ustadzah
    add(-7.6, H / 2, z, 2.8, H, 0.25, wl, true); add(-2.5, H / 2, z, 3.0, H, 0.25, wl, true); add(-5.1, 2.85, z, 2.2, 0.3, 0.25, wl); addDoor(tur.g, -6.2, z, 2.2, 2.6, 1);     // TU ustadz
  })();
  add(0.95, H / 2, 0, 3.9, H, 0.25, wl, true); add(8.35, H / 2, 0, 6.5, H, 0.25, wl, true); add(15.4, H / 2, 0, 3.2, H, 0.25, wl, true);
  add(4.0, 2.85, 0, 2.2, 0.3, 0.25, wl); add(12.7, 2.85, 0, 2.2, 0.3, 0.25, wl);
  addDoor(tur.g, 2.9, 0, 2.2, 2.6, 1); addDoor(tur.g, 11.6, 0, 2.2, 2.6, 1);
  // --- kantor TU: meja & kursi tiap petugas ---
  TU_STAFF.slice(0, 4).forEach(([, jab, , , x, z]) => { chairAt(tur.g, x, z, 0); add(x, 0.4, z + 1.05, 2.0, 0.8, 0.9, 0x8a5a2b, true); add(x + 0.55, 1.05, z + 0.95, 0.5, 0.35, 0.06, 0x333a40); add(x - 0.4, 0.95, z + 1.45, 0.9, 0.18, 0.06, 0xf5f0e0); tag(jab, x - 0.4, 1.35, z + 1.55, 0.24); });
  add(-16.4, 1.1, -5.5, 0.7, 2.2, 1.8, 0x8a5a2b, true); add(-1.7, 1.1, -5.5, 0.7, 2.2, 1.8, 0x8a5a2b, true);   // lemari arsip
  tag('TU · Ustadzah', -13, 3.5, -0.1, 0.4); tag('TU · Ustadz', -5, 3.5, -0.1, 0.4);
  // --- ruang bendahara: meja loket panjang di belakang, kaca, dua jalur antrean bertali ---
  add(8, 0.55, -7.2, 18, 1.1, 0.8, 0xb98652, true);
  TU_LOKET.forEach((x) => { [-2.2, 2.2].forEach((d) => ibox(tur.g, x + d, 1.78, -7.2, 0.08, 1.4, 0.08, 0x9b6b3c)); ibox(tur.g, x, 2.46, -7.2, 4.5, 0.1, 0.1, 0x9b6b3c); const m = new THREE.Mesh(new THREE.BoxGeometry(4.3, 1.2, 0.03), new THREE.MeshLambertMaterial({ color: 0xcfeaf7, transparent: true, opacity: 0.35, depthWrite: false })); m.position.set(x, 1.85, -7.2); tur.g.add(m); }); add(8.25, 1.5, -7.2, 0.12, 2.0, 0.9, 0x8a9aa6, true);
  TU_STAFF.slice(4).forEach(([, , , , x, z]) => { chairAt(tur.g, x, z, 0); add(x, 1.35, -7.45, 0.55, 0.4, 0.06, 0x333a40); });
  TU_LOKET.forEach((x) => {
    [-1.4, 1.4].forEach((dx) => { [-6.2, -4.0, -1.8].forEach((z) => add(x + dx, 0.5, z, 0.12, 1.0, 0.12, 0x9aa1a8, true)); add(x + dx, 0.85, -4.0, 0.05, 0.06, 4.4, 0xc0392b); });
    for (let i = 0; i < 3; i++) add(x, 0.04, -5.4 + i * 1.4, 1.0, 0.03, 0.08, 0xffd84d);
  });
  tag('Ruang Bendahara', 8, 3.5, -0.1); tag('Bendahara Sekolah · SPP', 4.0, 2.9, -7.3, 0.34); tag('Bendahara LKMS', 12.5, 2.9, -7.3, 0.34);
  add(16.4, 1.1, -10.6, 0.7, 2.2, 1.8, 0x8a5a2b, true);
  // --- lobi: ruang tamu TU di kiri depan (jauh dari pintu kantor), kursi tunggu bendahara di kanan ---
  add(-16.3, 0.4, 7.0, 1.1, 0.8, 3.6, 0x3b5e9e, true); add(-13.6, 0.4, 9.9, 3.6, 0.8, 1.1, 0x3b5e9e, true);
  add(-13.4, 0.25, 7.0, 2.2, 0.5, 1.2, 0x9b6b3c, true); add(-13.4, 0.53, 7.0, 2.3, 0.05, 1.3, 0xc9a26b);
  add(-16.3, 0.6, 10.9, 0.7, 1.2, 0.7, 0x7a4a2a); add(-16.3, 1.6, 10.9, 1.1, 1.0, 1.1, 0x3f8f44);
  tag('Ruang Tamu TU', -13.6, 2.4, 8.6, 0.4);
  for (let i = 0; i < 5; i++) { const x = 8.6 + i * 1.1; colliders.push({ x1: TUR.x + x - 0.45, z1: TUR.z + 5.95, x2: TUR.x + x + 0.45, z2: TUR.z + 6.85 }); iround(tur.g, x, 0.45, 6.4, 0.9, 0.14, 0.8, 0xa84a70, 0.4); iround(tur.g, x, 0.85, 6.78, 0.88, 0.66, 0.12, 0xa84a70, 0.45); icyl(tur.g, x, 0.2, 6.4, 0.04, 0.05, 0.4, 0x9aa1a8, 8); } ibox(tur.g, 10.8, 0.34, 6.4, 5.2, 0.07, 0.1, 0x9aa1a8); tanaman(tur.g, 15.9, 10.8, 1.25); tanaman(tur.g, 6.9, 6.5);
  bingkai(tur.g, -13, 2.2, -11.78, 3, 1.1, 0, kaligrafi('الْأَمَانَة')); bingkai(tur.g, -5, 2.2, -11.78, 3, 1.2, 0, poster('Layanan TU', ['Surat · Legalisir · Data siswa', 'Senin–Jumat 07.30–15.30'], '#fffdf6', '#4a7a99'));
  tag('Kursi tunggu bendahara', 10.8, 1.5, 6.4, 0.3);
  TU_SPOTS.tu = spot(TUR, -5, -6.4, tur.g); TU_SPOTS.tu2 = spot(TUR, -13, -6.4, tur.g);   // di depan meja petugas, bukan di pintu TU_SPOTS.tamu = spot(TUR, -11.6, 5.2, tur.g);
  TU_SPOTS.spp = spot(TUR, 4.0, -4.3, tur.g); TU_SPOTS.lkms = spot(TUR, 12.5, -4.3, tur.g);   // antre di belakang murid, dekat loket
}
let tuPeople = [], tuQueue = [];
function enterTU() {
  tuPeople.concat(tuQueue).forEach((p) => { scene.remove(p); const i = npcs.indexOf(p); if (i >= 0) npcs.splice(i, 1); }); tuPeople = []; tuQueue = [];
  TU_STAFF.forEach(([nm, jab, g, look, x, z]) => {
    const p = makePerson(teacherModel(g, look));
    Object.assign(p, { fixed: true, kind: 'guru', role: 'tu', jab, putri: g === 'P', sapaan: g === 'P' ? 'Ustadzah' : 'Ustadz', name: nm, greetDay: 0 });
    seatPerson(p, TUR.x + x, TUR.z + z, 0); nameTag(p, nm, 0.38, 2.35);
    scene.add(p); npcs.push(p); tuPeople.push(p);
  });
  // murid yang sedang antre di depan loket (sesuai jenis kelamin pemain)
  const putri = meP();
  TU_LOKET.forEach((x, i) => {
    const q = makePerson(studentModel(putri, i + 2)); q.position.set(TUR.x + x, 0, TUR.z + TU_Q); q.rotation.y = Math.PI;
    if (q.bag) q.bag.visible = false;
    Object.assign(q, { fixed: true, kind: 'siswa', putri, name: (putri ? NAMES_PI : NAMES_PA)[i + 3], homeRot: Math.PI });
    scene.add(q); npcs.push(q); tuQueue.push(q);
  });
  const dd = doorsOut.find((d) => d.id === 'tu');
  enterHall('Tata Usaha & Bendahara', TUR, 24, { x: dd.x, z: dd.z + 1.5, rot: 0 }, () => {
    roomSpots = [{ ...TU_SPOTS.tu, id: 'tu-tu' }, { ...TU_SPOTS.tu2, id: 'tu-tu2' }, { ...TU_SPOTS.tamu, id: 'tu-tamu' }, { ...TU_SPOTS.spp, id: 'tu-spp' }, { ...TU_SPOTS.lkms, id: 'tu-lkms' }];
    say([{ p: player, t: "Assalamu'alaikum…" }, { p: tuPeople[0], t: `Wa'alaikumussalam. Urusan surat ke kantor TU di kiri, bayar SPP atau LKMS di ruang bendahara sebelah kanan.`, e: '' }]);
  }, 'room');
}
// maju ke loket setelah murid di depan selesai
function tuServe(i, then) {
  const q = tuQueue[i], x = TUR.x + TU_LOKET[i];
  paused = true;
  if (q && q.visible) { bubble(q, 'Terima kasih, Ustadz/ah.', 1300); setTimeout(() => { q.visible = false; }, 1300); }
  setTimeout(() => { player.position.set(x, 0, TUR.z + TU_Q); player.rotation.y = Math.PI; paused = false; then(); }, q && q.visible ? 1500 : 200);
}
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
function tuAction(id) {
  if (id === 'tu-tamu') { player.position.set(TUR.x - 13.4, 0, TUR.z + 5.6); player.rotation.y = Math.PI; bubble(tuPeople[2], 'Silakan tunggu sebentar di ruang tamu.', 2200); return; }
  if (id === 'tu-tu' || id === 'tu-tu2') {
    bubble(tuPeople[id === 'tu-tu2' ? 1 : 2], 'Ada keperluan apa?', 1500);
    return modal(`<div class="tag">🗂️ Tata Usaha · Kepala TU Ustadz Dede</div><div class="big">Layanan administrasi</div><p class="muted">Pilih keperluanmu (simulasi)</p>`,
      [['📄 Minta surat keterangan siswa', () => { modal(`<div class="tag">🗂️ Tata Usaha</div><p>Surat keterangan siswa atas nama <b>${esc(state.nama)}</b> (kelas ${esc(state.cls)}) akan selesai besok. Jangan lupa mengucapkan terima kasih 😊</p>`, [['Jazakumullah khairan', closeModal, 'main']]); }, 'opt'],
        ['🪪 Kartu pelajar hilang', () => { modal(`<div class="tag">🗂️ Tata Usaha</div><p>Isi formulir kehilangan dan bawa pas foto. Kartu baru dicetak dalam 3 hari.</p>`, [['Baik, terima kasih', closeModal, 'main']]); }, 'opt'],
        ['Tidak jadi', closeModal, 'small']]);
  }
  if (id === 'tu-spp') return tuServe(0, () => sppDialog());
  if (id === 'tu-lkms') return tuServe(1, () => lkmsDialog());
}
function sppDialog() {
  {
    state.spp = state.spp || {};
    const bl = BULAN[new Date().getMonth()], key = new Date().getFullYear() + '-' + bl, lunas = state.spp[key];
    bubble(tuPeople[4], lunas ? 'SPP bulan ini sudah lunas.' : 'Mau bayar SPP?', 1600);
    return modal(`<div class="tag">💳 Bendahara Sekolah · Ustadz Sakti</div><div class="big">SPP ${bl}</div>
      <p>${lunas ? '✅ Sudah <b>LUNAS</b>. Terima kasih.' : 'Status: <b>belum dibayar</b>.<br><span class="muted">Ini simulasi; tidak ada uang sungguhan.</span>'}</p>`,
      lunas ? [['Tutup', closeModal, 'main']] : [['💵 Bayar SPP bulan ini', () => {
        state.spp[key] = true; addPts(3); save(); Audio.sfx('ok');
        bubble(tuPeople[4], 'Barakallahu fiik. Ini kuitansinya.', 2200);
        modal(`<div class="tag">🧾 Kuitansi</div><div class="big">LUNAS</div><p>Telah diterima pembayaran SPP bulan <b>${bl}</b> dari <b>${esc(state.nama)}</b> (${esc(state.cls)}).</p><p class="muted">Simpan kuitansi dengan baik. +3 ⭐ karena tertib administrasi.</p>`, [['Jazakumullah khairan', closeModal, 'main']]);
      }, 'main'], ['Nanti saja', closeModal, 'small']]);
  }
}
function lkmsDialog() {
  bubble(tuPeople[5], 'Ada yang bisa dibantu?', 1600);
  modal(`<div class="tag">💰 Bendahara LKMS · Ustadzah Sakinah</div><div class="big">Layanan LKMS</div><p>Pembayaran dan tabungan melalui LKMS dilayani di loket ini. Simpan bukti transaksi dengan baik.</p><p class="muted">Simulasi, tidak ada uang sungguhan.</p>`,
    [['💵 Menabung (simulasi)', () => { addPts(2); save(); Audio.sfx('ok'); bubble(tuPeople[5], 'Barakallahu fiik, semoga berkah.', 2000); modal(`<div class="tag">🧾 Bukti setoran LKMS</div><p>Setoran tabungan atas nama <b>${esc(state.nama)}</b> (${esc(state.cls)}) diterima. +2 ⭐ karena rajin menabung.</p>`, [['Jazakillah khairan, Ustadzah', closeModal, 'main']]); }, 'main'], ['Jazakillah khairan, Ustadzah', closeModal, 'small']]);
}
// ---------- Masjid: masuk & jelajahi bagian dalam ----------
const MW = { spawnPA: [-11, -2], spawnPI: [-11, 8.5] };
{
  // dinding & tabir sebagai pembatas saat berjalan di dalam masjid
  [[-14.2, -12, -13.8, 12], [13.8, -12, 14.2, 12], [-14, -12.2, 14, -11.8], [-14, 11.8, 14, 12.2], [-14, 2.0, 14, 2.4], [-1.6, -12, 1.6, -11.3], [2.4, -11.4, 4, -9.8]]
    .forEach(([x1, z1, x2, z2]) => colliders.push({ x1: MSJ.x + x1, z1: MSJ.z + z1, x2: MSJ.x + x2, z2: MSJ.z + z2 }));
  [[11.5, -10.6], [11.5, 10.4]].forEach(([x, z]) => {             // rak mushaf
    mbox(x, 0.7, z, 2.4, 1.4, 0.6, 0x8a5a2b); for (let i = 0; i < 8; i++) mbox(x - 1 + i * 0.28, 0.95, z + 0.05, 0.2, 0.4, 0.4, [0x2f6b4a, 0x8a3b5c, 0x3b5e9e][i % 3]);
    colliders.push({ x1: MSJ.x + x - 1.3, z1: MSJ.z + z - 0.4, x2: MSJ.x + x + 1.3, z2: MSJ.z + z + 0.4 });
  });
}
const MW_SPOTS = {
  PA: { dhuha: spot(MSJ, 0, -5, ms), ngaji: spot(MSJ, 11.5, -9, ms), exit: spot(MSJ, -12.6, -2, ms) },
  PI: { dhuha: spot(MSJ, 0, 6.5, ms), ngaji: spot(MSJ, 11.5, 9, ms), exit: spot(MSJ, -12.6, 8.5, ms) },
};
function enterMasjidWalk() {
  jamaah.forEach((p) => ms.remove(p)); jamaah = []; if (imam) { ms.remove(imam); imam = null; }
  const me = meP(), sd = me ? 'PI' : 'PA', sp = me ? MW.spawnPI : MW.spawnPA;
  sideJamaah.forEach((p) => ms.remove(p)); sideJamaah = [];
  const z0 = me ? 5.6 : -6.4;
  [[-6, 0], [-3.5, 1.6], [5, 0.8], [7, 2.2]].forEach(([x, dz], i) => {
    const m = makePerson(me ? { putri: true, shirt: 0xffffff, bottom: 0xffffff, hijab: 0xffffff, skin: SKINS[i % 4] } : { shirt: 0xffffff, bottom: 0x6d6f73, peci: i % 3 === 0 ? 0xffffff : null, hair: i % 4, hairC: HAIRC[i % 3], tie: false, skin: SKINS[i % 4] });
    m.position.set(x, 0, z0 + dz); m.rotation.y = Math.PI; m.base = m.position.clone(); m.baseRot = Math.PI; m.cyc = i * 1.7; m.lepasSepatu(true); ms.add(m); sideJamaah.push(m);
  });
  savedObj = savedObj || objective;
  const md = doorsOut.find((d) => d.id === (me ? 'masjidPI' : 'masjidPA'));
  fade('Masuk masjid…', 700, () => {
    zone = 'masjidin'; interior = { origin: MSJ, D: 24, out: { x: md.x, z: md.z + 2, rot: 0 } };
    player.lepasSepatu(true); player.base = null; player.position.set(MSJ.x + sp[0], 0, MSJ.z + sp[1]); player.rotation.y = Math.PI / 2;
    camera.position.copy(intOff()).add(player.position);
    roomSpots = [{ ...MW_SPOTS[sd].dhuha, id: 'm-dhuha' }, { ...MW_SPOTS[sd].ngaji, id: 'm-ngaji' }, { ...MW_SPOTS[sd].exit, id: 'm-exit' }];
    lastTrig = computeHit(); paused = false; hud();
    setTimeout(() => toast(`👞 Sepatu ditaruh di rak depan masjid${me ? ' (kaus kaki tetap dipakai)' : ''}`), 2100);
    toast(`🕌 Lingkaran kuning: ${dhuhaTime() ? 'Sholat Dhuha' : 'Sholat sunnah'} · Mengaji · Keluar`);
  });
}
function roomAction(id) {
  if (id.startsWith('yys-')) return yysAction(id);
  if (id.startsWith('kop-')) return kopAction(id);
  if (id === 'wudhu') return wudhuSteps(afterWudhuDone);
  if (id.startsWith('toilet-')) return toiletAction(id);
  if (id === 'keps-tamu') return kepsTamu();
  if (id.startsWith('tu-')) return tuAction(id);
  if (id === 'uks-petugas') return uksPetugas();
  if (id === 'uks-ranjang') return uksRest();
  if (id === 'lab-pc') { player.position.set(LABR.x + LAB_FREE.x, 0, LABR.z + LAB_FREE.z); player.rotation.y = Math.PI; return openLab(); }
  if (id === 'm-exit') { paused = true; sideJamaah.forEach((p) => ms.remove(p)); sideJamaah = []; fade('Keluar masjid…', 600, () => { goOutside(interior.out.x, interior.out.z, 0); restoreObjective(); }); return; }
  if (id === 'm-dhuha' || id === 'm-ngaji') {
    if (!hasWudhu) return modal(`<div class="tag">🕌 Masjid</div><div class="big">Berwudhu dulu, ya</div><p>Sebelum ${id === 'm-dhuha' ? 'sholat' : 'memegang mushaf'}, berwudhu di tempat wudhu.</p>`,
      [['Ke tempat wudhu', () => { closeModal(); paused = true; sideJamaah.forEach((p) => ms.remove(p)); sideJamaah = []; fade('Keluar masjid…', 600, () => { goOutside(interior.out.x, interior.out.z, 0); goWudhuFor(id === 'm-dhuha' ? 'Dhuha' : 'mengaji'); }); }, 'main'], ['Nanti', closeModal, 'small']]);
    paused = true; return id === 'm-dhuha' ? dhuhaScene() : mengajiScene();
  }
}

// ---------- Tempat wudhu & toilet (bisa dimasuki kapan saja) ----------
const WDR = new THREE.Vector3(820, 0, 120), TLR = new THREE.Vector3(820, 0, -120);
const AIR = [];   // air hanya mengalir di keran yang sedang dipakai
const wdr = makeHall(WDR, 18, 12, 0xdfeef6, '#d3e6f0', '#c4dbe8', { tanpaJendela: true });
const WD_SPOTS = {};
{
  const { add } = wdr, tag = (t, x, y, z, sz = 0.45) => { const l = label(t, 0, 0, 0, sz); scene.remove(l); l.position.set(x, y, z); wdr.g.add(l); };
  colliders.push({ x1: WDR.x - 8, z1: WDR.z - 5.8, x2: WDR.x + 8, z2: WDR.z - 4.6 }); ibox(wdr.g, 0, 0.42, -4.66, 16, 0.84, 0.14, 0x7fb0c4); ibox(wdr.g, 0, 0.42, -5.75, 16, 0.84, 0.14, 0x7fb0c4); ibox(wdr.g, 0, 0.86, -4.66, 16.1, 0.08, 0.22, 0xffffff); ibox(wdr.g, 0, 0.3, -5.2, 16, 0.6, 1.0, 0xdce8ee);                         // bak/talang wudhu
  ibox(wdr.g, 0, 0.62, -5.2, 15.9, 0.03, 0.96, 0x8fd0ea, { tajam: true });                              // air
  for (let i = 0; i < 7; i++) {
    const x = -7.2 + i * 2.4;
    icyl(wdr.g, x, 1.55, -5.72, 0.09, 0.09, 0.06, 0xd5dbe0, 12, { rx: Math.PI / 2 }); icyl(wdr.g, x, 1.55, -5.52, 0.035, 0.035, 0.42, 0xc3cad0, 10, { rx: Math.PI / 2 }); icyl(wdr.g, x, 1.48, -5.32, 0.03, 0.035, 0.16, 0xc3cad0, 10); ibox(wdr.g, x, 1.64, -5.5, 0.16, 0.03, 0.05, 0xc3cad0);   // keran
    const air = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, 0.46, 8), new THREE.MeshLambertMaterial({ color: 0x9fdcf5, transparent: true, opacity: 0.75 })); air.position.set(x, 1.18, -5.32); air.visible = false; wdr.g.add(air); AIR.push([air, x]);
    add(x, 0.25, -3.9, 0.7, 0.5, 0.7, 0x8a9aa6, true);                      // bangku kecil
  }
  add(0, 2.9, -5.9, 8, 0.9, 0.05, 0xffffff); tag('Hemat air · Basuh 3 kali · Doa sesudah wudhu', 0, 2.95, -5.8, 0.3);
  for (let i = 0; i < 28; i++) for (let j = 0; j < 4; j++) ibox(wdr.g, -8.1 + i * 0.6, 1.2 + j * 0.36, -5.83, 0.57, 0.33, 0.04, [0xbfe3ee, 0xa9d6e6, 0xd3edf5, 0x8fc8dc][(i * 3 + j * 5 + (i * j) % 3) % 4], { tajam: true });   // dinding ubin
  add(-7.5, 0.04, 2, 2.6, 0.03, 4, 0x6b8f71); add(7.5, 0.04, 2, 2.6, 0.03, 4, 0x6b8f71);   // keset
  tag('Tempat Wudhu', 0, 3.4, 5.6, 0.5);
  WD_SPOTS.wudhu = spot(WDR, 0, -3.0, wdr.g);
}
function enterWudhuRoom() {
  const id = meP() ? 'wudhuPI' : 'wudhuPA', dd = doorsOut.find((d) => d.id === id), s = id === 'wudhuPA' ? 1 : -1;
  enterHall(`Tempat Wudhu ${side()}`, WDR, 12, { x: dd.x + s * 1.2, z: dd.z, rot: s * Math.PI / 2 }, () => {
    fillWudhu(); player.lepasSepatu(true, true);
    roomSpots = [{ ...WD_SPOTS.wudhu, id: 'wudhu' }];
    toast(pendingWudhu ? `Berwudhu di keran (lingkaran kuning) sebelum ${pendingWudhu.sholat === 'mengaji' ? 'mengaji' : 'sholat ' + pendingWudhu.sholat}` : 'Tempat wudhu · berwudhu di keran (lingkaran kuning)');
  }, 'room');
}
const tlr = makeHall(TLR, 16, 12, 0xe4edf3, '#e6eef3', '#d6e2ea', { tanpaJendela: true });
const TL_SPOTS = {};
{
  const { add } = tlr, H = 2.6, tag = (t, x, y, z, sz = 0.42) => { const l = label(t, 0, 0, 0, sz); scene.remove(l); l.position.set(x, y, z); tlr.g.add(l); };
  // tiga bilik di belakang, berpintu
  [-5, 0, 5].forEach((x, i) => {
    add(x - 2.4, H / 2, -3.7, 0.12, H, 4.6, 0x9aa7b4, true); if (i === 2) add(x + 2.4, H / 2, -3.7, 0.12, H, 4.6, 0x9aa7b4, true);
    add(x - 1.45, H / 2, -1.4, 1.8, H, 0.12, 0x9aa7b4, true); add(x + 1.45, H / 2, -1.4, 1.8, H, 0.12, 0x9aa7b4, true);
    addDoor(tlr.g, x - 0.55, -1.4, 1.1, 2.2, 1, 0x6f8fb0);
    colliders.push({ x1: TLR.x + x - 0.45, z1: TLR.z - 5.7, x2: TLR.x + x + 0.45, z2: TLR.z - 4.4 }); iround(tlr.g, x, 0.24, -4.95, 0.46, 0.44, 0.7, 0xffffff, 0.75); iround(tlr.g, x, 0.47, -4.9, 0.54, 0.09, 0.78, 0xf7fafc, 0.8); iround(tlr.g, x, 0.525, -4.86, 0.34, 0.03, 0.48, 0x9fd0e4, 0.9); iround(tlr.g, x, 0.8, -5.45, 0.62, 0.56, 0.26, 0xffffff, 0.4); icyl(tlr.g, x, 1.1, -5.45, 0.05, 0.05, 0.03, 0xc3cad0, 12);   // kloset
    ibox(tlr.g, x + 1.6, 0.42, -5.2, 0.9, 0.84, 0.9, 0x8fbccd); ibox(tlr.g, x + 1.6, 0.8, -5.2, 0.76, 0.1, 0.76, 0x7fd0ee, { tajam: true }); icyl(tlr.g, x + 1.6, 1.2, -5.7, 0.03, 0.03, 0.24, 0xc3cad0, 8, { rx: Math.PI / 2 }); icyl(tlr.g, x + 1.45, 0.9, -5.0, 0.1, 0.08, 0.12, 0x3b7dd8, 14); icyl(tlr.g, x + 1.5, 0.2, -4.2, 0.2, 0.15, 0.4, 0xe0623e, 16);   // bak air, gayung, ember
    tag(`Bilik ${i + 1}`, x, 2.9, -1.3, 0.34);
  });
  add(-7.6, 0.85, 3, 0.8, 0.1, 3.6, 0xffffff, true); add(-7.6, 0.45, 3, 0.7, 0.8, 3.4, 0xcfd6dd, true);   // wastafel
  add(-7.95, 1.8, 3, 0.05, 1.0, 3.2, 0xbfe3f5);                             // cermin
  [1.9, 3, 4.1].forEach((z) => { iround(tlr.g, -7.55, 0.93, z, 0.56, 0.12, 0.76, 0xffffff, 0.7); iround(tlr.g, -7.53, 0.975, z, 0.42, 0.05, 0.58, 0xcfe6ef, 0.8); icyl(tlr.g, -7.82, 1.06, z, 0.028, 0.028, 0.24, 0xc3cad0, 8); icyl(tlr.g, -7.72, 1.17, z, 0.024, 0.024, 0.22, 0xc3cad0, 8, { rz: Math.PI / 2 }); });
  tanaman(tlr.g, 7.2, 5.1, 0.9);
  tag('Masuk dengan kaki kiri · keluar dengan kaki kanan', 2, 3.3, 5.6, 0.36);
  TL_SPOTS.bilik = spot(TLR, 0, 0.2, tlr.g); TL_SPOTS.cuci = spot(TLR, -6.4, 3, tlr.g);
}
function enterToilet() {
  const id = meP() ? 'toiletPI' : 'toiletPA', dd = doorsOut.find((d) => d.id === id);
  enterHall(`Toilet ${side()}`, TLR, 12, { x: dd.x, z: dd.z - 1.2, rot: Math.PI }, () => {
    roomSpots = [{ ...TL_SPOTS.bilik, id: 'toilet-bilik' }, { ...TL_SPOTS.cuci, id: 'toilet-cuci' }];
    toast('Bilik toilet di belakang · wastafel di kiri');
  }, 'room');
}
const DOA_WC = {
  masuk: ['اَللّٰهُمَّ إِنِّيْ أَعُوْذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ', "Allaahumma innii a'uudzu bika minal khubutsi wal khabaa-its", 'Ya Allah, aku berlindung kepada-Mu dari setan laki-laki dan setan perempuan.'],
  keluar: ['غُفْرَانَكَ', 'Ghufraanaka', 'Aku memohon ampunan-Mu.'],
};
function toiletAction(id) {
  if (id === 'toilet-cuci') { Audio.sfx('greet'); playAnim(player, 'suap', 0.8); return toast('🧼 Mencuci tangan dengan sabun. Bersih itu sebagian dari iman'); }
  modal(`<div class="tag">🚻 Toilet · adab masuk</div>${doaBox(DOA_WC.masuk, 'Doa masuk toilet (dibaca sebelum masuk)')}<p class="muted">Masuk dengan <b>kaki kiri</b>. Jangan berbicara di dalam toilet.</p>`,
    [['🦶 Masuk dengan kaki kiri', () => {
      closeModal(); paused = true;
      fade('… (di dalam bilik)', 1600, () => {
        modal(`<div class="tag">🚻 Toilet · adab keluar</div><p>Siram hingga bersih dan bersuci dengan air.</p>${doaBox(DOA_WC.keluar, 'Doa keluar toilet')}<p class="muted">Keluar dengan <b>kaki kanan</b>, lalu cuci tangan.</p>`,
          [['🦶 Keluar dengan kaki kanan (+2)', () => { closeModal(); addPts(2); toast('+2 ⭐ Adab ke toilet'); hasWudhu = false; }, 'main']]);
      });
    }, 'main'], ['Tidak jadi', closeModal, 'small']]);
}

// ---------- Ustadz Esa: saat istirahat & waktu santai berkeliling di sekitar lapangan ----------
const esaOut = makePerson(teacherModel('L', 3));
Object.assign(esaOut, { fixed: true, kind: 'guru', putri: false, sapaan: 'Ustadz', name: teacherInfo(ESA).p, greetDay: 0, homeRot: 0, visible: false });
esaOut.position.set(-18, 0, -38); scene.add(esaOut); npcs.push(esaOut);
nameTag(esaOut, `${teacherInfo(ESA).p} · piket lapangan`, 0.46);
const ESA_PATH = [[-20, -38], [20, -38], [26, -50], [20, -68.5], [-20, -68.5], [-26, -50]];
let esaI = 0, esaWait = 0;
function updateEsa(dt) {
  const out = ['istirahat1', 'santai', 'pulang'].includes(phase) && zone === 'luar';
  if (esaOut.visible !== out) {
    esaOut.visible = out;
    const inRoom = ruangL.byName && ruangL.byName[ESA]; if (inRoom) inRoom.visible = !['istirahat1', 'santai', 'pulang'].includes(phase);
  }
  if (!out || paused || esaOut.anim) return;
  if (esaWait > 0) { esaWait -= dt; moveTo(esaOut, esaOut.position.x, esaOut.position.z, 0, dt); return; }
  const [x, z] = ESA_PATH[esaI];
  if (bodyBlocked(esaOut, esaOut.position.x + Math.sign(x - esaOut.position.x) * 0.3, esaOut.position.z + Math.sign(z - esaOut.position.z) * 0.3)) return;
  if (moveTo(esaOut, x, z, 2.4, dt) < 0.3) { esaI = (esaI + 1) % ESA_PATH.length; esaWait = 1.5 + Math.random() * 2; }
}

// ---------- suasana jalan depan sekolah: ramai saat pagi & pulang ----------
//  pagi: orang tua mengantar (mobil/motor), anak salim lalu masuk gerbang; murid berjalan kaki berdatangan
//  sore: murid keluar gerbang, ada yang menunggu jemputan, ada yang berjalan kaki pulang
const ADULTS = [{ shirt: 0x5a6b7d, bottom: 0x333333, peci: 0x222222, face: { brow: 1 } }, { putri: true, shirt: 0x7a4a6a, bottom: 0x3a3a3a, hijab: 0x3b5e9e, face: { eye: 2 } },
  { shirt: 0x3f6f4a, bottom: 0x2b2b2b, face: { brow: 1, glasses: 0x333333 } }, { putri: true, shirt: 0x9a6b3a, bottom: 0x4a3a2a, hijab: 0x2f2f2f, face: { mouth: 2 } }];
const TRF = { veh: [], peds: [], waiting: [], t: 0, k: 0, on: false };
// lalu lintas ala Indonesia: lajur KIRI. Arah timur (+x) di lajur dekat sekolah, arah barat (-x) di lajur seberang.
// mobil bersetir kanan. Di depan sekolah ada ZONA ANTAR-JEMPUT (teluk berhenti) supaya tidak menghalangi lajur.
const LANE_E = 63.8, LANE_W = 68.4, BAY_Z = 61.0, KERB = 59.2;
const BAY = [12, 18.5, 25, 31.5].map((x) => ({ x, v: null }));
{ // marka zona antar-jemput
  const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 2.1), new THREE.MeshLambertMaterial({ color: 0xd9b84a, transparent: true, opacity: 0.35, depthTest: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(21.7, 0.03, 61.0); m.renderOrder = -900; scene.add(m);
  [[8.7, 61, 0.15, 2.1], [34.7, 61, 0.15, 2.1], [21.7, 62.05, 26, 0.12]].forEach(([x, z, w, d]) => { const l = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ color: 0xf2d04a })); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.035, z); scene.add(l); });
  label('Zona Antar-Jemput', 21.7, 2.6, 59.6, 0.55);
}
function trfRemove(o) { scene.remove(o); const i = npcs.indexOf(o); if (i >= 0) npcs.splice(i, 1); }
function kid(i) { const putri = Math.random() < 0.5, m = makePerson(studentModel(putri, i)); Object.assign(m, { kind: 'siswa', putri, name: (putri ? NAMES_PI : NAMES_PA)[i % 8], walkT: 0, scripted: true }); return m; }
const VLEN = (v) => (v.car ? 4.4 : 2.1);
function seatParent(v) {
  const p = v.parent; p.rotation.set(0, 0, 0); p.walkT = 0;
  if (v.car) { p.position.set(-0.45, 0.06, 0.2); p.scale.setScalar(0.72); }                 // setir kanan
  else { p.scale.setScalar(1); p.position.set(0, DUDUK_Y, DUDUK_Z); }
  p.legL.rotation.x = p.legR.rotation.x = -1.2; if (v.car) p.armL.rotation.x = p.armR.rotation.x = -1.1; else pegangMotor(p);
  v.g.add(p);
}
function laneFree(dir, z, x0, x1, me) {                 // apakah ruas lajur kosong (untuk masuk/keluar teluk & muncul)
  return !TRF.veh.some((o) => o !== me && o.dir === dir && Math.abs(o.g.position.z - z) < 1.7 && o.g.position.x > Math.min(x0, x1) && o.g.position.x < Math.max(x0, x1));
}
function spawnVehicle(mode, x) {
  const k = TRF.k++, car = Math.random() < 0.55, dir = mode === 'lewat' ? (Math.random() < 0.6 ? -1 : 1) : 1;
  const z = dir > 0 ? LANE_E : LANE_W, sx = x ?? (dir > 0 ? -120 : 120);
  if (!laneFree(dir, z, sx - 8, sx + 8)) return;
  const g = new THREE.Group();
  g.add(car ? makeCar2([0xd9d9d9, 0x2b2b2b, 0xc0392b, 0x2f5d8a, 0x8a8f96][k % 5]) : makeMotor([0x2f4f8f, 0x222222, 0xc0392b, 0x2f8a5c][k % 4]));
  const v = { g, car, dir, mode, state: 'jalan', t: 0, kid: null, slot: null, speed: car ? 9 : 8.5 };
  v.parent = makePerson(car ? ADULTS[k % ADULTS.length] : { ...ADULTS[k % ADULTS.length], peci: null }); if (!car) helmOn(v.parent, [0x2b2d31, 0xf4f4f4, 0xb3261e, 0x1f4e8c][k % 4]); seatParent(v);
  g.position.set(sx, 0, z); g.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
  if (mode === 'antar') {
    const c = kid(k); v.kid = c;
    if (!car) { c.position.set(0, 0.46 - DH, -0.52); c.legL.rotation.x = c.legR.rotation.x = -1.2; pegangStang(c, 1.06, 0.4); c.legL.rotation.z = 0.3; c.legR.rotation.z = -0.3; helmOn(c, 0xf4f4f4); g.add(c); }   // dibonceng
    else { c.visible = false; scene.add(c); }
    v.lepas = car || Math.random() < 0.5;                        // orang tua turun melepas anaknya
  }
  scene.add(g); TRF.veh.push(v);
}
function walkPed(m, path) { m.tpath = path; m.pi = 0; TRF.peds.push(m); }
const toGate = (x) => [[Math.sign(x || 1) * 3.2, 58.2], [Math.sign(x || 1) * 1.2, 55], [Math.sign(x || 1) * 1.5, 46], [Math.sign(x || 1) * 2, 40]];
function blockedAhead(v, z) {
  const x = v.g.position.x;
  return TRF.veh.some((o) => {
    if (o === v || o.dir !== v.dir || Math.abs(o.g.position.z - z) > 1.7) return false;
    const d = (o.g.position.x - x) * v.dir;
    return d > 0 && d < (VLEN(o) + VLEN(v)) / 2 + 2.2;
  });
}
function updateTraffic(dt) {
  const pagi = phase === 'datang' && minutes < LATE_AT, sore = phase === 'pulang';
  const light = !!GURU && !pagi && !sore;                       // mode guru: jalan tetap hidup (kendaraan lewat)
  const want = zone === 'luar' && (pagi || sore || light) && !paused;
  if (!want) { if (TRF.on && zone === 'luar' && !pagi && !sore) trafficClear(); return; }
  if (!TRF.on) {                                                    // langsung ramai saat pemain keluar
    TRF.on = true;
    [-80, -55, -30].forEach((x, k) => spawnVehicle(k === 1 || light ? 'lewat' : pagi ? 'antar' : 'jemput', x));
    [70, 35, -15].forEach((x) => { spawnVehicle('lewat', x); const v = TRF.veh[TRF.veh.length - 1]; if (v && v.dir > 0) { v.g.position.z = LANE_E; } });
    for (let k = 0; k < (light ? 0 : 9); k++) {
      const m = kid(TRF.k++ + 3), side = k % 2 ? 1 : -1; scene.add(m); npcs.push(m);
      if (pagi) { m.position.set(side * (6 + k * 4), 0, 58.2); walkPed(m, toGate(side)); }
      else { m.position.set(side * (1.5 + k * 0.4), 0, 50 - k * 1.5); walkPed(m, [[side * 1.2, 55], [side * 4, 58.2], [side * 75, 58.2]]); }
    }
  }
  TRF.t -= dt;
  if (TRF.t <= 0) {
    TRF.t = 1.4 + Math.random() * 1.6;
    if (TRF.veh.length < (light ? 4 : 8)) spawnVehicle(light || Math.random() < 0.35 ? 'lewat' : pagi ? 'antar' : 'jemput');
    if (TRF.peds.length < 16 && !light) {
      const m = kid(TRF.k++ + 3), side = Math.random() < 0.5 ? -1 : 1; scene.add(m); npcs.push(m);
      if (pagi) { m.position.set(side * 70, 0, 58.2); walkPed(m, toGate(side)); }
      else { m.position.set(side * 1.5, 0, 44); walkPed(m, [[side * 1.2, 55], [side * 4, 58.2], [side * 75, 58.2]]); }
    }
    if (sore && TRF.waiting.length < 6) {                       // menunggu dijemput di trotoar zona antar-jemput
      const m = kid(TRF.k++ + 5), x = 10 + Math.random() * 24;
      m.position.set(x, 0, 58.6); m.rotation.y = 0; scene.add(m); npcs.push(m); TRF.waiting.push(m);
      if (Math.random() < 0.4) setTimeout(() => m.parent && bubble(m, pick(['Ayah belum datang…', 'Itu Ibu!', 'Hari ini dijemput Kakak.']), 2200), 800);
    }
  }
  // pejalan kaki
  for (let i = TRF.peds.length - 1; i >= 0; i--) {
    const m = TRF.peds[i], p = m.tpath[m.pi];
    if (!p) { trfRemove(m); TRF.peds.splice(i, 1); continue; }
    if (moveTo(m, p[0], p[1], 3.2, dt) < 0.3) m.pi++;
  }
  const crossing = Math.abs(player.position.x) < 8 && player.position.z > 59.5 && player.position.z < 72;
  for (let i = TRF.veh.length - 1; i >= 0; i--) {
    const v = TRF.veh[i], g = v.g, x = g.position.x;
    if (v.parent.parent === g) updateAnim(v.parent, dt); else updateAnim(v.parent, dt);
    if (v.state === 'jalan' || v.state === 'keluar') {
      // cari tempat kosong di zona antar-jemput
      if (v.mode !== 'lewat' && !v.done && !v.slot && v.dir > 0 && x > -4 && x < 30) {
        const s = BAY.find((b) => !b.v && b.x > x + 4);
        if (s) { s.v = v; v.slot = s; v.state = 'masuk'; }
      }
      const zLane = v.dir > 0 ? LANE_E : LANE_W;
      if (v.state === 'keluar') {                                // kembali ke lajur bila belakang kosong
        if (g.position.z < zLane - 0.05 && !laneFree(v.dir, zLane, x - 12, x + 3, v)) { /* tunggu sampai lajur belakang kosong */ }
        else { g.position.z = Math.min(zLane, g.position.z + dt * 1.6); if (!blockedAhead(v, zLane)) g.position.x += v.dir * v.speed * 0.6 * dt; if (g.position.z >= zLane) v.state = 'jalan'; }
        continue;
      }
      const nearZebra = crossing && (v.dir > 0 ? x < -6 && x > -16 : x > 7 && x < 17);
      if (!blockedAhead(v, zLane) && !nearZebra) g.position.x += v.dir * v.speed * dt;
      if (Math.abs(g.position.x) > 125) { if (v.kid) trfRemove(v.kid); scene.remove(g); TRF.veh.splice(i, 1); }
      continue;
    }
    if (v.state === 'masuk') {                                   // menepi ke teluk berhenti
      const s = v.slot, d = s.x - x;
      if (d < 5 || !blockedAhead(v, LANE_E)) g.position.x += Math.min(d, v.speed * 0.55 * dt);
      const k = Math.min(1, Math.max(0, 1 - (d - 0.2) / 6));
      g.position.z = LANE_E + (BAY_Z - LANE_E) * k;
      if (d < 0.2) { g.position.x = s.x; g.position.z = BAY_Z; v.state = 'berhenti'; v.t = 0; v.step = 0; }
      continue;
    }
    // ---- berhenti di zona antar-jemput ----
    v.t += dt;
    if (v.mode === 'antar') antarScene(v, dt); else jemputScene(v, dt);
  }
}
const DOA_ORTU = ["Belajar yang rajin, ya Nak. Bismillah.", 'Hati-hati, jangan lupa sholat Dhuha.', "Fii amanillah, Nak. Semoga ilmunya berkah.", 'Dengarkan ustadz-ustadzahmu, ya.'];
function antarScene(v, dt) {
  const g = v.g, x = g.position.x, c = v.kid, p = v.parent;
  if (v.step === 0 && v.t > 0.6) {                               // anak turun
    if (c.parent === g) { g.remove(c); helmOff(c); c.legL.rotation.z = c.legR.rotation.z = 0; c.armL.rotation.x = c.armR.rotation.x = 0; c.legL.rotation.x = c.legR.rotation.x = 0; }
    c.position.set(x - 0.6, 0, KERB); c.rotation.y = 0; c.visible = true; scene.add(c); npcs.push(c);
    if (v.lepas) { g.remove(p); p.scale.setScalar(1); p.position.set(x + (v.car ? 0 : 0.3), 0, v.car ? BAY_Z + 1.5 : BAY_Z); p.rotation.set(0, 0, 0); p.legL.rotation.x = p.legR.rotation.x = p.armL.rotation.x = p.armR.rotation.x = 0; scene.add(p); }
    v.step = 1;
  }
  if (v.step === 1) {                                            // orang tua turun & menghampiri anak di trotoar
    if (!v.lepas) { v.step = 2; v.t = 0; return; }
    const tx = x + 0.6, tz = KERB + 0.1;
    if (v.car && p.position.z > BAY_Z + 0.2 && !p.round) { if (moveTo(p, x + 2.8, BAY_Z + 1.4, 2.4, dt) < 0.3) p.round = 1; return; }
    if (v.car && p.round === 1) { if (moveTo(p, x + 2.8, KERB + 0.2, 2.4, dt) < 0.3) p.round = 2; return; }
    if (moveTo(p, tx, tz, 2.4, dt) < 0.25) { p.rotation.y = -Math.PI / 2; c.rotation.y = Math.PI / 2; v.step = 2; v.t = 0; }
    return;
  }
  if (v.step === 2 && v.t > 0.3) {                               // salim & pesan orang tua
    c.rotation.y = v.lepas ? Math.PI / 2 : Math.PI; playAnim(c, 'salim', 1.5); playAnim(p, 'beritangan', 1.5);
    bubble(c, pick(["Assalamu'alaikum, Ayah. Berangkat dulu!", "Assalamu'alaikum, Bu. Doakan, ya!", 'Terima kasih sudah mengantar.']), 1900);
    setTimeout(() => bubble(p, pick(DOA_ORTU), 2300), 1100);
    v.step = 3; v.t = 0;
  }
  if (v.step === 3 && v.t > 3.4) {                               // anak berjalan ke gerbang, orang tua melambai
    walkPed(c, toGate(x)); v.kid = null; v.step = 4; v.t = 0;
  }
  if (v.step === 4) {
    if (v.lepas) { p.rotation.y = Math.PI; if (v.t > 0.4 && !p.anim && v.t < 4) playAnim(p, 'lambai', 1.2); }
    if (v.t > (v.lepas ? 4.2 : 1.2)) v.step = 5;
  }
  if (v.step === 5) {                                            // orang tua kembali ke kendaraan
    if (v.lepas && p.parent !== g) {
      if (v.car && p.round === 2) { if (moveTo(p, x + 2.8, BAY_Z + 1.4, 2.4, dt) < 0.3) p.round = 3; return; }
      if (moveTo(p, x + (v.car ? 0 : 0.3), v.car ? BAY_Z + 1.4 : BAY_Z, 2.4, dt) > 0.3) return;
      scene.remove(p); p.round = 0; seatParent(v);
    }
    leaveBay(v);
  }
}
function jemputScene(v, dt) {
  const g = v.g, x = g.position.x;
  if (!v.picked && v.t > 0.3) {
    const w = TRF.waiting.reduce((a, b) => (!a || Math.abs(b.position.x - x) < Math.abs(a.position.x - x) ? b : a), null);
    if (w) { TRF.waiting.splice(TRF.waiting.indexOf(w), 1); v.picked = w; } else v.picked = true;
  }
  const w = v.picked;
  if (w && w !== true) {
    if (!w.arrived && moveTo(w, x - 0.6, KERB, 3, dt) < 0.3) { w.arrived = true; w.rotation.y = Math.PI; playAnim(w, 'salim', 1.3); playAnim(v.parent, 'beritangan', 1.3); bubble(w, pick(["Assalamu'alaikum, Ayah!", 'Ibu! Lama menunggu.', 'Alhamdulillah, dijemput.']), 1600); setTimeout(() => bubble(v.parent, pick(["Wa'alaikumussalam. Bagaimana sekolahnya hari ini?", 'Ayo pulang, Nak.']), 1800), 900); v.t = 0; }
    if (w.arrived && v.t > 2.2) {
      trfRemove(w);
      if (!v.car) { w.position.set(0, 0.46 - DH, -0.52); w.rotation.set(0, 0, 0); w.legL.rotation.x = w.legR.rotation.x = -1.2; pegangStang(w, 1.06, 0.4); w.legL.rotation.z = 0.3; w.legR.rotation.z = -0.3; helmOn(w, 0xf4f4f4); g.add(w); }
      v.picked = true; v.t = 0.6;
    }
  }
  if ((v.picked === true && v.t > 1.2) || v.t > 14) leaveBay(v);
}
function leaveBay(v) { if (v.slot) { v.slot.v = null; v.slot = null; } v.done = true; v.state = 'keluar'; }
function trafficClear() {
  TRF.veh.forEach((v) => { if (v.kid) trfRemove(v.kid); if (v.parent.parent === scene) scene.remove(v.parent); scene.remove(v.g); });
  TRF.peds.concat(TRF.waiting).forEach(trfRemove);
  BAY.forEach((b) => (b.v = null));
  TRF.veh = []; TRF.peds = []; TRF.waiting = []; TRF.on = false;
}

// ---------- keramaian di tempat wudhu: murid & ustadz/ustadzah ikut berwudhu ----------
const WDC = { list: [], q: [], t: 0 };
const WD_TAPS = [-7.2, -4.8, -2.4, 2.4, 4.8, 7.2];                // keran tengah (x=0) untuk pemain
function wdPerson(i) {
  const putri = meP(), guru = i % 4 === 3;
  let m, name;
  if (guru) { const ts = Object.keys(TEACH).filter((t) => TEACH[t].g === (putri ? 'P' : 'L')); name = TEACH[ts[(i * 7) % ts.length]].p; m = makePerson(teacherModel(putri ? 'P' : 'L', i)); nameTag(m, name, 0.45); }
  else { name = (putri ? NAMES_PI : NAMES_PA)[i % 8]; m = makePerson(studentModel(putri, i + 2)); }
  m.lepasSepatu(true, true);
  Object.assign(m, { name, walkT: 0, wt: Math.random() * 2 });
  scene.add(m); return m;
}
function fillWudhu() {
  WDC.list.concat(WDC.q).forEach((m) => scene.remove(m)); WDC.list = []; WDC.q = [];
  const busy = phase !== 'datang' || !!pendingWudhu;              // saat azan lebih ramai
  WD_TAPS.forEach((x, i) => { if (!busy && i % 2) return; const m = wdPerson(i + (Math.random() * 20 | 0)); m.position.set(WDR.x + x, 0, WDR.z - 4.5); m.rotation.y = Math.PI; m.tap = x; m.left = 6 + Math.random() * 8; WDC.list.push(m); });
  if (busy) for (let k = 0; k < 3; k++) { const m = wdPerson(k + 30); m.position.set(WDR.x + (k - 1) * 1.4 + 3, 0, WDR.z - 1.2); m.rotation.y = Math.PI; WDC.q.push(m); }
  WDC.t = 0;
}
function updateWudhuCrowd(dt) {
  if (zone !== 'room' || !interior || interior.origin !== WDR) return;
  AIR.forEach(([a, x]) => { a.visible = WDC.list.some((m) => m.tap === x && !m.going && Math.hypot(m.position.x - WDR.x - x, m.position.z - WDR.z + 4.5) < 0.5) || Math.hypot(player.position.x - WDR.x - x, player.position.z - WDR.z + 4.3) < 1; });
  WDC.t += dt;
  for (let i = WDC.list.length - 1; i >= 0; i--) {
    const m = WDC.list[i];
    updateAnim(m, dt);
    if (m.out) {                                                   // selesai, keluar lewat pintu
      if (moveTo(m, WDR.x + (m.tap < 0 ? -1.2 : 1.2), WDR.z + 6.5, 3, dt) < 0.4) { scene.remove(m); WDC.list.splice(i, 1); }
      continue;
    }
    if (m.going) { if (moveTo(m, WDR.x + m.tap, WDR.z - 4.5, 2.6, dt) < 0.2) { m.going = false; m.rotation.y = Math.PI; } continue; }
    m.wt -= dt; m.left -= dt;
    if (m.wt <= 0) { m.wt = 1.2 + Math.random() * 1.2; playAnim(m, 'suap', 0.7); if (Math.random() < 0.18) Audio.sfx && 0; }
    if (m.left <= 0 && !m.anim) {
      if (Math.random() < 0.5) bubble(m, pick(["Asyhadu allaa ilaaha illallah…", 'Alhamdulillah, segar.', 'Allahummaj‘alnii minat tawwaabiin…']), 1800);
      m.out = true;
      const n = WDC.q.shift();                                     // yang antre maju ke keran
      if (n) { n.tap = m.tap; n.going = true; n.wt = 1; n.left = 7 + Math.random() * 7; WDC.list.push(n); }
    }
  }
  WDC.q.forEach((m) => updateAnim(m, dt));
  if (WDC.t > 5 && WDC.q.length < 2 && (phase !== 'datang' || pendingWudhu)) {   // ada yang baru datang
    WDC.t = 0; const m = wdPerson(40 + (Math.random() * 30 | 0)); m.position.set(WDR.x + (Math.random() < 0.5 ? -1.2 : 1.2), 0, WDR.z + 5.5); m.qgo = true; WDC.q.push(m);
    if (Math.random() < 0.5) bubble(m, pick(['Bismillah…', 'Ayo cepat, sudah azan!', 'Antre dulu, ya.']), 1600);
  }
  WDC.q.forEach((m, k) => { const tx = WDR.x + 3 + (k - 1) * 1.4, tz = WDR.z - 1.2; if (moveTo(m, tx, tz, 2.6, dt) < 0.2) m.rotation.y = Math.PI; });
}
