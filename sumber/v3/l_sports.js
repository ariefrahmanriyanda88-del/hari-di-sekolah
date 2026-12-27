
// =====================================================================
//  OLAHRAGA SAAT ISTIRAHAT: lapangan voli & lapangan basket (bisa ikut main)
// =====================================================================
// lapangan voli & basket ada di masing-masing area: putra (barat) dan putri (timur)
const COURTS = { PA: { voli: { ax: -78, bx: -66, az: -70, bz: -50, net: -60 }, bask: { ax: -95, bx: -81, az: -70, bz: -48 } } };
COURTS.PI = { voli: { ax: 66, bx: 78, az: -70, bz: -50, net: -60 }, bask: { ax: 81, bx: 95, az: -70, bz: -48 } };
let VOLI, BASK;
function prepCourt(V, B) { V.cx = (V.ax + V.bx) / 2; B.cx = (B.ax + B.bx) / 2; B.hN = B.az + 1.6; B.hS = B.bz - 1.6; }
['PA', 'PI'].forEach((sd) => {
  const V = COURTS[sd].voli, B = COURTS[sd].bask; prepCourt(V, B);
  const nm = sd === 'PA' ? 'Putra' : 'Putri', east = sd === 'PA' ? 1 : -1;
  plane(V.ax - 1, V.az - 1, V.bx + 1, V.bz + 1, 0x3f8fbf, 0.05);
  plane(V.ax, V.az, V.bx, V.bz, 0xd98a4a, 0.06);
  [[V.ax, V.az, V.bx, V.az + 0.15], [V.ax, V.bz - 0.15, V.bx, V.bz], [V.ax, V.az, V.ax + 0.15, V.bz], [V.bx - 0.15, V.az, V.bx, V.bz], [V.ax, V.net - 0.08, V.bx, V.net + 0.08]]
    .forEach(([a, b, c, d]) => plane(a, b, c, d, 0xffffff, 0.08));
  box(V.ax - 0.6, 1.25, V.net, 0.15, 2.5, 0.15, 0xdddddd); box(V.bx + 0.6, 1.25, V.net, 0.15, 2.5, 0.15, 0xdddddd);
  const net = new THREE.Mesh(new THREE.BoxGeometry(V.bx - V.ax + 1.2, 0.9, 0.04), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 })); net.position.set(V.cx, 2.0, V.net); scene.add(net);
  label('Lapangan Voli ' + nm, V.cx, 4.6, V.net, 1.1);
  plane(B.ax - 1, B.az - 1, B.bx + 1, B.bz + 1, 0x2f6b8f, 0.05);
  plane(B.ax, B.az, B.bx, B.bz, 0xc9773f, 0.06);
  const bz = (B.az + B.bz) / 2;
  [[B.ax, B.az, B.bx, B.az + 0.15], [B.ax, B.bz - 0.15, B.bx, B.bz], [B.ax, B.az, B.ax + 0.15, B.bz], [B.bx - 0.15, B.az, B.bx, B.bz], [B.ax, bz - 0.08, B.bx, bz + 0.08]]
    .forEach(([a, b, c, d]) => plane(a, b, c, d, 0xffffff, 0.08));
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.8, 1.95, 36), mat(0xffffff)); ring.rotation.x = -Math.PI / 2; ring.position.set(B.cx, 0.09, bz); scene.add(ring);
  [[B.hN, -1], [B.hS, 1]].forEach(([hz, s]) => {
    box(B.cx, 1.8, hz + s * 1.1, 0.2, 3.6, 0.2, 0x555b63);                 // tiang di belakang papan (luar lapangan)
    box(B.cx, 3.6, hz + s * 0.55, 1.8, 1.1, 0.08, 0xffffff);                // papan pantul di belakang ring
    box(B.cx, 3.15, hz + s * 0.35, 0.12, 0.08, 0.4, 0xe0623e);             // penyangga ring ke papan
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 8, 20), mat(0xe0623e)); hoop.rotation.x = Math.PI / 2; hoop.position.set(B.cx, 3.05, hz); scene.add(hoop);
  });
  label('Lapangan Basket ' + nm, B.cx, 5.6, bz, 1.1);
  doorOut('voli', east > 0 ? V.bx + 1.8 : V.ax - 1.8, V.net, 2.2);
  doorOut('basket', east > 0 ? B.bx + 1.4 : B.ax - 1.4, bz, 2.0);
  places.push({ n: 'Lapangan Voli ' + nm, x: V.cx, z: V.net, r: 10 }, { n: 'Lapangan Basket ' + nm, x: B.cx, z: bz, r: 11 });
});
VOLI = COURTS.PA.voli; BASK = COURTS.PA.bask;
const sportBall = (c) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), mat(c)); m.castShadow = true; scene.add(m); return m; };
const vBall = sportBall(0xfff2a0), bBall = sportBall(0xe8762c);
const mainAktif = () => ['istirahat1', 'santai', 'pulang', 'guru'].includes(phase) && zone === 'luar';   // kapan lapangan dipakai
let voli = null, basket = null, playingSport = null;
function sportPerson(putri, color, i, name) {
  const m = putri ? { putri: true, shirt: color, bottom: 0x3a3a3a, hijab: 0xffffff, skin: SKINS[i % 4] } : { shirt: color, bottom: 0x1a1a1a, tie: false, skin: SKINS[i % 4] };
  const g = makePerson(m); g.nm = name; nameTag(g, name, 0.45, 2.5); scene.add(g); return g;
}
function moveTo(p, x, z, sp, dt) {
  const dx = x - p.position.x, dz = z - p.position.z, L = Math.hypot(dx, dz);
  if (L > 0.15) { const s = Math.min(L, sp * dt); p.position.x += dx / L * s; p.position.z += dz / L * s; p.rotation.y = Math.atan2(dx, dz); p.walkT += dt * 11; }
  const sw = L > 0.15 ? Math.sin(p.walkT) * 0.7 : 0;
  if (!p.anim) { p.legL.rotation.x = sw; p.legR.rotation.x = -sw; p.armL.rotation.x = -sw; p.armR.rotation.x = sw; }
  return L;
}
function flight(from, to, apex, dur) { return { from: from.clone(), to: to.clone(), apex, dur, t: 0 }; }
function flyPos(f, out) { const k = Math.min(1, f.t / f.dur); out.lerpVectors(f.from, f.to, k); out.y += Math.sin(k * Math.PI) * f.apex; return k; }
function buildSports() {
  [voli, basket].forEach((s) => s && s.ps.forEach((p) => scene.remove(p)));
  VOLI = COURTS[meP() ? 'PI' : 'PA'].voli; BASK = COURTS[meP() ? 'PI' : 'PA'].bask;
  const putri = meP(), nm = (i) => classmateNames[(12 + i) % classmateNames.length] || 'Teman';
  voli = { ps: [
    Object.assign(sportPerson(putri, 0x2f8a5c, 0, nm(0)), { team: 0, home: [VOLI.ax + 3, VOLI.net + 4.5] }),
    Object.assign(sportPerson(putri, 0x2f8a5c, 1, nm(1)), { team: 0, home: [VOLI.bx - 3, VOLI.net + 4.5] }),
    Object.assign(sportPerson(putri, 0xd9577a, 2, nm(2)), { team: 1, home: [VOLI.ax + 3, VOLI.net - 4.5] }),
    Object.assign(sportPerson(putri, 0xd9577a, 3, nm(3)), { team: 1, home: [VOLI.bx - 3, VOLI.net - 4.5] }),
  ], f: null, score: [0, 0], wait: 1, server: 0, recv: null };
  voli.ps.forEach((p) => p.position.set(p.home[0], 0, p.home[1]));
  basket = { ps: [
    Object.assign(sportPerson(putri, 0x1e88e5, 4, nm(4)), { team: 0 }), Object.assign(sportPerson(putri, 0x1e88e5, 5, nm(5)), { team: 0 }),
    Object.assign(sportPerson(putri, 0xf57c00, 6, nm(6)), { team: 1 }), Object.assign(sportPerson(putri, 0xf57c00, 7, nm(7)), { team: 1 }),
  ], holder: null, f: null, loose: null, score: [0, 0], hold: 0 };
  basket.ps.forEach((p, i) => p.position.set(BASK.cx - 3 + (i % 2) * 6, 0, (BASK.az + BASK.bz) / 2 + (p.team ? -3 : 3)));
  basket.holder = basket.ps[0];
}
// ---------- voli ----------
function voliSide(z) { return z > VOLI.net ? 0 : 1; }
function voliTarget(team) {   // titik jatuh di sisi tim lawan dari `team`
  const zs = team === 0 ? [VOLI.az + 1.5, VOLI.net - 1.5] : [VOLI.net + 1.5, VOLI.bz - 1.5];
  return new THREE.Vector3(VOLI.ax + 1.2 + Math.random() * (VOLI.bx - VOLI.ax - 2.4), 0.3, zs[0] + Math.random() * (zs[1] - zs[0]));
}
function voliHit(hitter, team) {
  const to = voliTarget(team), from = hitter.position.clone(); from.y = 2.3;
  voli.f = flight(from, to, 4.2, 1.35 + Math.random() * 0.3); voli.f.team = team;
  playAnim(hitter, 'lambai', 0.5);
  const recvTeam = 1 - team, cands = voli.ps.filter((p) => p.team === recvTeam).concat(playingSport === 'voli' && recvTeam === 0 ? [player] : []);
  voli.recv = cands.reduce((a, b) => (a.position.distanceTo(to) < b.position.distanceTo(to) ? a : b));
}
function updateVoli(dt, active) {
  vBall.visible = active; voli.ps.forEach((p) => (p.visible = active));
  if (!active) return;
  const V = voli;
  if (!V.f) {
    V.wait -= dt;
    const srv = V.ps.find((p) => p.team === V.server);
    if (V.wait <= 0) voliHit(srv, V.server);
    else { vBall.position.copy(srv.position); vBall.position.y = 2.2; }
  } else {
    V.f.t += dt; const k = flyPos(V.f, vBall.position);
    const r = V.recv;
    if (r && r !== player) moveTo(r, V.f.to.x, V.f.to.z + (r.team ? -0.4 : 0.4), 5.2, dt);
    const meHit = r === player && performance.now() - (V.press || 0) < 450 && k >= 0.55 && player.position.distanceTo(vBall.position) < 2.6;
    if (r === player && k >= 0.55 && !V.hint && player.position.distanceTo(vBall.position) < 4) { V.hint = true; toast('🏐 Tekan PUKUL sekarang!'); }
    if (meHit || (r !== player && k >= 0.86 && r && Math.hypot(r.position.x - V.f.to.x, r.position.z - V.f.to.z) < 1.1)) {
      V.hint = false;
      if (r === player) { Audio.sfx('knock'); bubble(player, pick(['Hap!', 'Oper!', 'Smash!']), 800); addPts(1); }
      voliHit(r, r === player ? 0 : r.team);
    } else if (k >= 1) {
      const win = V.f.team; V.score[win]++; V.server = win; V.wait = 1.4; V.f = null;
      bubble(V.ps.find((p) => p.team === win), `Poin! ${V.score[0]}–${V.score[1]}`, 1400);
      if (playingSport === 'voli' && win === 0) addPts(2);
    }
  }
  if (!V.f) V.hint = false;
  V.ps.forEach((p) => { if (p !== V.recv || !V.f) moveTo(p, p.home[0], p.home[1], 3, dt); });
}
// ---------- basket ----------
const hoopOf = (team) => new THREE.Vector3(BASK.cx, 3.05, team === 0 ? BASK.hN : BASK.hS);
function shootBasket(shooter, team) {
  const H = hoopOf(team), d = Math.hypot(shooter.position.x - H.x, shooter.position.z - H.z);
  const from = shooter.position.clone(); from.y = 2.3;
  basket.f = flight(from, H, 2.4 + d * 0.12, 1.0 + d * 0.05);
  basket.f.make = Math.random() < (d < 4 ? 0.72 : d < 7 ? 0.5 : 0.3); basket.f.team = team; basket.f.by = shooter;
  basket.holder = null; playAnim(shooter, 'lambai', 0.6);
}
function updateBasket(dt, active) {
  bBall.visible = active; basket.ps.forEach((p) => (p.visible = active));
  if (!active) return;
  const B = basket, all = B.ps.concat(playingSport === 'basket' ? [player] : []), teamOf = (p) => (p === player ? 0 : p.team);
  if (B.holder) {
    const h = B.holder, t = teamOf(h), H = hoopOf(t);
    bBall.position.set(h.position.x + 0.45, 0.35 + Math.abs(Math.sin(performance.now() / 160)) * 0.8, h.position.z);
    if (h !== player) {
      const d = moveTo(h, H.x + (Math.random() - 0.5) * 0.2, H.z + (t === 0 ? 4.5 : -4.5), 3.6, dt);
      if (d < 0.4) { B.hold += dt; if (B.hold > 0.6) { B.hold = 0;
        if (playingSport === 'basket' && t === 0 && Math.random() < 0.45) { const from = h.position.clone(); from.y = 1.6; B.f = flight(from, player.position.clone().setY(1.4), 1.2, 0.7); B.f.pass = true; B.holder = null; bubble(h, `Tangkap, ${state.nama}!`, 1000); }
        else shootBasket(h, t); } }
    }
  } else if (B.f) {
    B.f.t += dt; const k = flyPos(B.f, bBall.position);
    if (k >= 1) {
      if (B.f.passTo) { B.holder = B.f.passTo; }
      else if (B.f.pass) { B.holder = player; toast('Kamu pegang bola! Tekan 🏀 Tembak'); }
      else if (B.f.make) {
        B.score[B.f.team] += 2; bubble(B.f.by, `Masuk! ${B.score[0]}–${B.score[1]}`, 1400);
        if (B.f.by === player) { addPts(3); toast('🏀 Masuk! +3 ⭐'); Audio.sfx('ok'); }
        const opp = B.ps.filter((p) => p.team !== B.f.team); B.holder = opp[Math.floor(Math.random() * opp.length)];
      } else { const H = B.f.to; B.loose = new THREE.Vector3(H.x + (Math.random() - 0.5) * 5, 0.3, H.z + (B.f.team === 0 ? 1 : -1) * (1 + Math.random() * 3)); if (B.f.by === player) toast('Meleset! Ambil lagi bolanya'); }
      B.f = null;
    }
  } else if (B.loose) {
    bBall.position.copy(B.loose);
    const near = all.reduce((a, b) => (a.position.distanceTo(B.loose) < b.position.distanceTo(B.loose) ? a : b));
    all.forEach((p) => { if (p !== player && p === near) moveTo(p, B.loose.x, B.loose.z, 4.5, dt); });
    if (near.position.distanceTo(B.loose) < 0.9 || player.position.distanceTo(B.loose) < 0.9) {
      B.holder = player.position.distanceTo(B.loose) < 0.9 && playingSport === 'basket' ? player : near; B.loose = null;
      if (B.holder === player) toast('Kamu pegang bola! Tekan 🏀 Tembak');
    }
  }
  // pemain lain mengatur posisi
  B.ps.forEach((p) => {
    if (p === B.holder || (B.loose && p.position.distanceTo(B.loose) < 6)) return;
    const atk = B.holder ? teamOf(B.holder) : 0, H = hoopOf(atk), side = p.team === atk ? 1 : -0.5;
    moveTo(p, BASK.cx + (B.ps.indexOf(p) % 2 ? 2.5 : -2.5), H.z + (atk === 0 ? 1 : -1) * (5 + side * 2), 3, dt);
  });
}
function joinSport(kind) {
  if (riding) return toast('🏍️ Parkir motor dulu');
  const info = kind === 'voli' ? ['🏐 Lapangan Voli', 'Kamu masuk tim hijau (sisi selatan net). Berlarilah ke arah jatuhnya bola untuk memukulnya kembali.'] : ['🏀 Lapangan Basket', 'Kamu masuk tim biru, menyerang ke ring utara. Ambil bola atau tunggu operan teman, lalu tekan 🏀 Tembak. Makin dekat ring, makin mudah masuk.'];
  modal(`<div class="tag">${info[0]}</div><div class="big">Ikut bertanding?</div><p>${info[1]}</p><p class="muted">Pertandingan 3 menit. Gerakkan sendiri arah larimu; 🏃 lari & ⤴️ lompat di kanan bawah.</p>`, [['Ayo main!', () => {
    closeModal(); if (playingBall) leaveBall(); playingSport = kind;
    if (kind === 'voli') startMatch('voli', () => { player.position.set(VOLI.cx, 0, VOLI.net + 4); player.rotation.y = Math.PI; },
      [['🏐 Pukul', () => { voli.press = performance.now(); playAnim(player, 'lambai', 0.35); }], ['🚪 Selesai', () => { stopMatchQuiet(); leaveSport(); }]],
      'Lari ke bayangan bola, lalu tekan 🏐 Pukul saat bola mendekat');
    else startMatch('basket', () => { player.position.set(BASK.cx, 0, (BASK.az + BASK.bz) / 2 + 2); player.rotation.y = Math.PI; },
      [['🏀 Tembak', () => { if (basket.holder === player) shootBasket(player, 0); else toast('Ambil bolanya dulu'); }], ['🔁 Oper', passBasket], ['✋ Rebut', stealBasket], ['🚪 Selesai', () => { stopMatchQuiet(); leaveSport(); }]],
      'Ambil bola, giring ke ring utara, lalu 🏀 Tembak. ✋ Rebut bola lawan dari dekat');
    bubble(player, 'Aku ikut, ya!', 1400);
  }, 'main'], ['Nanti saja', closeModal, 'small']]);
}
function passBasket() {
  if (basket.holder !== player) return toast('Kamu tidak memegang bola');
  const mate = basket.ps.filter((p) => p.team === 0).reduce((a, b) => (a.position.distanceTo(player.position) < b.position.distanceTo(player.position) ? a : b));
  const from = player.position.clone(); from.y = 1.6; basket.f = flight(from, mate.position.clone().setY(1.4), 1.0, 0.6); basket.f.passTo = mate; basket.holder = null; playAnim(player, 'lambai', 0.4);
}
function stealBasket() {
  const h = basket.holder; if (!h || h === player || h.team === 0) return toast('Dekati pemain lawan yang memegang bola');
  if (h.position.distanceTo(player.position) > 1.8) return toast('Terlalu jauh, dekati lagi');
  if (Math.random() < 0.55) { basket.holder = player; toast('✋ Berhasil merebut bola!'); Audio.sfx('ok'); } else { bubble(h, 'Eits!', 800); player.busy = 0.5; }
}
function leaveSport() {
  if (!playingSport) return;
  match = null;
  if (basket && basket.holder === player) basket.holder = basket.ps[0];
  const k = playingSport; playingSport = null; ctl([]);
  if (zone === 'luar') { const e = meP() ? -1 : 1; if (k === 'voli') player.position.set(e > 0 ? VOLI.bx + 4.5 : VOLI.ax - 4.5, 0, VOLI.net); else player.position.set(e > 0 ? BASK.bx + 4 : BASK.ax - 4, 0, (BASK.az + BASK.bz) / 2); player.rotation.y = 0; }
}
// ---------- pertandingan resmi: transisi, papan skor, waktu ----------
let match = null;
const SPORT_NAME = { bola: '⚽ Sepak Bola', voli: '🏐 Bola Voli', basket: '🏀 Bola Basket' };
const scoreOf = (k) => (k === 'bola' ? goals : k === 'voli' ? voli.score : basket.score);
function startMatch(kind, place, buttons, help) {
  fade(`${SPORT_NAME[kind]} · Pertandingan dimulai!`, 1000, () => {
    scoreOf(kind)[0] = scoreOf(kind)[1] = 0;
    place(); match = { kind, t: 180 }; ctl(buttons); Audio.sfx('bell');
    if (!running) { running = true; $('runbtn').classList.add('on'); }
    toast(help);
  });
}
function updateMatch(dt) {
  const el = $('score');
  document.body.classList.toggle('tanding', !!match);
  if (!match) { if (el.classList.contains('show')) el.classList.remove('show'); return; }
  if (!paused) match.t -= dt;
  const sc = scoreOf(match.kind), m = Math.max(0, Math.ceil(match.t)), tim = match.kind === 'bola' ? ['Biru', 'Merah'] : match.kind === 'voli' ? ['Hijau', 'Merah'] : ['Biru', 'Oranye'];
  el.innerHTML = `${SPORT_NAME[match.kind]} &nbsp; ${tim[0]} <b>${sc[0]} – ${sc[1]}</b> ${tim[1]} &nbsp; ⏱ ${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  el.classList.add('show');
  if (match.t <= 0) endMatch();
}
function endMatch() {
  const k = match.kind, sc = scoreOf(k).slice(); match = null;
  const win = sc[0] > sc[1], draw = sc[0] === sc[1];
  if (win) addPts(5);
  if (k === 'bola') leaveBall(); else leaveSport();
  Audio.sfx(win ? 'ok' : 'bell');
  modal(`<div class="tag">${SPORT_NAME[k]} · Waktu habis</div><div class="big">${win ? '🏆 Timmu menang!' : draw ? '🤝 Seri' : 'Timmu kalah'}</div><p>Skor akhir <b>${sc[0]} – ${sc[1]}</b>${win ? ' · +5 ⭐' : ''}</p><p class="muted">Sportif: bersalaman dengan teman satu jenis, lalu minum air yang cukup.</p>`, [['Alhamdulillah', closeModal, 'main']]);
}
function stopMatchQuiet() { match = null; }
// masuk ke area lapangan → ditawari ikut bertanding (tidak langsung main)
let sportAsked = null;
function checkSportZones() {
  if (zone !== 'luar' || paused || riding || playingBall || playingSport || match || !VOLI) return;
  const p = player.position, inside = (A, m = 0) => p.x > A.ax - m && p.x < A.bx + m && p.z > A.az - m && p.z < A.bz + m;
  const area = inside(FIELD, 0.5) ? 'bola' : inside(VOLI, 0.5) ? 'voli' : inside(BASK, 0.5) ? 'basket' : null;
  if (area === sportAsked) return;
  sportAsked = area; if (!area) return;
  if (!mainAktif()) return toast('Lapangan bisa dipakai bertanding saat istirahat / waktu santai');
  if (area === 'bola') joinBall(); else joinSport(area);
}
function updateSports(dt) {
  if (!voli) return;
  const active = mainAktif();
  if (!active && playingSport) leaveSport();
  updateVoli(dt, active); updateBasket(dt, active);
}

// =====================================================================
//  SUASANA ISTIRAHAT: murid di luar kelas mengobrol, menonton, lempar bola, kejar-kejaran, dan berjalan-jalan
// =====================================================================
const RB = { on: false, q: [], ps: [], chat: [], toss: [], run: [], t: 2 };
const OBROLAN = [['Tadi soalnya susah, ya?', 'Iya, tapi alhamdulillah selesai.'], ['Nanti main voli, yuk!', 'Ayo! Aku ikut timmu.'], ['Hafalanmu sudah sampai mana?', 'Alhamdulillah, sudah masuk Juz 29.'], ['Sudah makan?', 'Alhamdulillah sudah.'], ['Pinjam catatan Bahasa Arab, boleh?', 'Boleh, nanti aku ambilkan.'], ['Siapa yang menang tadi?', 'Tim biru, dua kosong!'], ['Nanti Zuhur bareng, ya?', 'Siap, ketemu di tempat wudhu.'], ['Bel masih lama?', 'Masih beberapa menit lagi.']];
const SORAK = ['Ayo, semangat!', 'Oper! Oper!', 'MasyaAllah, hampir masuk!', 'Bagus!', 'Kejar bolanya!'];
function rbOrang(putri, i, x, z, rot, o = {}) {
  for (const [a, b] of [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.4], [0, -1.4], [2.4, 1], [-2.4, -1]]) if (!blocked(x + a, z + b)) { x += a; z += b; break; }
  const g = makePerson({ ...studentModel(putri, i), bag: null }); g.position.set(x, 0, z); g.rotation.y = g.homeRot = rot;
  Object.assign(g, { kind: 'siswa', putri, name: (putri ? NAMES_PI : NAMES_PA)[(i * 3 + 1) % 8], fixed: true, greetDay: 0, walkT: 0 }, o);
  scene.add(g); npcs.push(g); RB.ps.push(g); return g;
}
function rbMulai() {
  RB.on = true; RB.t = 1.5;
  [false, true].forEach((pi) => {
    const s = pi ? 1 : -1, k = pi ? 40 : 0, me = pi === meP();              // s: sisi barat (putra) / timur (putri)
    // berpasangan mengobrol
    [[49, 4], [44, -23], [58, -31], [20, 14], [56, 13.5], [31, -35]].forEach(([x, z], i) => RB.q.push(() => { const a = rbOrang(pi, k + i * 2, s * x, z, 0), b = rbOrang(pi, k + i * 2 + 1, a.position.x + 1.15, a.position.z, 0); faceTo(a, b); faceTo(b, a); a.homeRot = a.rotation.y; b.homeRot = b.rotation.y; RB.chat.push({ a, b, t: 1 + i * 1.7 }); }));
    // penonton di tepi lapangan bola dan voli
    [19, 16.8, 9].forEach((x, i) => RB.q.push(() => { rbOrang(pi, k + 14 + i, s * x, -38.3, Math.PI, { nonton: true }); }));
    [-53, -54.6].forEach((z, i) => RB.q.push(() => { rbOrang(pi, k + 18 + i, s * 63.6, z, s * Math.PI / 2, { nonton: true }); }));
    // lapangan di sayap seberang tetap hidup: lempar-tangkap bola
    if (!me) { const C = COURTS[pi ? 'PI' : 'PA']; [[C.voli.cx, C.voli.net + 5, 0xfff2a0], [C.bask.cx, (C.bask.az + C.bask.bz) / 2, 0xe8762c]].forEach(([cx, cz, c], j) => RB.q.push(() => { const ps = [0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2 + 0.5; return rbOrang(pi, k + 22 + j * 4 + i, cx + Math.sin(a) * 3.2, cz + Math.cos(a) * 3.2, a + Math.PI, { scripted: true }); }); RB.toss.push({ ps, b: sportBall(c), i: 0, f: null, w: 0.6 }); })); }
    // dua murid berkejaran di halaman sayap
    RB.q.push(() => { const c = [[61, 4], [60, -24], [61, -30], [40, 0]].map(([x, z]) => [s * x, z]).find(([x, z]) => [0, 1, 2, 3, 4, 5, 6, 7].every((i) => !blocked(x + Math.sin(i * 0.785) * 4, z + Math.cos(i * 0.785) * 4))); if (c) RB.run.push({ c, a: 0, ps: [0, 1].map((i) => rbOrang(pi, k + 31 + i, c[0] + 4, c[1], 0, { scripted: true })) }); });
    // yang berjalan-jalan
    (pi ? [28, 31, 4, 8] : [20, 23, 3, 7]).forEach((node, i) => RB.q.push(() => { RB.ps.push(addWalker({ kind: 'siswa', putri: pi, name: (pi ? NAMES_PI : NAMES_PA)[(i + 4) % 8], speed: 2.4 + i * 0.3 }, { ...studentModel(pi, k + 34 + i), bag: null }, node)); }));
  });
}
function rbSelesai() {
  RB.on = false; RB.q = []; RB.ps.forEach((g) => { scene.remove(g); const i = npcs.indexOf(g); if (i >= 0) npcs.splice(i, 1); }); RB.toss.forEach((q) => scene.remove(q.b));
  RB.ps = []; RB.chat = []; RB.toss = []; RB.run = [];
}
function updateIstirahat(dt) {
  if (!['istirahat1', 'santai', 'guru'].includes(phase)) { if (RB.on) rbSelesai(); return; }
  if (zone !== 'luar') return;
  if (!RB.on) rbMulai();
  if (RB.q.length) RB.q.shift()();                                        // dibuat sedikit demi sedikit agar tidak tersendat
  const P = player.position, dekat = (g, r) => Math.hypot(g.position.x - P.x, g.position.z - P.z) < r;
  RB.ps.forEach((g) => { g.visible = dekat(g, 75); });                    // yang jauh tidak digambar
  RB.chat.forEach((c) => {
    c.t -= dt; if (c.t > 0) return; c.t = 7 + Math.random() * 6; if (!dekat(c.a, 26) || paused || c.a.talk > 0 || c.b.talk > 0) return;
    const [q, j] = pick(OBROLAN); bubble(c.a, q, 2300); playAnim(c.a, 'beritangan', 1.2); setTimeout(() => { if (RB.on) { bubble(c.b, j, 2300); playAnim(c.b, 'dada', 1); } }, 2000);
  });
  RB.t -= dt; if (RB.t <= 0) { RB.t = 2.5 + Math.random() * 3; const n = RB.ps.filter((g) => g.nonton && dekat(g, 30) && !(g.talk > 0)); if (n.length && !paused) { const g = pick(n); playAnim(g, 'lambai', 1.1); bubble(g, pick(SORAK), 1500); } }
  RB.toss.forEach((q) => {
    q.b.visible = q.ps[0].visible; const h = q.ps[q.i];
    if (q.f) { q.f.t += dt; if (flyPos(q.f, q.b.position) >= 1) { q.i = q.n; q.f = null; q.w = 0.35 + Math.random() * 0.6; } return; }
    q.b.position.set(h.position.x + Math.sin(h.rotation.y) * 0.4, 1.15, h.position.z + Math.cos(h.rotation.y) * 0.4);
    if ((q.w -= dt) <= 0) { q.n = (q.i + 1 + Math.floor(Math.random() * 3)) % 4; const to = q.ps[q.n]; faceTo(h, to); faceTo(to, h); playAnim(h, 'beritangan', 0.5); q.f = flight(q.b.position, to.position.clone().setY(1.2), 1.3, 0.8); }
  });
  RB.run.forEach((r) => {
    if (r.ps.some((g) => g.talk > 0)) { r.ps.forEach((g) => { g.talk -= dt; g.legL.rotation.x = g.legR.rotation.x = 0; }); return; }
    r.a += dt * 1.15; r.ps.forEach((g, i) => { const a = r.a - i * 0.55; g.position.set(r.c[0] + Math.sin(a) * 4, 0, r.c[1] + Math.cos(a) * 4); g.rotation.y = a + Math.PI / 2; g.walkT += dt * 14; const w = Math.sin(g.walkT) * 0.85; g.legL.rotation.x = w; g.legR.rotation.x = -w; g.armL.rotation.x = -w; g.armR.rotation.x = w; });
  });
}
// ---------- memilih main di lapangan dari menu istirahat ----------
const lanjutObj = () => (phase === 'istirahat1' ? breakObj() : phase === 'santai' ? santaiObj() : null);
let objSebelum = null;
function keLapangan(k) {
  if (objective && !/untuk bertanding/.test(objective.text)) objSebelum = objective;
  const d = k === 'bola' ? { x: 0, z: -37.6 } : doorsOut.find((q) => q.id === k && (q.x > 0) === meP());
  setObjective(`Ke <b>Lapangan ${{ bola: 'Sepak Bola', voli: 'Voli ' + side(), basket: 'Basket ' + side() }[k]}</b> untuk bertanding`, { x: d.x, z: d.z }, () => { paused = false; if (['istirahat1', 'santai'].includes(phase)) lanjutObj(); else if (objSebelum) { const o = objSebelum; setObjective(o.text, o.has ? { x: o.x, z: o.z } : null, o.run, o.zone); } else objective.has = false; sportAsked = lastTrig = k; k === 'bola' ? joinBall() : joinSport(k); });
}
function menuLapangan(sebelum = (f) => f()) {
  const go = (k) => () => { closeModal(); sebelum(() => keLapangan(k)); };
  modal(`<div class="tag">⛹️ Main di lapangan</div><div class="big">Mau main apa?</div><p class="muted">Teman-teman sudah di lapangan. Ikuti panah, atau tekan ⏭ untuk langsung ke sana.</p>`, [
    ['⚽ Sepak bola', go('bola'), 'main'], ['🏐 Bola voli', go('voli'), 'main'], ['🏀 Bola basket', go('basket'), 'main'],
    ['🚶 Keliling sekolah saja', () => { closeModal(); sebelum(lanjutObj); }, 'small']]);
}
