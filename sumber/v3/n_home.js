
// =====================================================================
//  LINGKUNGAN DI LUAR SEKOLAH: rumah warga di seberang jalan, rumah pemain,
//  adegan pagi (sarapan, pamit), berangkat jalan kaki atau naik motor
// =====================================================================
plane(-200, 72, 200, 75, 0xa9a9a9, 0.035);                       // trotoar seberang
const HOME = { x: -30, z: 84 };
function house(x, z, wall, roof, name, w = 10, d = 8) {
  const b = building(x - w / 2, z - d / 2, x + w / 2, z + d / 2, 3.6, wall, roof);
  door(x, z - d / 2 - 0.05, 'N', 0x7a4f2b); windowBand(b, 'N');
  plane(x - w / 2 - 1, z - d / 2 - 3, x + w / 2 + 1, z - d / 2, 0x8fcf7a, 0.04);   // halaman
  for (let i = 0; i <= w + 2; i += 1.2) if (Math.abs(i - w / 2 - 1) > 1.5) sbox(x - w / 2 - 1 + i, 0.4, z - d / 2 - 3, 0.16, 0.8, 0.1, 0xffffff);
  [-w / 2 + 1, w / 2 - 1].forEach((dx) => { SB.bushes.push([x + dx, 0.35, z - d / 2 - 0.9, 0.45]); SB.flowers.push([x + dx, 0.7, z - d / 2 - 0.9, 0.28]); });
  if (name) label(name, x, 7.6, z, 1.0);
  return b;
}
[[-62, 0xf3e0c8, 0xb0503a], [-46, 0xdde8f3, 0x3b5e9e], [-14, 0xf6dde4, 0x8a3b5c], [50, 0xdde8f3, 0x6b7079], [64, 0xf6dcc4, 0xb0503a]]   // x 6..40: Gedung Yayasan
  .forEach(([x, w, r]) => house(x, 84, w, r, 'Rumah warga'));
const myHouse = house(HOME.x, HOME.z, 0xfff1d6, 0x2f8a5c, '');
const homeLabel = label('Rumah', HOME.x, 7.6, HOME.z, 1.1, true);
{
  const w = building(76, 78, 84, 86, 3.2, 0xffe3a3, 0xe0623e); door(80, 77.95, 'N'); label('Warung', 80, 6, 82, 1.0);
  for (let x = -90; x < 95; x += 16) { scyl(x, 2.4, 74, 0.07, 0.11, 4.8, 0x2f5a4a, 10); scyl(x, 0.25, 74, 0.2, 0.26, 0.5, 0x2f5a4a, 10); scyl(x, 4.78, 74, 0.34, 0.12, 0.14, 0x2f5a4a, 12); const l = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff1b8 })); l.position.set(x, 5.1, 74); scene.add(l); }
  [[-54, 92], [-22, 94], [2, 93], [44, 98], [72, 94], [-80, 86], [92, 88]].forEach(([x, z], i) => tree(x, z, true, i % 2 === 0));
  for (let x = -96; x < 100; x += 24) if (Math.abs(x - 13) > 30 && Math.abs(x - HOME.x) > 7) tree(x, 78, true, true);
  doorOut('rumah', HOME.x, HOME.z - 6, 1.8);
  places.push({ n: 'Rumah', x: HOME.x, z: HOME.z - 6, r: 7 }, { n: 'Jalan raya', x: 0, z: 66, r: 8 }, { n: 'Warung', x: 80, z: 76, r: 6 });
}
// ---------- parkir motor di dalam gerbang (kiri) ----------
const PARKIR = { x1: -40, z1: 44, x2: -12, z2: 54 };
plane(PARKIR.x1, PARKIR.z1, PARKIR.x2, PARKIR.z2, 0x9a9da1, 0.045);
label('Parkir Motor', (PARKIR.x1 + PARKIR.x2) / 2, 3.2, 49, 1.1);
for (let i = 0; i < 9; i++) { const m = makeMotor([0x2f4f8f, 0x222222, 0xc0392b, 0x444444, 0x2f8a5c][i % 5]); m.position.set(-37 + i * 3, 0, 52); m.rotation.y = Math.PI; scene.add(m); }
const PARK_SLOT = { x: -37 + 9 * 3, z: 51 };
// ---------- motor & helm pemain ----------
let riding = false, myMotor = null, helmet = null;
function startRiding() {
  myMotor = makeMotor(meP() ? 0xd9577a : 0x3b7dd8); myMotor.position.set(0, -DUDUK_Y, -DUDUK_Z); player.add(myMotor);
  helmet = makeHelm(0xffffff); helmet.position.set(0, HEAD_Y, 0); player.add(helmet);
  riding = true; ridePose(true);
}
function ridePose(on) {
  player.position.y = on ? 0.4 - DH : 0;
  player.legL.rotation.x = player.legR.rotation.x = on ? -1.2 : 0;
  if (on) pegangMotor(player); else player.armL.rotation.x = player.armR.rotation.x = 0;
}
function parkMotor() {
  if (!riding) return;
  player.remove(myMotor); player.remove(helmet);
  myMotor.position.set(PARK_SLOT.x, 0, PARK_SLOT.z); myMotor.rotation.y = Math.PI; scene.add(myMotor);
  helmet.position.set(PARK_SLOT.x, 1.25, PARK_SLOT.z - 0.2); scene.add(helmet);
  riding = false; ridePose(false); player.position.set(PARK_SLOT.x, 0, PARK_SLOT.z - 2.2); player.rotation.y = 0;
  Audio.sfx('knock'); toast('🏍️ Motor diparkir rapi, helm disimpan');
}
function clearParkedMotor() { if (myMotor && myMotor.parent === scene) scene.remove(myMotor); if (helmet && helmet.parent === scene) scene.remove(helmet); myMotor = helmet = null; riding = false; }

// ---------- ruang makan di rumah ----------
const RUMAH = new THREE.Vector3(520, 0, 120);
const rm = makeHall(RUMAH, 16, 12, 0xf6ead2, '#e9dcc2', '#ded0b2');
{
  const { add } = rm;
  add(0, 0.75, 0, 4.4, 0.1, 2, 0xb98652, true); ibox(rm.g, 0, 0.805, 0, 1.0, 0.015, 2.04, 0xf2ead8, { tajam: true }); [-1.8, 1.8].forEach((x) => [-0.75, 0.75].forEach((z) => add(x, 0.36, z, 0.14, 0.72, 0.14, 0x8a5a2b)));                                   // meja makan
  [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].forEach(([x, z]) => kursiKayu(rm.g, x, z, z < 0 ? 0 : Math.PI, 0xa8743f, 0x7a4d26));
  [[-1.3, -0.5], [1.3, -0.5], [-1.3, 0.5], [0, 0], [1.3, 0.5]].forEach(([x, z], i) => { icyl(rm.g, x, 0.83, z, 0.24, 0.15, 0.05, 0xffffff, 22); iput(rm.g, pSph(0.17, true), [0xfff6e0, 0xc9772f, 0xfff6e0, 0x4f9a45, 0xfff6e0][i], x, 0.86, z, { sy: 0.38 }); });
  // dapur: lemari bawah, meja marmer, bak cuci, kompor, lemari gantung, kulkas
  add(-6.2, 0.46, -5.2, 3, 0.92, 1.1, 0x6f9fb8, true); ibox(rm.g, -6.2, 0.96, -5.2, 3.1, 0.08, 1.16, 0xf4f1ea); [-7.2, -6.2, -5.2].forEach((x) => { ibox(rm.g, x, 0.48, -4.63, 0.86, 0.72, 0.04, 0x86b4cb); ibox(rm.g, x + 0.3, 0.6, -4.59, 0.04, 0.18, 0.04, 0xe7e2d6); });
  ibox(rm.g, -7.0, 0.995, -5.2, 0.8, 0.03, 0.6, 0xb9c4cc); icyl(rm.g, -7.0, 1.18, -5.55, 0.025, 0.025, 0.36, 0xc9d0d6, 8); ibox(rm.g, -5.5, 1.03, -5.2, 0.95, 0.08, 0.62, 0x2b2d31); [-5.72, -5.28].forEach((x) => icyl(rm.g, x, 1.09, -5.2, 0.14, 0.14, 0.03, 0x55595f, 16)); icyl(rm.g, -5.28, 1.2, -5.2, 0.17, 0.15, 0.2, 0xd9443a, 18);
  ibox(rm.g, -6.2, 2.25, -5.6, 3, 0.8, 0.5, 0x86b4cb); [-6.95, -5.45].forEach((x) => ibox(rm.g, x, 2.25, -5.34, 1.4, 0.7, 0.03, 0x9cc4d8)); ibox(rm.g, -4.1, 1.05, -5.3, 0.9, 2.1, 0.9, 0xe9eef1); ibox(rm.g, -4.1, 1.35, -4.84, 0.86, 0.03, 0.02, 0x9aa1a8); ibox(rm.g, -3.78, 1.1, -4.81, 0.05, 0.4, 0.05, 0x9aa1a8);
  add(5.8, 0.45, -4.6, 3.4, 0.9, 1.4, 0x3b7dd8, true);                                                                      // sofa
  ibox(rm.g, 5.8, 0.03, -2.9, 3.6, 0.04, 2.0, 0xc9573c); ibox(rm.g, 5.8, 0.05, -2.9, 3.1, 0.02, 1.5, 0xf0dcb0); meja4(rm.g, 5.8, -2.9, 1.6, 0.8, 0.42, 0x9b6b3c, 0x6b4a2b, false); tanaman(rm.g, 7.3, -2.6, 1.1);
  bingkai(rm.g, 0.4, 2.15, -5.78, 2.0, 1.2, 0, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9fd6f2'); g.addColorStop(0.62, '#e8f6ff'); g.addColorStop(0.62, '#7cc46a'); g.addColorStop(1, '#4f9a45'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#5a86a8'; x.beginPath(); x.moveTo(0, H * 0.64); x.lineTo(W * 0.3, H * 0.28); x.lineTo(W * 0.52, H * 0.6); x.lineTo(W * 0.72, H * 0.36); x.lineTo(W, H * 0.64); x.fill(); x.fillStyle = '#ffd76a'; x.beginPath(); x.arc(W * 0.82, H * 0.2, H * 0.09, 0, 7); x.fill(); });
  bingkai(rm.g, 5.8, 2.25, -5.78, 2.6, 0.9, 0, kaligrafi('بَيْتِي جَنَّتِي'));
  const s = label('Ruang Makan', 0, 0, 0, 0.7); scene.remove(s); s.position.set(-4, 3.7, -5.7); rm.g.add(s);
}
let ayah = null, ibu = null, ibuLuar = null;
function setupFamily() {
  [ayah, ibu].forEach((p) => p && scene.remove(p));
  ayah = makePerson({ shirt: 0x6b4a2b, bottom: 0x2b2b2b, peci: 0x1a1a1a, tie: false, skin: 0xe2b48c });
  ayah.position.set(RUMAH.x - 1.3, 0, RUMAH.z - 1.3); ayah.rotation.y = 0; sitPose(ayah, true); nameTag(ayah, 'Ayah', 0.5, 2.4); scene.add(ayah);
  ibu = makePerson({ putri: true, shirt: 0x8a3b5c, bottom: 0x3a3a3a, hijab: 0xe9c9d4 });
  ibu.position.set(RUMAH.x + 1.3, 0, RUMAH.z - 1.3); ibu.rotation.y = 0; sitPose(ibu, true); nameTag(ibu, 'Ibu', 0.5, 2.4); scene.add(ibu);
  [ayah, ibu].forEach((p) => { p.lepasSepatu(true); addSpoon(p); p.eater = true; p.phase = Math.random() * 6; p.rate = 0.9; });
}
const homeCam = new THREE.Vector3(), homeLook = new THREE.Vector3();
// adegan rumah: geser gambar agar wajah Ayah & Ibu tidak tertutup jendela percakapan
function homeView(on) {
  document.body.classList.toggle('homescene', on);
  if (!on) { camera.clearViewOffset(); return; }
  const w = innerWidth, h = innerHeight;
  if (w > h) camera.setViewOffset(w, h, w * 0.24, 0, w, h);     // mendatar: keluarga di kiri, jendela di kanan
  else camera.setViewOffset(w, h, 0, h * 0.17, w, h);           // tegak: keluarga di atas, jendela di bawah
}
function setHomeCam() { const p = innerWidth < innerHeight; homeCam.set(p ? 6 : 5, p ? 9 : 6.5, p ? 12 : 8).add(RUMAH); homeLook.set(0, p ? -0.6 : 0.6, 0).add(RUMAH); }
function updateHome(t) {
  if (zone !== 'rumah') return;
  [ayah, ibu].forEach((m) => { if (!m || m.anim || !m.sitting) return; const c = Math.max(0, Math.sin(t * 2 + m.phase)); m.armR.rotation.x = -0.8 - 1.4 * c; });
}
function homeMorning() {
  setupFamily(); setHomeCam(); clearParkedMotor();
  zone = 'rumah'; paused = true; hud();
  player.visible = true; sitPose(player, false);
  player.position.set(RUMAH.x - 1.3, 0, RUMAH.z + 1.3); player.rotation.y = Math.PI; sitPose(player, true); player.lepasSepatu(true); addSpoon(player);
  camera.position.copy(homeCam); camera.lookAt(homeLook);
  $('modal').classList.add('low'); homeView(true);
  const puasa = isRamadan();
  bubble(ibu, puasa ? `Semangat puasanya, ${state.nama}. Alhamdulillah tadi sudah sahur bersama.` : `Ayo sarapan dulu, ${state.nama}, sebelum berangkat.`, 2800);
  const meal = () => {
    if (puasa) return modal(`<div class="tag">🌙 Pagi di bulan Ramadan</div><div class="big">Sedang berpuasa</div><p class="muted">Sudah makan sahur dan sholat Subuh bersama keluarga. Saatnya berpamitan ke sekolah.</p>`, [['🤝 Berpamitan', pamit, 'main'], ['⏩ Lewati adegan pagi', () => leaveHome('jalan'), 'small']]);
    modal(`<div class="tag">🏠 Pagi di rumah · 06.10</div><div class="big">Sarapan bersama keluarga</div><p class="muted">Ayah dan Ibu sudah menunggu di meja makan.</p>`, [
      ['🤲 Baca doa sebelum makan', () => modal(`<div class="tag">Doa sebelum makan</div><div class="doa"><span class="ar">اَللّٰهُمَّ بَارِكْ لَنَا فِيْمَا رَزَقْتَنَا وَقِنَا عَذَابَ النَّارِ</span><i>Allahumma baarik lanaa fiimaa razaqtanaa wa qinaa ‘adzaaban naar</i></div>`, [['Bismillah, makan', eat, 'main']]), 'main'],
      ['⏩ Lewati adegan pagi', () => leaveHome('jalan'), 'small'],
    ]);
  };
  const eat = () => {
    let n = 0;
    const one = () => {
      modal(`<div class="tag">Sarapan</div><p>Nasi goreng telur dan segelas susu buatan Ibu.</p>`, [[`🥄 Suap (${n}/3)`, () => {
        document.querySelectorAll('#mbtns button').forEach((x) => (x.disabled = true));
        playAnim(player, 'suap', 1.6);
        setTimeout(() => { n++; if (n === 2) bubble(ayah, 'Habiskan, biar kuat belajarnya.', 2200); n < 3 ? one() : done(); }, 1650);
      }, 'opt']]);
    };
    one();
  };
  const done = () => modal(`<div class="tag">Doa sesudah makan</div><div class="doa"><span class="ar">اَلْحَمْدُ لِلّٰهِ الَّذِيْ أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِيْنَ</span><i>Alhamdulillahilladzii ath‘amanaa wa saqaanaa wa ja‘alanaa muslimiin</i></div>`, [['🤲 Aamiin', pamit, 'main']]);
  const pamit = () => {
    addPts(3); toast(isRamadan() ? '+3 ⭐ Sahur & berpamitan dengan keluarga' : '+3 ⭐ Sarapan & berdoa bersama keluarga');
    [player, ayah, ibu].forEach((p) => { dropSpoon(p); p.anim = null; sitPose(p, false); p.armR.rotation.set(0, 0, 0); });      // sendok ditaruh dulu sebelum salim
    player.position.set(RUMAH.x, 0, RUMAH.z + 2.6); player.rotation.y = Math.PI;
    ayah.position.set(RUMAH.x - 1, 0, RUMAH.z + 1.2); ayah.rotation.y = 0;
    ibu.position.set(RUMAH.x + 1, 0, RUMAH.z + 1.2); ibu.rotation.y = 0;
    modal(`<div class="tag">Berpamitan</div><div class="big">Salim kepada Ayah & Ibu</div>`, [['🤝 Salim kepada Ayah', () => {
      $('modal').classList.remove('show'); faceTo(player, ayah); playAnim(player, 'salim', 1.5); playAnim(ayah, 'beritangan', 1.5);
      bubble(player, "Ayah, aku berangkat. Assalamu'alaikum.", 1800);
      setTimeout(() => bubble(ayah, `Wa'alaikumussalam. Belajar yang sungguh-sungguh, ${state.nama}.`, 2600), 900);
      setTimeout(() => modal(`<div class="tag">Berpamitan</div><div class="big">Salim kepada Ibu</div>`, [['🤝 Salim kepada Ibu', () => {
        $('modal').classList.remove('show'); faceTo(player, ibu); playAnim(player, 'salim', 1.5); playAnim(ibu, 'beritangan', 1.5);
        bubble(player, "Bu, aku berangkat. Assalamu'alaikum.", 1800);
        setTimeout(() => bubble(ibu, "Wa'alaikumussalam. Hati-hati, jangan lupa sholat, ya.", 2600), 900);
        setTimeout(() => {
          addPts(3); toast('+3 ⭐ Berbakti: pamit kepada orang tua');
          modal(`<div class="tag">Berangkat sekolah</div><div class="big">Naik apa hari ini?</div>`, [
            ['🚶 Jalan kaki', () => leaveHome('jalan'), 'main'],
            ['🏍️ Naik motor (pakai helm)', () => leaveHome('motor'), 'main'],
          ]);
        }, 2600);
      }, 'main']]), 2600);
    }, 'main']]);
  };
  meal();
}
function leaveHome(how) {
  closeModal(); paused = true; $('modal').classList.remove('low'); homeView(false);
  [player, ayah, ibu].forEach(dropSpoon);
  fade(how === 'motor' ? 'Memakai helm & menyalakan motor…' : 'Berangkat ke sekolah…', 800, () => {
    sitPose(player, false);
    goOutside(HOME.x, HOME.z - 7, Math.PI);
    if (ibuLuar) scene.remove(ibuLuar);
    ibuLuar = makePerson({ putri: true, shirt: 0x8a3b5c, bottom: 0x3a3a3a, hijab: 0xe9c9d4 }); ibuLuar.position.set(HOME.x + 2, 0, HOME.z - 5); ibuLuar.rotation.y = Math.PI; nameTag(ibuLuar, 'Ibu', 0.5); scene.add(ibuLuar);
    playAnim(ibuLuar, 'lambai', 2.5); bubble(ibuLuar, 'Hati-hati di jalan!', 2500);
    setTimeout(() => { if (ibuLuar) { scene.remove(ibuLuar); ibuLuar = null; } }, 30000);
    minutes = 6 * 60 + 40;
    if (how === 'motor') { startRiding(); setObjective('Naik motor ke sekolah, lalu <b>parkir di Parkir Motor</b> (dalam gerbang, sebelah kiri)', PARK_SLOT, () => { parkMotor(); paused = false; classObjective(); }); }
    else if (dayName() === 'Senin' && !upacaraDone) setObjective('Jalan kaki ke sekolah (sebelum 07.15), lalu berbaris di <b>Lapangan Upacara</b>', { x: -20, z: 21 }, upacaraScene);
    else setObjective(`Jalan kaki ke sekolah (sebelum 07.15): menyeberang lewat zebra cross, lalu masuk kelas <b>${state.cls}</b>`, classDoors[state.cls], knockClass);
  });
}
function classObjective() { if (dayName() === 'Senin' && !upacaraDone && !lateDone) return upacaraObjective(); setObjective(`Masuk ke kelas <b>${state.cls}</b> (Gedung ${side()})`, classDoors[state.cls], knockClass); }
