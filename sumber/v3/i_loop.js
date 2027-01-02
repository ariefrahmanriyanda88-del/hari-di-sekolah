
// ---------- kontrol ----------
const keys = new Set();
addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; keys.add(e.key.toLowerCase()); if (e.key === ' ') { e.preventDefault(); doJump(); } if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') openGreet(); });
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
$('talk').addEventListener('click', () => openGreet());
$('cam').addEventListener('click', (e) => { camIdx = (camIdx + 1) % CAMS.length; setCam(); e.currentTarget.textContent = '🎥 ' + CAMS[camIdx][0]; });
$('mute').addEventListener('click', (e) => { Audio.start(); e.currentTarget.textContent = Audio.toggle() ? '🔊' : '🔇'; });
const joy = { active: false, id: null, sx: 0, sy: 0, dx: 0, dy: 0 };
const jb = $('joy'), jk = $('knob'), cv = renderer.domElement;
const LAND = () => innerWidth > innerHeight && matchMedia('(pointer:coarse)').matches;
cv.addEventListener('pointerdown', (e) => {
  if (paused) return;
  if (LAND() && e.clientX > innerWidth * 0.5) return;        // mendatar: setengah kiri untuk jempol kiri (berjalan)
  if ((zone === 'hutan' || zone === 'rimba') && joy.active) return;                // jari kedua memutar pandangan
  document.body.classList.add('joying');
  joy.active = true; joy.id = e.pointerId; joy.sx = e.clientX; joy.sy = e.clientY; joy.dx = joy.dy = 0;
  jb.style.left = e.clientX + 'px'; jb.style.top = e.clientY + 'px'; jb.classList.add('show'); jk.style.transform = 'translate(-50%,-50%)';
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove', (e) => {
  if (!joy.active || e.pointerId !== joy.id) return;
  let dx = e.clientX - joy.sx, dy = e.clientY - joy.sy; const L = Math.hypot(dx, dy), M = 55;
  if (L > M) { dx = (dx / L) * M; dy = (dy / L) * M; }
  joy.dx = dx / M; joy.dy = dy / M; jk.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
});
const endJoy = (e) => { if (e.pointerId === joy.id) { joy.active = false; jb.classList.remove('show'); document.body.classList.remove('joying'); } };
// layar penuh + kunci posisi mendatar (HP)
function goLandscape() {
  const el = document.documentElement;
  const p = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : null;
  if (p && p.then) p.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {});
}
$('musbtn').onclick = () => { Audio.start(); toast('🎵 Musik: ' + Audio.nextStyle()); };
$('fsbtn').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else goLandscape(); };
$('qbanner').addEventListener('click', () => { if (document.body.classList.contains('qgame')) $('qbanner').classList.toggle('mini'); });
$('rotok').onclick = () => document.body.classList.add('rotok');
cv.addEventListener('pointerup', endJoy); cv.addEventListener('pointercancel', endJoy);

function blocked(x, z) {
  const r = 0.55;
  if (zone === 'luar' && (x < -110 || x > 110 || z < -71 || z > 100)) return true;
  for (const c of colliders) {
    if (c.r !== undefined) { if (Math.hypot(x - c.cx, z - c.cz) < c.r + r) return true; }
    else if (x > c.x1 - r && x < c.x2 + r && z > c.z1 - r && z < c.z2 + r) return true;
  }
  return false;
}
let wingWarn = 0;
function wingBlocked(x, z = 0) {
  if (zone !== 'luar' || z > 55.5 || GURU) return false;          // jalan & trotoar depan sekolah: bebas untuk putra dan putri
  const bad = meP() ? x < -WING + 0.6 : x > WING - 0.6;
  if (bad && performance.now() - wingWarn > 2500) { wingWarn = performance.now(); toast(meP() ? 'Ini Area Putra — siswi putri tidak masuk ke sini' : 'Ini Area Putri — siswa putra tidak masuk ke sini'); }
  return bad;
}

// ---------- putaran utama ----------
const clock = new THREE.Clock();
const tmp = new THREE.Vector3();
let walkT = 0, lastPlace = '';
const marker = new THREE.Group();
{
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.4, 4), new THREE.MeshBasicMaterial({ color: 0xffc83d }));
  cone.rotation.x = Math.PI; cone.position.y = 4; marker.add(cone); marker.cone = cone;
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.1, 32), new THREE.MeshBasicMaterial({ color: 0xffc83d, transparent: true, opacity: 0.8 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.08; marker.add(ring);
}
scene.add(marker);
// ---------- lari & lompat ----------
let running = false, jumpV = 0, mvShown = false;
const canMoveFree = () => zone === 'luar' && !riding && !player.sitting && !paused;
function doJump() { if (!canMoveFree() || player.position.y > 0.01 || player.busy > 0) return; jumpV = 7.2; }
$('runbtn').addEventListener('pointerdown', (e) => { e.preventDefault(); running = !running; $('runbtn').classList.toggle('on', running); toast(running ? '🏃 Mode lari' : '🚶 Mode jalan'); });
$('jumpbtn').addEventListener('pointerdown', (e) => { e.preventDefault(); doJump(); });
function updateJump(dt) {
  if (jumpV === 0 && player.position.y <= 0) return false;
  jumpV -= 22 * dt; player.position.y = Math.max(0, player.position.y + jumpV * dt);
  if (player.position.y === 0) { jumpV = 0; return false; }
  player.legL.rotation.x = -0.7; player.legR.rotation.x = 0.35; player.armL.rotation.x = player.armR.rotation.x = -2.4;
  return true;
}
// ---------- performa adaptif: resolusi turun otomatis bila HP berat ----------
let frameN = 0, perfT0 = 0, perfFrames = 0;
function tunePerf(now) {
  if (window.__foto) return;
  if (!perfT0) { perfT0 = now; return; }
  perfFrames++;
  const el = now - perfT0; if (el < 1500) return;
  const fps = perfFrames * 1000 / el; perfT0 = now; perfFrames = 0;
  if (document.hidden) return;
  let pr = pixelRatio;
  if (fps < 45 && pr > 1) pr = Math.max(1, pr - 0.25);
  else if (fps > 56 && pr < PR_MAX) pr = Math.min(PR_MAX, pr + 0.25);
  if (fps < 30 && pr <= 1 && !sun.castShadow && SB.hias.length) { SB.hias.forEach((m) => scene.remove(m)); SB.hias = []; }      // HP lemah: semak & bunga kecil disembunyikan
  if (fps < 34 && pr <= 1 && sun.castShadow) { sun.castShadow = false; renderer.shadowMap.needsUpdate = true; }
  if (pr !== pixelRatio) { pixelRatio = pr; renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight); }
}
function loop() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  updateNPCs(dt); updateAuto(dt); updateRoom(t); updateDoorMarks(t); updateAcara(dt); updateQuiz(dt); updateFly(dt); updateKantin(t); updateBattle(dt, t); updateRace(dt); updateAdv(dt); updateHutan(dt); updateRimba(dt); updateMabar(dt); updateSports(dt); checkBreakBell(); updateHome(t); updateSideJamaah(t); updateLate(dt); updateUpacara(dt);
  { const qg = ['tualang', 'hutan', 'rimba', 'balap', 'pesawat', 'kuis'].includes(zone); if (qg !== loop.qg) { loop.qg = qg; document.body.classList.toggle('qgame', qg); if (!qg) $('qbanner').classList.remove('mini'); } }
  updateFootball(dt, mainAktif());
  const animating = updateAnim(player, dt);
  if (player.busy > 0) player.busy -= dt;
  const walkable = ['luar', 'kantin', 'ruang', 'kuis', 'perpus', 'room', 'masjidin'].includes(zone);
  if (!paused && walkable && !player.sitting) {
    let vx = 0, vz = 0;
    if (keys.has('w') || keys.has('arrowup')) vz -= 1;
    if (keys.has('s') || keys.has('arrowdown')) vz += 1;
    if (keys.has('a') || keys.has('arrowleft')) vx -= 1;
    if (keys.has('d') || keys.has('arrowright')) vx += 1;
    if (joy.active) { vx += joy.dx; vz += joy.dy; }
    let L = Math.hypot(vx, vz);
    if (player.busy > 0) L = 0;
    if (L > 0.1) {
      const sprint = zone === 'luar' && !riding && (running || keys.has('shift'));
      const sp = (riding ? 17 : zone === 'luar' ? (sprint ? 18 : 10) : 6.5) * Math.min(1, L) / L;
      const nx = player.position.x + vx * sp * dt, nz = player.position.z + vz * sp * dt;
      const stuck = blocked(player.position.x, player.position.z);   // bila terjepit, tetap boleh bergerak keluar
      if ((stuck || !blocked(nx, player.position.z)) && !bodyBlocked(player, nx, player.position.z) && !wingBlocked(nx, player.position.z)) player.position.x = nx;
      if ((stuck || !blocked(player.position.x, nz)) && !bodyBlocked(player, player.position.x, nz)) player.position.z = nz;
      let d = Math.atan2(vx, vz) - player.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
      player.rotation.y += d * Math.min(1, dt * 12);
      walkT += dt * (sprint ? 17 : 11); minutes += dt * 0.4;
    } else walkT *= 0.85;
    const runK = zone === 'luar' && (running || keys.has('shift')) ? 1.55 : 1;
    const sw = Math.sin(walkT) * 0.6 * runK * (L > 0.1 ? 1 : 0);
    const airborne = riding ? false : updateJump(dt);                  // di atas motor bukan melompat
    if (riding) { player.position.y = DUDUK_Y; if (!animating && !player.pegang) ridePose(true); }
    if (!riding && !airborne) { player.legL.rotation.x = sw; player.legR.rotation.x = -sw; }
    if (!animating && !riding && !airborne) { player.armL.rotation.x = -sw; player.armR.rotation.x = sw; }

    let best = null, bd = 3.3;
    if (zone !== 'kuis') for (const n of npcs) { if (!n.visible || !canTalk(n)) continue; const dd = Math.hypot(n.position.x - player.position.x, n.position.z - player.position.z); if (dd < bd) { bd = dd; best = n; } }
    if (best !== nearNPC) { nearNPC = best; const tb = $('talk'); if (best) { tb.textContent = `💬 Sapa ${best.name}`; tb.classList.add('show'); } else tb.classList.remove('show'); }

    checkTriggers(); checkSportZones();
    if (['kantin', 'ruang', 'perpus', 'room'].includes(zone) && interior && !leaving && player.position.z - interior.origin.z > interior.D / 2 + 0.2) { leaving = true; paused = true; leaveInterior(); }

    let near = '';
    if (zone === 'luar') for (const p of places) if (Math.hypot(player.position.x - p.x, player.position.z - p.z) < p.r) { near = p.n; break; }
    if (near !== lastPlace) { lastPlace = near; $('loc').textContent = near ? '📍 ' + near : ''; $('loc').style.opacity = near ? 1 : 0; }
    if (Math.floor(t * 4) % 2 === 0) hud();
  }
  if (paused && nearNPC) { nearNPC = null; $('talk').classList.remove('show'); }
  if (zone !== 'luar' && lastPlace) { lastPlace = ''; $('loc').style.opacity = 0; }
  // penanda tujuan
  marker.visible = !!(objective && objective.has && objective.zone === zone);
  if (marker.visible) { marker.position.set(objective.x, 0, objective.z); marker.cone.position.y = 4 + Math.sin(t * 3) * 0.4; marker.cone.rotation.y = t * 2; }
  // kamera
  if (window.__freeCam) { /* kamera bebas (untuk foto denah) */ }
  else if (zone === 'kelas') { camera.position.lerp(classCam, 1 - Math.pow(0.01, dt)); camera.lookAt(classLook); }
  else if (zone === 'rumah') { camera.position.lerp(homeCam, 1 - Math.pow(0.01, dt)); camera.lookAt(homeLook); }
  else if (zone === 'masjid') { camera.position.lerp(msCam, 1 - Math.pow(0.01, dt)); camera.lookAt(msLook); }
  else if (['pesawat', 'battle', 'balap', 'tualang', 'hutan', 'rimba', 'mabar', 'upacara', 'acara'].includes(zone)) { /* kamera diatur oleh mode game masing-masing */ }
  else {
    const off = zone === 'luar' ? tmp.copy(CAM_OFF).multiplyScalar(player.busy > 0 ? 0.42 : 1) : zone === 'kuis' ? tmp.copy(quizCam()) : tmp.copy(intOff());
    off.add(player.position);
    camera.position.lerp(off, 1 - Math.pow(0.001, dt));
    camera.lookAt(player.position.x, player.position.y + (eatingCam ? -0.6 : 1.2), player.position.z);
  }
  for (const l of sceneLabels) { if (l.parent !== scene) continue; const d = camera.position.distanceTo(l.position); l.material.opacity = THREE.MathUtils.clamp((d - 16) / 10, 0, 1); }
  updateDoors(dt, player); updateBubbles(); updateTags(); updateMatch(dt); updateEsa(dt); updateIstirahat(dt); updateTraffic(dt); updateWudhuCrowd(dt);
  const mvWant = zone === 'luar' && !paused && !riding && !player.sitting;
  if (mvWant !== mvShown) { mvShown = mvWant; $('mv').classList.toggle('show', mvWant); if (!mvWant && player.position.y > 0) { player.position.y = 0; jumpV = 0; } }
  frameN++; if (frameN % 2 === 0) { followShadow(zone === 'hutan' && hutan ? { x: HTN.x + hutan.p.x, z: HTN.z + hutan.p.z, jauh: 1 } : zone === 'rimba' && rimba ? { x: HTN.x + rimba.aku.x, z: HTN.z + rimba.aku.z, jauh: 1 } : zone === 'mabar' ? mabarBayang() : player.position); renderer.shadowMap.needsUpdate = true; }
  tunePerf(clock.getElapsedTime ? performance.now() : 0);
  if (window.__view) { const q = window.__view; camera.position.set(q[0], q[1], q[2]); camera.lookAt(q[3], q[4], q[5]); }
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
addEventListener('resize', () => { setCam(); setClassCam(); setMsCam(); setHomeCam(); renderer.setSize(innerWidth, innerHeight); if (zone === 'rumah') homeView(true); });

// ---------- editor avatar (layar awal) ----------
const AVR = {};
function avatarEditor() {
  const putri = isPutri(sel.value), key = putri ? 'P' : 'L';
  state.avatar = state.avatar || {};
  const a = state.avatar[key] = { ...defaultAvatar(putri), ...(state.avatar[key] || {}) };
  if (!AVR.r) {
    AVR.r = new THREE.WebGLRenderer({ canvas: $('avcv'), antialias: true, alpha: true }); AVR.r.setPixelRatio(Math.min(devicePixelRatio, 2)); AVR.r.setSize(180, 180, false);
    AVR.s = new THREE.Scene(); AVR.s.add(new THREE.HemisphereLight(0xffffff, 0x99aa99, 2.2)); const d = new THREE.DirectionalLight(0xffffff, 1.6); d.position.set(2, 4, 5); AVR.s.add(d);
    AVR.c = new THREE.PerspectiveCamera(30, 1, 0.1, 50); AVR.c.position.set(0, 1.75, 4.9); AVR.c.lookAt(0, 1.24, 0);
  }
  const rebuild = () => { if (AVR.m) AVR.s.remove(AVR.m); AVR.m = makePerson(avatarModel(putri, a)); AVR.s.add(AVR.m); };
  const sw = (c) => (c == null ? '#ffffff' : '#' + c.toString(16).padStart(6, '0'));
  const rows = [['Warna kulit', 'skin', AV.skin.map((c) => ['', sw(c)])]];
  if (putri) rows.push(['Model jilbab', 'hijab', [['Segi empat (menutup dada)'], ["Syar'i panjang"]]], ['Warna jilbab', 'hijabC', AV.hijabC.map((c) => ['', sw(c)])]);
  else rows.push(['Model rambut', 'hair', [['Pendek rapi'], ['Cepak'], ['Belah samping'], ['Ikal pendek']]], ['Warna rambut', 'hairC', AV.hairC.map((c) => ['', sw(c)])], ['Peci', 'peci', [['Tanpa peci'], ['Hitam'], ['Putih']]]);
  rows.push(['Mata', 'eye', [['Bulat'], ['Sipit'], ['Besar']]], ['Alis', 'brow', [['Tipis'], ['Tebal']]], ['Senyum', 'mouth', [['Senyum'], ['Kalem'], ['Ceria']]], ['Kacamata', 'glasses', [['Tanpa'], ['Hitam'], ['Cokelat'], ['Perak']]], ['Warna tas', 'bag', AV.bag.map((c) => ['', sw(c)])]);
  $('avopts').innerHTML = rows.map(([t, k, opts]) => `<div class="avrow"><b>${t}</b><div class="ch">${opts.map(([lbl, col], i) => `<button type="button" data-k="${k}" data-i="${i}" class="${col ? 'sw' : ''}${a[k] === i ? ' on' : ''}" ${col ? `style="background:${col}" aria-label="${t} ${i + 1}"` : ''}>${lbl}</button>`).join('')}</div></div>`).join('');
  $('avopts').querySelectorAll('button').forEach((b) => (b.onclick = () => {
    a[b.dataset.k] = +b.dataset.i; b.parentNode.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); rebuild();
  }));
  rebuild(); $('avatar').classList.add('show');
  const spin = () => { if (!$('avatar').classList.contains('show')) return; AVR.m.rotation.y = Math.sin(performance.now() / 1400) * 0.7; AVR.r.render(AVR.s, AVR.c); requestAnimationFrame(spin); }; spin();
}
$('avbtn').onclick = avatarEditor;
$('avdone').onclick = () => { $('avatar').classList.remove('show'); save(); setPlayer(isPutri(sel.value)); toast('🎨 Avatar tersimpan'); };
// ---------- layar awal ----------
const sel = $('clssel');
sel.innerHTML = DATA.classes.map((c) => `<option ${c === state.cls ? 'selected' : ''}>${c}</option>`).join('');
const dsel = $('daysel');                                          // tanggal mulai (kalender 2027)
dsel.value = state.tgl && state.tgl >= CAL_START ? state.tgl : todayWIB();
$('nama').value = state.nama || '';
$('nama').oninput = () => $('nama').classList.remove('err');
function startLabel() {
  const same = sel.value === state.cls && state.day > 1 && $('nama').value.trim() === state.nama;
  $('startbtn').textContent = same ? `Lanjutkan · ${state.tgl ? tglLabel(state.tgl) : 'Hari ke-' + state.day}` : 'Mulai Hari Pertama';
  $('resetbtn').style.display = same ? '' : 'none';
}
sel.onchange = startLabel; $('nama').addEventListener('input', startLabel); startLabel();
$('schoolsub').textContent = `Simulasi keseharian siswa ${SCHOOL.nama}`;
$('schoolname').textContent = `🏫 ${SCHOOL.nama} · ${SCHOOL.sub}`;
$('schoolswap').onclick = () => $('schoollist').classList.toggle('show');
if (window.HDS && !SCHOOL.demo) { $('kodewrap').style.display = ''; $('gurulink').style.display = 'block'; $('kode').value = state.kode || ''; $('kode').oninput = () => { $('kodeerr').textContent = ''; }; }
if (GURU) {                                                         // layar awal mode guru
  $('gurujkwrap').style.display = ''; $('gurujk').value = GURU.jk;
  $('nama').maxLength = 40; $('nama').value = GURU.nama || ''; $('nama').placeholder = 'Nama guru, mis. Ustadz Arief';
  $('clslbl').textContent = 'Kelas untuk mencoba tugas'; $('avbtn').style.display = 'none'; $('kodewrap').style.display = 'none'; $('gurulink').style.display = 'none';
  $('schoolsub').textContent = '🧑‍🏫 Mode Guru · berkeliling sekolah & mencoba tugas (nilai tidak masuk rekap)';
  const lbl = () => { $('startbtn').textContent = `Masuk sebagai ${guruNama($('nama').value)}`; $('resetbtn').style.display = 'none'; };
  $('nama').addEventListener('input', lbl); $('gurujk').onchange = () => { GURU.jk = $('gurujk').value; lbl(); }; sel.addEventListener('change', lbl); lbl();
  $('gurubtn').onclick = () => guruMenu(); { const b = document.createElement('button'); b.type = 'button'; b.id = 'gnilai'; b.textContent = '📊 Nilai'; b.onclick = guruPanel; document.body.appendChild(b); }
}
let onlineDone = '';
const HUTAN_LINK = !GURU && new URLSearchParams(location.search).has('hutan');
if (HUTAN_LINK) { const q = new URLSearchParams(location.search), k = DATA.classes.find((c) => c.replace(/\s+/g, '-') === q.get('hutan')); if (k) { sel.value = k; pilKelas = k; startLabel(); } const c = (q.get('k') || '').replace(/[^\w]/g, '').slice(0, 12).toUpperCase(); if (c) { $('kode').value = c; if (k) $('kodewrap').style.display = 'none'; } }
if (GURU && new URLSearchParams(location.hash.slice(1)).get('hutan') === '1') { const k = new URLSearchParams(location.hash.slice(1)).get('kelas'); if (DATA.classes.includes(k)) sel.value = k; }
const MABAR_KODE = HUTAN_LINK ? 'hutan' : (new URLSearchParams(location.search).get('mabar') || '').replace(/[^\w-]/g, '').slice(0, 30);
if (MABAR_KODE && !GURU) {                                          // dibuka dari link mabar: cukup nama & kelas
  document.body.classList.add('linkmabar'); $('kodewrap').firstChild.textContent = 'Kode kelas (boleh kosong)'; $('mabarbtn').classList.add('main'); $('mabarbtn').innerHTML = /^\d{6}$/.test(MABAR_KODE) ? `👥 Gabung Mabar · kode ${MABAR_KODE}` : HUTAN_LINK ? '🌴 Masuk Hutan Terbuka' : '👥 Main bersama teman';
  const c = DATA.classes.find((k) => 'ruang-' + k.replace(/\s+/g, '-') === MABAR_KODE); if (c) { sel.value = c; startLabel(); }
}
if (GURU) $('mabarbtn').style.display = 'none';
$('mabarbtn').onclick = async () => {                                // langsung mabar dari layar awal (tanpa mengubah permainan yang tersimpan)
  const nm = $('nama').value.trim(), btn = $('mabarbtn'); if (!nm) { $('nama').classList.add('err'); $('nama').focus(); return; }
  const kode = $('kode').value.trim().toUpperCase().replace(/\s/g, ''), key = kode + '|' + sel.value + '|' + nm;
  if (window.HDS && !SCHOOL.demo && kode && onlineDone !== key) { const t = btn.innerHTML; btn.disabled = true; btn.textContent = '⏳ Menghubungkan…'; try { const r = await window.HDS.masukMurid(nm, sel.value, kode); Object.assign(QBANK, r.bank); ONLINE_MODE = r.mode; ONLINE_GURU = r.guru || {}; addOnlineBooks(r.books); onlineDone = key; } catch (e) { $('kodeerr').textContent = e.message || String(e); btn.disabled = false; btn.innerHTML = t; return; } btn.disabled = false; btn.innerHTML = t; }
  Audio.start(); $('start').classList.add('hide');
  aturBank(sel.value); const pulang = () => { goOutside(0, 63, Math.PI); paused = true; hud(); $('start').classList.remove('hide'); };
  const lari = () => mabarMasuk({ nama: nm, putri: isPutri(sel.value), kelas: sel.value, kode: MABAR_KODE, keluar: pulang });
  const hutan = (batal, game) => { if (matchMedia('(pointer:coarse)').matches) goLandscape(); const lama = state; state = { ...state, day: 1, cls: sel.value, nama: nm }; setPlayer(isPutri(sel.value)); document.body.classList.add('playing'); paused = true; const pulih = () => { state = lama; document.body.classList.remove('playing'); }; hutanKeluar = () => { pulih(); pulang(); }; (game ? (f) => menuLain(game, f) : menuHutan)(() => { hutanKeluar = null; closeModal(); pulih(); batal(); }); };
  if (/^(\d{6}|ruang-.*)$/.test(MABAR_KODE)) return lari(); if (HUTAN_LINK) return hutan(pulang);
  const buka = () => pilihMabar(() => hutan(buka), lari, () => { closeModal(); pulang(); }, (g) => hutan(buka, g)); buka();
};
$('startbtn').onclick = async () => {
  const nm = $('nama').value.trim();
  if (!nm) { $('nama').classList.add('err'); $('nama').focus(); return; }
  if (matchMedia('(pointer:coarse)').matches) goLandscape(); aturBank(sel.value);
  document.body.classList.add('playing');
  if (GURU) {                                                       // ---- mode guru ----
    GURU.jk = $('gurujk').value; const nmG = guruNama(nm);
    if (window.HDS && window.HDS.masukGuru && !SCHOOL.demo) { try { const r = await window.HDS.masukGuru(sel.value); Object.assign(QBANK, r.bank); ONLINE_MODE = r.mode; ONLINE_GURU = r.guru || {}; addOnlineBooks(r.books); setTimeout(() => toast(r.mapel.length ? `✅ Soal guru dimuat: ${r.mapel.join(', ')}` : 'Belum ada soal online untuk kelas ini'), 1500); } catch (e) {} }
    state = { day: 1, points: 0, cls: sel.value, nama: nmG, avatar: state.avatar }; state.tgl = dsel.value || todayWIB(); ensurePlayable();
    Audio.start(); Audio.loadUrl('azan.mp3'); setPlayer(GURU.jk === 'P');
    builtFor = ''; populate(); populateRuang(); { const e = calEvent(state.tgl); e && e.scene ? startEventDay(e) : startGuruDay(); }
    $('start').classList.add('hide'); paused = false; return;
  }
  if (window.HDS && !SCHOOL.demo) {
    const kode = $('kode').value.trim().toUpperCase().replace(/\s/g, ''), key = kode + '|' + sel.value + '|' + nm;
    if (kode && onlineDone !== key) {
      const btn = $('startbtn'); btn.disabled = true; btn.textContent = '⏳ Menghubungkan ke sekolah…';
      try {
        const r = await window.HDS.masukMurid(nm, sel.value, kode);
        Object.assign(QBANK, r.bank); ONLINE_MODE = r.mode; ONLINE_GURU = r.guru || {}; addOnlineBooks(r.books); onlineDone = key;
        setTimeout(() => toast(r.mapel.length ? `✅ Terhubung · soal dari guru: ${r.mapel.join(', ')}` : '✅ Terhubung ke kelas · nilai akan terkirim ke guru'), 1500);
      } catch (e) { btn.disabled = false; startLabel(); $('kodeerr').textContent = e.message || String(e); return; }
      btn.disabled = false;
    } else if (!kode) toast('Main tanpa kode kelas: nilai tidak terkirim ke guru');
    state.kode = kode;
  }
  if (sel.value !== state.cls || nm !== state.nama) state = { day: 1, points: 0, cls: sel.value, kode: state.kode, avatar: state.avatar };
  state.nama = nm;
  if (dsel.value) state.tgl = dsel.value; ensurePlayable();
  Audio.start(); Audio.loadUrl('azan.mp3'); save(); setPlayer(meP());
  builtFor = ''; populate(); populateRuang(); startDay();
  $('start').classList.add('hide'); paused = false;
};
$('resetbtn').onclick = () => { state = { day: 1, points: 0, cls: sel.value, nama: state.nama, avatar: state.avatar }; save(); startLabel(); };
setPlayer(meP());
setClassCam(); setMsCam();
populate(); populateRuang();
if (!state.tgl || state.tgl < CAL_START) state.tgl = todayWIB();
today = DATA.sched[state.cls][dayIdx()].blocks;
buildDoorMarks();
$('day').onclick = () => openCalendar();
$('skipbtn').onclick = (e) => { e.stopPropagation(); skipObjective(); };
goOutside(0, 63, Math.PI); paused = true;
hud();
window.__audio = Audio;
window.__scene = scene;
flushStatic();
window.__sc = scene; window.__rd = renderer; window.__info = () => ({ ...renderer.info.render, geo: renderer.info.memory.geometries });
window.__pl = () => [player.position.x, player.position.z, player.armL.fore.rotation.x, !!player.pegang]; window.__park = () => parkMotor(); window.__trf = () => TRF.veh.filter((v) => !v.car && v.kid && v.state === 'jalan').map((v) => [v.g.position.x, v.g.position.z]);
window.__motor = () => { const g = new THREE.Group(); [["L", 0x2f4f8f], ["P", 0xc0392b]].forEach(([j, c], i) => { const m = makeMotor(c), p = makePerson(i ? teacherModel(j, 1) : studentModel(false, 0)); p.position.set(0, DUDUK_Y, DUDUK_Z); p.legL.rotation.x = p.legR.rotation.x = -1.2; pegangMotor(p); m.add(p); m.position.set(i * 2.4 - 1.2, 0, 0); g.add(m); }); g.position.set(-70, 0, 11); scene.add(g); };
window.__dbg = { menuKt: () => menuLapangan((f) => { leaveInterior(); setTimeout(f, 700); }), main: (k) => keLapangan(k), skip: () => skipObjective(), masjidWalk: () => enterMasjidWalk(), uks: () => enterUKS(), labRoom: () => enterLabRoom(), wudhuRoom: () => enterWudhuRoom(), tri: () => { let t = 0, n = 0; for (const m of [studentModel(false, 0), studentModel(true, 1)]) { const p = makePerson(m); p.traverse((o) => { if (o.isMesh) { n++; const g = o.geometry; t += (g.index ? g.index.count : g.attributes.position.count) / 3; } }); } return [t, n]; }, leave: (h) => leaveHome(h || 'jalan'), tp: (x, z) => player.position.set(x, 0, z), lineup: (mode) => { const g = new THREE.Group(); const ms = mode === 'dekat' ? [studentModel(false, 0), studentModel(false, 1), studentModel(false, 2), studentModel(false, 3), teacherModel('L', 2), studentModel(true, 0), teacherModel('P', 1)] : [studentModel(false, 0), studentModel(true, 1), teacherModel('L', 2), teacherModel('P', 3), studentModel(false, 3), teacherModel('P', 4), studentModel(true, 2)]; ms.forEach((m, i) => { const p = makePerson(m); p.position.set((i - 3) * 1.55, 0, 0); if (mode === 'jalan') { const k = i % 2 ? 1 : -1; p.legL.rotation.x = 0.55 * k; p.legR.rotation.x = -0.55 * k; p.armL.rotation.x = -0.55 * k; p.armR.rotation.x = 0.55 * k; } if (mode === 'duduk') sitPose(p, true); if (mode === 'dekat') p.position.x = (i - 3) * 0.85; if (mode === 'samping') p.rotation.y = Math.PI / 2; if (['salim', 'dada', 'lambai', 'suap'].includes(mode)) { playAnim(p, mode, 2); updateAnim(p, mode === 'suap' ? 0.5 : 1); } if (mode === 'hormat') { p.armR.rotation.x = -0.5; p.armR.rotation.z = -1.42; p.elbow = -0.5; p.elbowZ = -2.3; } if (['takbir', 'sedekap', 'rukuk', 'sujud', 'duduk'].includes(mode)) { p.baseRot = 0; pose(p, mode); p.position.x = (i - 3) * 1.55; } if (window.__rot) p.rotation.y = window.__rot; g.add(p); }); const cv = document.createElement('canvas'); cv.width = 1000; cv.height = 520; cv.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#cfe6f2'; document.body.appendChild(cv); const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); r.shadowMap.enabled = true; const sc = new THREE.Scene(); sc.background = new THREE.Color(0xcfe6f2); sc.add(new THREE.HemisphereLight(0xffffff, 0x8a9a8a, 2.2)); const d = new THREE.DirectionalLight(0xffffff, 1.6); d.position.set(3, 6, 5); d.castShadow = true; sc.add(d); const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 10), mat(0xe8e2d0)); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl); sc.add(g); const c = new THREE.PerspectiveCamera(32, 1000 / 520, 0.1, 100); if (mode === 'dekat') { c.position.set(0, 1.9, 5.2); c.lookAt(0, 1.45, 0); } else { c.position.set(0, 2.6, 13); c.lookAt(0, 1.2, 0); } if (window.__cam) { const q = window.__cam; c.position.set(q[0], q[1], q[2]); c.lookAt(q[3], q[4], q[5]); } r.render(sc, c); r.render(sc, c); r.render(sc, c); return 1; }, lab: (g) => startLabGame(g, Object.keys(QBANK).find((k) => QBANK[k].length >= 5)), qz: () => quiz, codes: () => Object.keys(QBANK).filter((k) => QBANK[k].length >= 3), adv: (g) => startLabGame('petualangan', g || Object.keys(QBANK).find((k) => QBANK[k].length >= 5)), A: () => adv, ph: (p) => { phase = p; objective = null; hud(); }, cd: () => classDoors[state.cls], kd: () => kantinDoor(), pawai: () => pawaiScene(), lomba: (k) => { acaraEv = calEvent('2027-08-17'); startLomba(k); }, scene: (k) => { acaraEv = CAL_EVENTS.find((e) => e.scene === k); SCENES[k](acaraEv); }, S: () => state, tgl: (d) => jumpToDate(d), cal: () => openCalendar(), tap: () => lombaTap(), kop: () => enterKoperasi(), greet: (nm) => { nearNPC = npcs.find((n) => n.name === nm); openGreet(); }, tu: () => enterTU(), ruang: (p) => enterRuang(!!p), gk: (m) => { const f = today.find((b) => b.s); guruEnterClass(m, f); }, st: () => ({ paused, zone, hit: computeHit(), obj: objective && [objective.x, objective.z, objective.zone], p: [player.position.x, player.position.z] }), yayasan: () => enterYayasan(), balai: () => enterBalai(true), guruMenu: () => guruMenu(), kep: (i) => startKeperluan(KEPERLUAN[i]), masjid: () => masjidScene(() => {}), obj: (t) => setObjective(t, null, null), knock: () => knockClass(), lunch: () => lunchChoice(), jajan: () => enterKantin('jajan'), makanSiang: () => { lunchMode = true; enterKantin(true); }, sunnah: () => { minutes = 13 * 60; phase = 'santai'; hasWudhu = true; dhuhaScene(); }, doWudhu: () => doWudhu('Zuhur'), enterToilet: () => enterToilet(), enterKantin: () => enterKantin(), mbgGame: () => mbgGame(), eatScene: () => eatScene(), istirahat1: () => istirahat1(), enterLibrary: () => enterLibrary(), openShelf: (i) => openShelf(i), colAt: (x, z) => colliders.filter((c) => c.r ? Math.hypot(c.cx - x, c.cz - z) < c.r + 0.6 : x > c.x1 - 0.6 && x < c.x2 + 0.6 && z > c.z1 - 0.6 && z < c.z2 + 0.6), joinBall: () => joinBall(), joinSport: (k) => joinSport(k), match: () => match, jump: () => doJump(), setPhase2: (p) => (phase = p), upacara: () => upacaraScene(), walkersVis: () => walkers.filter((n) => n.visible).length, enterRuang: (p) => enterRuang(p), enterClass: () => enterClass('Silakan masuk'), roomAction: (id) => roomAction(id), enterKepsek: () => enterKepsek(), enterTU: () => enterTU(), goOutside: (x, z, r) => goOutside(x, z, r), camera, setZone: (z) => (zone = z),  get paused() { return paused; }, blocked: (x, z) => blocked(x, z), bb: (x, z) => bodyBlocked(player, x, z), get fly() { return fly; }, get race() { return race; }, get battle() { return battle; }, sb: (s) => startBattle(today.find((b) => b.s === s), QBANK[s], () => {}), sr: (s) => startRace(today.find((b) => b.s === s), QBANK[s], () => {}), openLab: () => openLab(), get quiz() { return quiz; }, get state() { return state; }, get zone() { return zone; }, get phase() { return phase; }, get objective() { return objective; }, lessonDone: (a) => lessonDone(today.find((b) => b.a === a)), today: () => today, setPhase: (p) => (phase = p), classDoors, doorsOut, KANTIN, KT_SEAT, QZ };
loop();
