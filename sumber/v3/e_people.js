
// =====================================================================
//  ORANG-ORANG: pemain, guru (nama asli), teman sekelas, satpam, pemain bola
// =====================================================================
const SKINS = [0xefbd92, 0xe0a677, 0xc98d5e, 0xf4cba4];
const HAIRC = [0x1e1c1b, 0x29211c, 0x231d1a];
const faceOf = (i) => ({ eye: i % 3, brow: (i >> 1) % 2, mouth: i % 4 === 3 ? 2 : i % 2, glasses: i % 7 === 3 ? 0x333333 : null });
const TSHIRT = [0x2e4b80, 0x3a6e4a, 0x5b4a8a, 0x2b6f7a, 0x6b4a2b];
const HIJAB = [0xe9dfc9, 0xf2e6f0, 0xd7e6f2, 0xe6d3b3, 0xf5f0e6];
const teacherModel = (g, i = 0) => g === 'P'
  ? { putri: true, shirt: [0x8a3b5c, 0x3b6fa8, 0x6b4a8a, 0x2f7a6a, 0x9a5b3a][i % 5], bottom: 0x3a3a3a, hijab: HIJAB[i % 5], hijabStyle: i % 2, skin: SKINS[i % 4], face: faceOf(i + 2) }
  : { shirt: TSHIRT[i % 5], bottom: 0x2b2b2b, peci: 0x1a1a1a, tie: false, skin: SKINS[(i + 1) % 4], face: { ...faceOf(i + 1), brow: 1, glasses: i % 3 === 2 ? 0x5a4632 : null } };
const studentModel = (putri, i = 0) => putri ? { putri: true, bag: [0x8f5fb0, 0xe07a3e, 0x3b9ab0, 0xd9577a, 0x58ad4e][i % 5], skin: SKINS[i % 4], face: faceOf(i), hijabStyle: (i >> 1) % 2 } : { bag: [0x2f4f8f, 0x2f8a5c, 0xc0392b, 0x3b7dd8, 0x7a4fb0][i % 5], skin: SKINS[i % 4], face: faceOf(i), hair: i % 4, hairC: HAIRC[i % 3] };
const NAMES_PA = ['Fikri', 'Rizki', 'Hafidz', 'Umar', 'Bilal', 'Zaid', 'Hamzah', 'Usman', 'Salman', 'Faiz', 'Rafi', 'Ilham', 'Daffa', 'Naufal', 'Farhan', 'Aqil', 'Yusuf', 'Ihsan', 'Fadhil', 'Akbar'];
const NAMES_PI = ['Aisyah', 'Nabila', 'Zahra', 'Khadijah', 'Fatimah', 'Salsabila', 'Hana', 'Nadia', 'Syifa', 'Alya', 'Najwa', 'Kayla', 'Azizah', 'Mutiara', 'Hilya', 'Tsabita', 'Qonita', 'Afifah', 'Zulfa', 'Rahma'];

// ---------- avatar pemain (diatur di layar awal) ----------
const AV = {
  skin: [0xf6d5b8, 0xf0c8a0, 0xe2b48c, 0xd6a77a, 0xb98a5e, 0x8d6240],
  hairC: [0x1c1c1c, 0x3b2a1e, 0x5a3d26],
  hijabC: [0xf4f4f4, 0x1f2b38, 0x2f5d8a, 0x2f8a5c, 0xe6d3b3, 0x7a7d82, 0x8a3b5c],
  bag: [0x3b7dd8, 0x2f8a5c, 0xc0392b, 0x7a4fb0, 0xe07a3e, 0xd9577a, 0x2b2b2b],
  glasses: [null, 0x222222, 0x6b4a2b, 0x9aa1a8],
  peci: [null, 0x1a1a1a, 0xf4f4f4],
};
const defaultAvatar = (putri) => ({ skin: 1, hair: 0, hairC: 0, eye: 0, brow: 0, mouth: 0, glasses: 0, peci: 0, hijab: 0, hijabC: 0, bag: putri ? 5 : 0 });
function avatarModel(putri, a) {
  a = { ...defaultAvatar(putri), ...(a || {}) };
  const face = { eye: a.eye, brow: a.brow, mouth: a.mouth, glasses: AV.glasses[a.glasses], browC: putri ? 0x2a1d14 : AV.hairC[a.hairC] };
  return putri ? { putri: true, skin: AV.skin[a.skin], hijab: AV.hijabC[a.hijabC], hijabStyle: a.hijab, bag: AV.bag[a.bag], face }
    : { skin: AV.skin[a.skin], hair: a.hair, hairC: AV.hairC[a.hairC], peci: AV.peci[a.peci], bag: AV.bag[a.bag], face };
}
const avatarOf = (putri) => { try { return (state.avatar && state.avatar[putri ? 'P' : 'L']) || null; } catch (e) { return null; } };   // state belum ada saat awal dimuat
const makePlayer = (putri) => (GURU ? makePerson(teacherModel(GURU.jk, 0)) : makePerson(avatarModel(putri, avatarOf(putri))));
let player = makePlayer(false);
scene.add(player);
function setPlayer(putri) {
  const old = player; scene.remove(old);
  player = makePlayer(putri);
  player.position.copy(old.position); player.rotation.y = old.rotation.y;
  scene.add(player); window.__p = player;
}
// nama di atas kepala: teks HTML (selalu tajam di layar HD)
const tagLayer = document.createElement('div'); tagLayer.id = 'tags';
document.getElementById('app').after(tagLayer);
const tagged = new Set();
function nameTag(g, text, size = 0.55, y = 2.75) {
  if (g.tagEl) g.tagEl.remove();
  const el = document.createElement('div'); el.className = 'ntag'; el.textContent = text;
  el.style.fontSize = Math.max(9, Math.min(11, size * 21)).toFixed(1) + 'px';
  g.tagEl = el; g.tagY = y; g.tagGone = 0; tagLayer.appendChild(el); tagged.add(g);
}
const _tv = new THREE.Vector3();
function updateTags() {
  for (const g of tagged) {
    const el = g.tagEl; let vis = true, o = g;
    while (o) { if (!o.visible) { vis = false; break; } if (!o.parent) { vis = o === scene; break; } o = o.parent; }
    if (!vis && !g.parent) { if (++g.tagGone > 300) { el.remove(); tagged.delete(g); } el.style.display = 'none'; continue; }
    g.tagGone = 0;
    if (vis) {
      g.getWorldPosition(_tv); _tv.y += (g.sitting ? g.tagY - 0.3 : g.tagY) + 0.1;
      vis = camera.position.distanceTo(_tv) < 60 && !g.bubEl;
      if (vis) { _tv.project(camera); vis = _tv.z < 1 && Math.abs(_tv.x) < 1.05 && Math.abs(_tv.y) < 1.05; }
    }
    if (!vis) { el.style.display = 'none'; continue; }
    if (!el.parentNode) tagLayer.appendChild(el);
    el.style.display = '';
    el.style.transform = `translate(${((_tv.x * 0.5 + 0.5) * innerWidth).toFixed(1)}px,${((-_tv.y * 0.5 + 0.5) * innerHeight).toFixed(1)}px) translate(-50%,-100%)`;
  }
}

// ---------- jaringan jalan untuk tokoh yang berjalan ----------
const NODES = [[0, 50], [0, 22], [0, 11], [-22, 11], [22, 11], [-49, 11], [49, 11], [-16, -6], [16, -6], [-6, 7], [6, 7], [-16, -18], [16, -18], [0, -34],
  [-12, -20], [12, -20], [-23, 28], [23, 28],
  [-49, -34], [-49, -12], [-49, 30], [-75, -34], [-75, -12], [-75, 30], [-85, 35], [-64, 37],
  [49, -34], [49, -12], [49, 30], [75, -34], [75, -12], [75, 30], [85, 35], [64, 37],
  [-16, 8], [16, 8], [0, -20]];
const EDGES = [[0, 1], [1, 2], [2, 3], [2, 4], [3, 5], [4, 6], [2, 9], [2, 10], [3, 34], [34, 7], [4, 35], [35, 8], [7, 11], [8, 12],
  [11, 14], [14, 36], [36, 15], [15, 12], [36, 13], [3, 16], [4, 17],
  [5, 19], [19, 18], [5, 20], [18, 21], [19, 22], [20, 23], [23, 24], [23, 25],
  [6, 27], [27, 26], [6, 28], [26, 29], [27, 30], [28, 31], [31, 32], [31, 33]];
const NB = NODES.map(() => []); EDGES.forEach(([a, b]) => { NB[a].push(b); NB[b].push(a); });
const nodeSide = (i) => (NODES[i][0] < -WING ? 'PA' : NODES[i][0] > WING ? 'PI' : 'C');
function allowedNode(n, i) { if (i === 0 || i === 1) return false; if ((i === 9 || i === 10) && !n.goingIn) return false; const s = nodeSide(i); return s === 'C' || n.kind === 'guru' || s === (n.putri ? 'PI' : 'PA'); }
function route(from, to, n) {
  const prev = new Map([[from, -1]]), q = [from];
  while (q.length) { const c = q.shift(); if (c === to) break; for (const k of NB[c]) if (!prev.has(k) && allowedNode(n, k)) { prev.set(k, c); q.push(k); } }
  if (!prev.has(to)) return [];
  const r = []; for (let c = to; c !== from; c = prev.get(c)) r.unshift(c); return r;
}
const nearestNode = (x, z) => NODES.reduce((b, p, i) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(NODES[b][0] - x, NODES[b][1] - z) ? i : b), 0);

const npcs = [];
window.__npcs = npcs;
function addWalker(opts, model, node) {
  const g = makePerson(model);
  g.position.set(NODES[node][0], 0, NODES[node][1]);
  Object.assign(g, opts, { node, target: node, wait: Math.random() * 3, greetDay: 0, walker: true });
  if (opts.tag) nameTag(g, opts.tag);
  scene.add(g); npcs.push(g); return g;
}
function fixedNPC(x, z, rotY, model, opts) {
  const s = makePerson(model);
  s.position.set(x, 0, z); s.rotation.y = rotY; s.homeRot = rotY;
  Object.assign(s, { fixed: true, greetDay: 0 }, opts);
  nameTag(s, opts.tag || opts.name);
  scene.add(s); npcs.push(s); return s;
}
// satpam berjaga di depan sekolah
const SATPAM = SCHOOL.demo ? ['Pak Joko', 'Pak Darto', 'Pak Udin', 'Pak Rahmat', 'Pak Slamet'] : ['Ustadz Radiansyah', 'Ustadz Tanzili', 'Pak Man', 'Ustadz Irul', 'Pakde Mukhtar'];
// titik jaga terbuka (tidak tertutup pohon/pagar): depan pos satpam, kiri-kanan gerbang (dalam), trotoar depan gerbang, dan tepi zebra cross
[[8.4, 48.6, -Math.PI / 2], [-4.4, 52.8, 0], [4.4, 52.8, 0], [-4.6, 58.1, 0], [8.4, 59.3, 0]].forEach(([x, z, r], i) =>
  fixedNPC(x, z, r, { shirt: 0x37474f, bottom: 0x263238, peci: 0x263238, tie: false, face: { brow: 1, mouth: i % 2 } }, { kind: 'satpam', name: SATPAM[i], tag: `${SATPAM[i]} · Satpam` }));

// ---------- isi orang sesuai kelas yang dipilih (rombel sendiri) ----------
let welcomers = [], walkers = [], classmateNames = [];
const teacherInfo = (full) => TEACH[full] || { g: 'L', p: 'Ustadz' };
function classTeachers(cls) {
  const set = new Set(); DATA.sched[cls].forEach((d) => d.blocks.forEach((b) => (b.g || []).forEach((g) => set.add(g))));
  return [...set];
}
function populate() {
  [...welcomers, ...walkers].forEach((n) => { scene.remove(n); npcs.splice(npcs.indexOf(n), 1); });
  welcomers = []; walkers = [];
  const putri = meP();
  const pool = (putri ? NAMES_PI : NAMES_PA).filter((n) => n.toLowerCase() !== (state.nama || '').toLowerCase());
  classmateNames = pool.slice();
  const ts = classTeachers(state.cls);
  const L = ts.filter((t) => teacherInfo(t).g === 'L'), Pp = ts.filter((t) => teacherInfo(t).g === 'P');
  const allL = Object.keys(TEACH).filter((t) => TEACH[t].g === 'L' && !L.includes(t)), allP = Object.keys(TEACH).filter((t) => TEACH[t].g === 'P' && !Pp.includes(t));
  const pickT = (arr, k) => arr.slice(0, k);
  // penyambut di gerbang: 2 Ustadz (kiri), 2 Ustadzah (kanan)
  const wl = pickT(allL.concat(L), 2), wp = pickT(allP.concat(Pp), 2);
  wl.forEach((t, i) => welcomers.push(fixedNPC(-3.3, 45 - i * 3.4, Math.PI / 2, teacherModel('L', i), { kind: 'guru', sapaan: 'Ustadz', name: teacherInfo(t).p, tag: teacherInfo(t).p, welcome: true })));
  wp.forEach((t, i) => welcomers.push(fixedNPC(3.3, 45 - i * 3.4, -Math.PI / 2, teacherModel('P', i), { kind: 'guru', putri: true, sapaan: 'Ustadzah', name: teacherInfo(t).p, tag: teacherInfo(t).p, welcome: true })));
  // guru-guru kelas ini yang sedang lewat
  const walkT = pickT(L, 2).concat(pickT(Pp, 2));
  walkT.forEach((t, i) => {
    const info = teacherInfo(t), p = info.g === 'P';
    walkers.push(addWalker({ kind: 'guru', putri: p, sapaan: p ? 'Ustadzah' : 'Ustadz', name: info.p, full: t, tag: info.p, speed: 2.4 }, teacherModel(info.g, i + 2), [2, 3, 4, 13][i % 4]));
  });
  // teman sekelas (satu rombel) berjalan di sayapnya & area tengah
  const home = putri ? [27, 28, 31, 6, 4, 36] : [19, 20, 23, 5, 3, 36];
  for (let i = 0; i < 6; i++) walkers.push(addWalker({ kind: 'siswa', putri, name: pool[i], tag: pool[i], speed: 3 }, studentModel(putri, i), home[i]));
  buildBallers(); buildSports();
}

// ---------- aturan berpapasan ----------
const isMale = (c) => (c === player ? !meP() : !c.putri);
const isStudent = (c) => c === player || c.kind === 'siswa' || c.kind === 'bola';
const sameSex = (a, b) => isMale(a) === isMale(b);
const canTalk = (n) => !(isStudent(n) && !sameSex(n, player));

// ---------- sepak bola saat istirahat ----------
const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }));
ball.castShadow = true; ball.position.set(FIELD.cx, 0.32, FIELD.cz); ball.vel = new THREE.Vector3(); scene.add(ball);
let ballers = [], goals = [0, 0];
function buildBallers() {
  ballers.forEach((b) => scene.remove(b)); ballers = [];
  const putri = meP();
  for (let i = 0; i < 6; i++) {
    const team = i % 2;
    const m = putri ? { putri: true, shirt: team ? 0xf57c00 : 0x1e88e5, bottom: 0x3a3a3a, hijab: 0xffffff, skin: SKINS[i % 4] } : { shirt: team ? 0xf57c00 : 0x1e88e5, bottom: 0x1a1a1a, tie: false, skin: SKINS[i % 4] };
    const g = makePerson(m);
    g.team = team; g.slot = Math.floor(i / 2); g.kind = 'bola'; g.putri = putri; g.name = classmateNames[6 + i] || 'Teman'; g.cool = 0;
    g.position.set(FIELD.cx + (team ? 4 : -4), 0, FIELD.cz - 5 + g.slot * 5);
    nameTag(g, g.name, 0.5);
    scene.add(g); ballers.push(g);
  }
}
function updateFootball(dt, active) {
  if (!active && playingBall) leaveBall();
  ball.visible = active; ballers.forEach((b) => (b.visible = active));
  if (!active) return;
  const B = ball.position;
  [0, 1].forEach((team) => {
    const mine = ballers.filter((b) => b.team === team);
    const chaser = mine.reduce((a, b) => (a.position.distanceTo(B) < b.position.distanceTo(B) ? a : b));
    const dir = team ? -1 : 1, goalX = team ? FIELD.ax : FIELD.bx;
    mine.forEach((b) => {
      b.cool -= dt;
      let tx, tz;
      if (b === chaser) { tx = B.x - dir * 0.5; tz = B.z; }
      else { tx = THREE.MathUtils.clamp(B.x - dir * (3 + b.slot * 2), FIELD.ax + 1, FIELD.bx - 1); tz = FIELD.cz - 7 + b.slot * 7; }
      const dx = tx - b.position.x, dz = tz - b.position.z, L = Math.hypot(dx, dz);
      if (L > 0.2) { const sp = Math.min(L, (b === chaser ? 5 : 3.5) * dt); b.position.x += dx / L * sp; b.position.z += dz / L * sp; b.rotation.y = Math.atan2(dx, dz); b.walkT += dt * 13; }
      const sw = L > 0.2 ? Math.sin(b.walkT) * 0.8 : 0;
      b.legL.rotation.x = sw; b.legR.rotation.x = -sw; b.armL.rotation.x = -sw; b.armR.rotation.x = sw;
      if (b === chaser && b.position.distanceTo(B) < 1.0 && b.cool <= 0) {
        const gx = goalX - B.x, gz = FIELD.cz + (Math.random() - 0.5) * 6 - B.z, gl = Math.hypot(gx, gz), pw = 8 + Math.random() * 6;
        ball.vel.set(gx / gl * pw, 0, gz / gl * pw); b.cool = 0.8; ball.last = b;
      }
    });
  });
  if (playingBall && zone === 'luar' && player.position.distanceTo(B) < 0.9 && !paused) { const a = player.rotation.y; ball.vel.set(Math.sin(a) * 11, 0, Math.cos(a) * 11); ball.last = player; }   // hanya menggiring bila ikut bertanding
  B.addScaledVector(ball.vel, dt); ball.vel.multiplyScalar(Math.pow(0.4, dt));
  ball.rotation.x += ball.vel.z * dt * 2; ball.rotation.z -= ball.vel.x * dt * 2;
  if (B.x < FIELD.ax || B.x > FIELD.bx) {
    if (Math.abs(B.z - FIELD.cz) < 2.4) {
      const team = B.x > FIELD.bx ? 0 : 1; goals[team]++;
      if (ball.last === player) { bubble(player, `GOOOL! ${goals[0]} – ${goals[1]}`, 2200); addPts(5); toast('⚽ Gol! +5 ⭐'); Audio.sfx('ok'); }
      else bubble(ballers.filter((b) => b.team === team)[Math.floor(Math.random() * 3)], `GOOOL! ${goals[0]} – ${goals[1]}`, 2200);
      B.set(FIELD.cx, 0.32, FIELD.cz); ball.vel.set(0, 0, 0);
    } else { ball.vel.x *= -0.7; B.x = THREE.MathUtils.clamp(B.x, FIELD.ax, FIELD.bx); }
  }
  if (B.z < FIELD.az || B.z > FIELD.bz) { ball.vel.z *= -0.7; B.z = THREE.MathUtils.clamp(B.z, FIELD.az, FIELD.bz); }
}

const bodies = () => npcs.filter((n) => n.visible).concat(ballers.filter((b) => b.visible));
let frameBodies = [];
function bodyBlocked(c, x, z) {
  const list = c === player ? bodies() : frameBodies;
  for (const o of list) {
    if (o === c) continue;
    const dn = Math.hypot(o.position.x - x, o.position.z - z), d0 = Math.hypot(o.position.x - c.position.x, o.position.z - c.position.z);
    if (dn < 0.85 && dn < d0) return true;
  }
  return false;
}

function updateNPCs(dt) {
  frameBodies = bodies(); frameBodies.push(player);
  welcomers.forEach((w) => (w.visible = phase === 'datang' && zone === 'luar'));
  for (const n of npcs) {
    if (!n.visible) continue;
    const busy = updateAnim(n, dt);
    if (n.passT > 0) n.passT -= dt;
    if (n.seated || n.scripted) continue;
    if (n.fixed || busy || n.talk > 0) { if (n.talk > 0) n.talk -= dt; n.legL.rotation.x = n.legR.rotation.x = 0; if (!busy) n.armL.rotation.x = n.armR.rotation.x = 0; continue; }
    if (n.wait > 0) { n.wait -= dt; n.legL.rotation.x = n.legR.rotation.x = n.armL.rotation.x = n.armR.rotation.x = 0; continue; }
    const [tx, tz] = NODES[n.target];
    const dx = tx - n.position.x, dz = tz - n.position.z, L = Math.hypot(dx, dz);
    if (n.goingIn && (!n.path || !n.path.length) && (n.target === 9 || n.target === 10) && L < 2.2) { n.visible = false; n.goingIn = false; continue; }
    if (L < 0.3) {
      const prev = n.node; n.node = n.target;
      if (n.path && n.path.length) { n.target = n.path.shift(); continue; }
      if (n.goingIn) { n.visible = false; n.goingIn = false; continue; }      // masuk ke masjid
      const opts = NB[n.node].filter((k) => k !== prev && allowedNode(n, k));
      const all = NB[n.node].filter((k) => allowedNode(n, k));
      n.target = (opts.length ? opts : all)[Math.floor(Math.random() * (opts.length || all.length))];
      if (Math.random() < 0.35) n.wait = 1 + Math.random() * 3;
      continue;
    }
    let vx = dx / L, vz = dz / L, meet = null;
    const others = frameBodies;
    for (const o of others) {
      if (o === n || o.kind === 'bola') continue;
      if (n.goingIn && o !== player) continue;            // rombongan ke masjid: saling memberi jalan, tidak bergerombol
      const ox = o.position.x - n.position.x, oz = o.position.z - n.position.z, d = Math.hypot(ox, oz);
      if (d < 0.001 || d > 2.6) continue;
      if (!sameSex(n, o)) { const k = ((2.6 - d) / 2.6) * 1.8; vx -= (ox / d) * k; vz -= (oz / d) * k; }      // lawan jenis: jaga jarak, terus lewat
      else if (d < 1.4 && ox * vx + oz * vz > 0 && !(n.passT > 0) && !n.goingIn) meet = o;                // sejenis: berhenti
      else if (d < 1.1) { vx -= (ox / d) * 0.9; vz -= (oz / d) * 0.9; }
    }
    if (meet) {
      n.wait = 1.4; n.passT = 3; faceTo(n, meet);
      if (meet !== player && isStudent(n) && isStudent(meet) && Math.random() < 0.6) { bubble(n, "Assalamu'alaikum!", 1500); setTimeout(() => bubble(meet, "Wa'alaikumussalam!", 1500), 700); }
      if (meet !== player && meet.kind === 'guru' && isStudent(n) && !meet.fixed) playAnim(n, 'salim', 1.3);
      continue;
    }
    const vl = Math.hypot(vx, vz) || 1; vx /= vl; vz /= vl;
    let nx = n.position.x + vx * n.speed * dt, nz = n.position.z + vz * n.speed * dt;
    if (blocked(nx, nz)) { nx = n.position.x + (dx / L) * n.speed * dt; nz = n.position.z + (dz / L) * n.speed * dt; vx = dx / L; vz = dz / L; }
    if (!n.goingIn && bodyBlocked(n, nx, nz)) { n.legL.rotation.x = n.legR.rotation.x = 0; n.stuck = (n.stuck || 0) + dt; if (n.stuck > 2) { n.passT = 2; n.stuck = 0; } continue; }
    n.stuck = 0;
    n.position.x = nx; n.position.z = nz;
    let d = Math.atan2(vx, vz) - n.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
    n.rotation.y += d * Math.min(1, dt * 8);
    n.walkT += dt * 9;
    const sw = Math.sin(n.walkT) * 0.5;
    n.legL.rotation.x = sw; n.legR.rotation.x = -sw; n.armL.rotation.x = -sw; n.armR.rotation.x = sw;
  }
}
// semua berbondong-bondong ke masjid saat azan
const crowd = [];
function crowdToMasjid() {
  const putri = meP();
  for (const n of walkers) {
    n.visible = true; n.wait = Math.random() * 4; n.passT = 0;
    const goal = n.putri ? 10 : 9;
    n.goingIn = true; n.node = nearestNode(n.position.x, n.position.z); n.path = route(n.node, goal, n); n.target = n.path.shift() ?? goal;
  }
  // teman-teman sekelas keluar dari kelas bersama-sama
  const d = classDoors[state.cls];
  for (let i = 0; i < 8; i++) {
    const g = makePerson(studentModel(putri, i + 3));
    g.position.set(d.x + (i % 4 - 1.5) * 1.3, 0, d.z + 0.5 + Math.floor(i / 4) * 1.3);
    const start = nearestNode(g.position.x, g.position.z);
    Object.assign(g, { kind: 'siswa', putri, name: classmateNames[8 + (i % 10)] || 'Teman', speed: 2.8 + Math.random() * 0.8, node: start, wait: 0.4 + i * 0.9, greetDay: 0, walker: true, goingIn: true });
    g.path = route(start, putri ? 10 : 9, g); g.target = g.path.shift() ?? start;
    scene.add(g); npcs.push(g); crowd.push(g);
  }
  // murid kelas lain & para ustadz/ustadzah ikut berbondong-bondong
  const add = (model, x, z, o) => {
    const g = makePerson(model); g.position.set(x, 0, z);
    const start = nearestNode(x, z);
    Object.assign(g, { speed: 2.6 + Math.random() * 0.9, node: start, greetDay: 0, walker: true, goingIn: true, ...o });
    g.path = route(start, g.putri ? 10 : 9, g); g.target = g.path.shift() ?? start;
    scene.add(g); npcs.push(g); crowd.push(g);
    if (o.kind === 'guru') nameTag(g, o.name, 0.5);
  };
  Object.keys(classDoors).filter((c) => c !== state.cls).sort(() => Math.random() - 0.5).slice(0, 5).forEach((c, k) => {
    const dd = classDoors[c], pi = isPutri(c);
    for (let i = 0; i < 3; i++) add(studentModel(pi, k * 3 + i + 11), dd.x + (i - 1) * 1.2, dd.z + 0.6 + Math.random(), { kind: 'siswa', putri: pi, name: (pi ? NAMES_PI : NAMES_PA)[(k + i) % 8], wait: 1 + k * 1.4 + i * 0.6 });
  });
  ['L', 'P'].forEach((gd) => {
    const dd = doorsOut.find((d) => d.id === (gd === 'P' ? 'ruangPI' : 'ruangPA'));
    Object.keys(TEACH).filter((t) => TEACH[t].g === gd).slice(0, 4).forEach((t, i) =>
      add(teacherModel(gd, i), dd.x + (i - 1.5) * 1.3, dd.z + 1 + (i % 2), { kind: 'guru', putri: gd === 'P', sapaan: gd === 'P' ? 'Ustadzah' : 'Ustadz', name: TEACH[t].p, wait: 2 + i * 1.5 }));
  });
}
function afterMasjid() {
  crowd.forEach((g) => { scene.remove(g); npcs.splice(npcs.indexOf(g), 1); }); crowd.length = 0;
  walkers.forEach((n, i) => { n.visible = true; n.goingIn = false; n.path = null; const k = n.putri ? 10 : 9; n.node = k; n.target = NB[k][0]; n.position.set(NODES[k][0] + (Math.random() - 0.5) * 7, 0, NODES[k][1] + 0.5 + Math.random() * 3); n.wait = 1 + i * 1.2 + Math.random() * 2; n.passT = 4; });
}

// ---------- menyapa ----------
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function greetOptions(n) {
  if (GURU) return guruGreetOptions(n);
  const sama = !!n.putri === meP();
  if (n.kind === 'guru') {
    const o = [];
    if (sama) o.push([`🤝 Salim (cium tangan): "Assalamu'alaikum, ${n.name}"`, n.welcome ? 'salimPagi' : 'salim']);
    o.push([`✋ Salam, tangan di dada: "Assalamu'alaikum, ${n.name}"`, n.welcome ? 'dadaPagi' : 'dada']);
    if (!n.welcome) o.push([`🙂 "${n.sapaan}, tugas hari ini apa saja?"`, 'tanya']);
    return o;
  }
  if (n.kind === 'satpam') return [[`👋 "Assalamu'alaikum, ${n.name}!"`, 'salamPak'], [`🙂 "Selamat pagi, ${n.name}!"`, 'pagi']];
  if (n.kind === 'kantin') return [['👋 "Assalamu\'alaikum, Bu. Terima kasih makanannya!"', 'kantin']];
  return [['👋 "Assalamu\'alaikum!"', 'salamTeman'], ['🕌 "Nanti Zuhur bareng ke masjid, yuk!"', 'masjid'], ['📚 "Sudah kerjakan tugas belum?"', 'tugas']];
}
function doGreet(n, act) {
  closeModal();
  if (GURU) return guruDoGreet(n, act);
  if (!sameSex(n, player)) {      // lawan jenis: cukup berdiri berjarak, tidak mendekat
    const dx = player.position.x - n.position.x, dz = player.position.z - n.position.z, d = Math.hypot(dx, dz) || 1;
    if (d < 2.4) { const nx = n.position.x + dx / d * 2.4, nz = n.position.z + dz / d * 2.4; if (!blocked(nx, nz)) player.position.set(nx, player.position.y, nz); }
  }
  faceTo(player, n); faceTo(n, player); n.talk = 3.5;
  player.busy = 3.2;
  const nm = state.nama, fi = meP() ? 'fiiki' : 'fiik';
  const U = n.sapaan || '';
  const reply = {
    salim: [`Wa'alaikumussalam warahmatullah. Barakallahu ${fi}, ${nm}.`],
    salimPagi: [`Wa'alaikumussalam, selamat datang ${nm}!`],
    dadaPagi: [`Wa'alaikumussalam, selamat pagi ${nm}.`],
    dada: [`Wa'alaikumussalam warahmatullah, ${nm}.`],
    tanya: [['Tugasnya sudah saya siapkan di kelas. Ada yang ingin ditanyakan lagi?', [[`Tidak ada, ${U}. Terima kasih.`, 'Sama-sama. Jangan lupa murajaah hafalan juga!'], [`Tugasnya sulit tidak, ${U}?`, 'InsyaAllah bisa, asal dibaca pelan-pelan. Kalau bingung, tanya saja.'], [`Kalau salah menjawab bagaimana, ${U}?`, 'Tidak apa-apa. Baca pembahasannya, dari situ kita belajar.']]]],
    salamPak: [`Wa'alaikumussalam, ${nm}!`], pagi: [`Pagi, ${nm}! Jangan lupa senyum hari ini.`],
    kantin: [`Wa'alaikumussalam. Sama-sama, ${nm}.`], salamTeman: ["Wa'alaikumussalam!", "Wa'alaikumussalam warahmatullah!"],
    masjid: ['Ayo! Nanti kita ketemu di masjid.', ['Siap! Mau berangkat jam berapa?', [['Begitu azan, kita langsung wudhu.', 'Setuju. Aku tunggu di tempat wudhu.'], ['Lima menit sebelum azan.', 'MasyaAllah, bisa dapat saf depan.'], ['Menurutmu enaknya jam berapa?', 'Sebelum azan saja, biar tidak antre wudhu.']]]],
    tugas: ['Sudah, alhamdulillah, tadi malam.', ['Belum… nanti bantu aku, ya?', [['Boleh, kita belajar bareng.', 'Alhamdulillah, terima kasih banyak!'], ['Aku juga belum. Kita tanya guru, yuk.', 'Ide bagus. Ayo nanti sama-sama.'], ['Bagian mana yang belum paham?', 'Yang nomor terakhir. Nanti jelaskan pelan-pelan, ya.']]], ['Tinggal satu soal. Kamu sudah?', [['Alhamdulillah sudah.', 'Hebat! Aku menyusul.'], ['Belum, masih separuh.', 'Semangat, sedikit lagi!']]]],
  }[act];
  const mine = { salimPagi: `Assalamu'alaikum, ${n.name}. Selamat pagi.`, dadaPagi: `Assalamu'alaikum, ${n.name}.`, salim: `Assalamu'alaikum, ${n.name}.`, dada: `Assalamu'alaikum, ${n.name}.`,
    tanya: `${n.sapaan}, tugas hari ini apa saja?`, salamPak: `Assalamu'alaikum, ${n.name}!`, pagi: `Selamat pagi, ${n.name}!`, kantin: "Assalamu'alaikum, Bu. Terima kasih!",
    salamTeman: "Assalamu'alaikum!", masjid: 'Nanti Zuhur bareng, yuk!', tugas: 'Sudah kerjakan tugas?' }[act];
  if (act.startsWith('salim')) { playAnim(player, 'salim', 1.5); playAnim(n, 'beritangan', 1.5); }
  else if (act.startsWith('dada')) { playAnim(player, 'dada', 1.4); setTimeout(() => playAnim(n, 'dada', 1.4), 400); }
  else { playAnim(player, 'lambai', 1.2); setTimeout(() => playAnim(n, 'lambai', 1.2), 500); }
  Audio.sfx('greet');
  const ex = { salim: 'senang', salimPagi: 'senang', tugas: pick(['senang', 'sedih', '']), masjid: 'senang', salamTeman: 'senang', pagi: 'senang' }[act] || '';
  n.talk = 600;                                                     // tidak pergi sebelum percakapan selesai
  const usai = () => { n.talk = 1.5; player.busy = 0.3; if (n.fixed && n.homeRot !== undefined) n.rotation.y = n.homeRot; };
  const tanya = !['tanya', 'masjid', 'tugas'].includes(act) && pertanyaan(n);        // sesudah salam, lawan bicara bertanya; pemain menjawab atau bertanya balik
  say([{ p: player, t: mine, e: act.startsWith('salim') || act.startsWith('dada') ? '' : 'senang' }], () => { const r = pick(reply); tanya ? say([{ p: n, t: r, e: ex }], () => obrol(n, tanya, usai)) : obrol(n, r, usai); });
  if (n.greetDay !== state.day && act !== 'tanya' && act !== 'tugas') {
    n.greetDay = state.day; addPts(2);
    setTimeout(() => toast(n.kind === 'guru' ? '+2 ⭐ Adab menyapa guru' : '+2 ⭐ Adab menyapa'), 900);
  }
}
let nearNPC = null;
// sapaan pembuka (baku) dari NPC saat didekati
function greetOpen(n) {
  const nm = state.nama;
  if (GURU) return guruGreetOpen(n);
  if (n.kind === 'guru') return n.welcome ? pick([`Selamat pagi, ${nm}!`, `Ahlan wa sahlan, ${nm}.`]) : pick([`Eh, ${nm}. Silakan.`, `${nm}, kemari sebentar.`]);
  if (n.kind === 'satpam') return pick([`Halo, Dik ${nm}! Rapi sekali hari ini.`, 'Hati-hati, jangan lari-lari di dekat gerbang, ya.']);
  if (n.kind === 'kantin') return `Silakan, ${nm}.`;
  return pick([`Hai, ${nm}!`, `Eh, ${nm}!`]);
}
// ---------- percakapan tanya-jawab ----------
// butir percakapan: 'kalimat', atau ['kalimat tanya', [[jawaban pemain, butir berikutnya], …]] (boleh bersambung)
function obrol(n, it, done) {
  if (typeof it === 'string') return say([{ p: n, t: it, e: 'senang' }], done);
  say([{ p: n, t: it[0], ch: it[1].map(([a, b]) => [a, () => { playAnim(player, 'beritangan', 0.9); say([{ p: player, t: a, e: 'senang' }], () => obrol(n, b, done)); }]) }]);
}
let lastQ = '';
function pertanyaan(n) {
  const nm = state.nama, U = n.sapaan || 'Pak', ra = isRamadan(), jz = n.putri ? 'Jazakillahu' : 'Jazakallahu';
  const guruPagi = [
    ra ? [`${nm}, sahurnya tadi lancar?`, [[`Alhamdulillah lancar, ${U}.`, 'Alhamdulillah. Semoga puasanya kuat sampai Magrib.'], [`Hampir kesiangan, ${U}.`, 'Besok pasang alarm, ya. Sahur itu berkah.'], [`Lancar. ${U} sahur dengan apa?`, 'Nasi dan kurma, alhamdulillah. Terima kasih sudah bertanya.']]]
      : [`${nm}, sudah sarapan?`, [[`Alhamdulillah sudah, ${U}.`, 'Alhamdulillah. Perut kenyang, belajar pun tenang. Silakan masuk.'], [`Belum sempat, ${U}.`, 'Nanti waktu istirahat makan MBG, ya. Besok usahakan sarapan dulu.'], [`Sudah. ${U} sendiri sudah sarapan?`, 'Alhamdulillah sudah tadi di rumah. Terima kasih sudah bertanya.']]],
    ['Tadi ke sekolah naik apa?', [[`Jalan kaki, ${U}. Rumah saya dekat.`, 'Bagus, sekalian olahraga pagi.'], [`Naik motor, ${U}, pakai helm.`, 'Alhamdulillah, selalu utamakan keselamatan.'], [`Rumah ${U} jauh dari sini?`, 'Lumayan, jadi saya berangkat setelah Subuh.']]],
    ['Tadi malam tidurnya cukup?', [[`Cukup, ${U}, alhamdulillah.`, 'Bagus. Badan segar, pelajaran mudah masuk.'], [`Agak larut, ${U}, mengerjakan tugas.`, 'Lain kali dicicil sejak sore, ya, supaya tidak begadang.'], [`Supaya tidak mengantuk di kelas bagaimana, ${U}?`, 'Berwudhu, minum air putih, dan duduk tegak. InsyaAllah segar.']]],
    ['Sudah murajaah hafalan pagi ini?', [[`Sudah, ${U}, sesudah Subuh.`, 'MasyaAllah, pertahankan!'], [`Belum, ${U}.`, 'Sempatkan sebelum pelajaran, beberapa ayat saja sudah baik.'], [`Bagaimana supaya hafalan tidak cepat lupa, ${U}?`, 'Dibaca dalam sholat dan diulang setiap hari, sedikit tetapi rutin.']]],
  ];
  if (ra) guruPagi[2][1][2][1] = 'Berwudhu dan duduk tegak. InsyaAllah segar.';
  const guru = [
    [`Bagaimana pelajaran hari ini, ${nm}?`, [[`Alhamdulillah menyenangkan, ${U}.`, 'Alhamdulillah. Pertahankan semangatnya.'], [`Ada yang belum saya pahami, ${U}.`, ['Pelajaran bagian mana?', [['Hitungan dan rumusnya.', 'Kerjakan contoh soal pelan-pelan, lalu tanyakan langkah yang membingungkan.'], ['Kosakata bahasanya.', 'Hafalkan lima kata sehari dan pakai dalam kalimat.'], ['Bacaan yang panjang.', 'Garis bawahi kalimat pentingnya dulu, baru dirangkum.']]]], [`${U} mengajar kelas mana setelah ini?`, 'Kelas sebelah. Kalau ada yang ingin ditanyakan, temui saya di ruang guru.']]],
    ['Sedang membaca buku apa sekarang?', [[`Kisah para sahabat, ${U}.`, 'MasyaAllah, ambil teladannya, ya.'], [`Belum ada, ${U}.`, 'Mampir ke perpustakaan, banyak buku bagus di sana.'], [`Ada buku yang ${U} sarankan?`, 'Mulailah dari sirah Nabi. Banyak teladan yang bisa ditiru.']]],
    ['Sudah murajaah hari ini?', [[`Sudah, ${U}, alhamdulillah.`, 'MasyaAllah, semoga istiqamah.'], [`Belum, ${U}. Nanti setelah sholat.`, 'Baik, jangan sampai terlewat, ya.'], [`${U} biasanya murajaah kapan?`, 'Sesudah Subuh, saat pikiran masih segar.']]],
  ];
  const satpam = [
    ['Berangkat sendiri atau diantar?', [['Sendiri. Rumah saya dekat.', 'Hati-hati waktu menyeberang, pakai zebra cross.'], ['Diantar ayah.', 'Alhamdulillah. Salam untuk ayahnya, ya.'], ['Berjaga dari jam berapa?', 'Dari pagi sekali. Alhamdulillah, hari ini aman.']]],
    ['Barang bawaannya sudah lengkap semua?', [['Sudah lengkap.', 'Bagus, silakan masuk.'], ['Sepertinya ada yang tertinggal.', 'Tenang, lapor ke wali kelas. Jangan pulang sendiri tanpa izin.'], ['Kalau menemukan barang hilang, diserahkan ke mana?', 'Ke pos satpam, nanti kami umumkan.']]],
  ];
  const kantin = [['Makanannya cocok di lidah, Nak?', [['Enak sekali, Bu, alhamdulillah.', 'Alhamdulillah, senang mendengarnya.'], ['Boleh minta sayurnya ditambah, Bu?', 'Boleh sekali. Sayur bikin sehat.'], ['Besok menunya apa, Bu?', 'InsyaAllah ikan bakar dan sayur bayam.']]]];
  const teman = [
    ['Nanti istirahat mau main apa?', [['Sepak bola!', 'Ayo! Kita satu tim, ya.'], ['Voli atau basket.', 'Seru! Aku ikut.'], ['Kamu maunya apa?', 'Aku ikut saja, yang penting bareng.']]],
    ['Kamu paham pelajaran kemarin?', [['Paham, alhamdulillah.', 'Wah, nanti ajari aku, ya.'], ['Belum semuanya.', 'Sama. Kita tanya guru bareng, yuk.'], ['Kamu sendiri bagaimana?', 'Lumayan, tinggal latihan soal.']]],
    ['Kemarin sore ke mana saja?', [['Di rumah, membantu orang tua.', 'MasyaAllah, berbakti sekali.'], ['Belajar kelompok.', 'Lain kali ajak aku, ya!'], ['Istirahat saja. Kalau kamu?', 'Aku mengaji di musala dekat rumah.']]],
  ];
  if (!ra) teman.push(['Bawa bekal hari ini?', [['Bawa, nanti kita bagi dua.', `${jz} khairan! Kamu baik sekali.`], ['Tidak, aku makan MBG.', 'Sama, ayo ke kantin bareng.'], ['Kamu bawa apa?', 'Roti buatan ibu. Nanti kita makan bersama.']]]);
  const P = n.kind === 'guru' ? (n.welcome ? guruPagi : guru) : n.kind === 'satpam' ? satpam : n.kind === 'kantin' ? (ra ? null : kantin) : teman;
  if (!P) return null;
  const c = P.filter((q) => q[0] !== lastQ), q = pick(c.length ? c : P); lastQ = q[0]; return q;
}
const tanyaRuang = (t) => { const U = t.sapaan || (t.putri ? 'Ustadzah' : 'Ustadz'); return [`Wa'alaikumussalam. Ada perlu apa, ${state.nama}?`, [[`Mau bertanya tentang tugas, ${U}.`, 'Silakan. Baca petunjuknya dulu, kerjakan yang mudah, lalu tanyakan yang sulit.'], [`Mau mengumpulkan buku, ${U}.`, 'Taruh di meja saya, ya. Terima kasih sudah tepat waktu.'], [`Hanya ingin bersilaturahmi, ${U}.`, 'MasyaAllah, silakan. Pintu ruangan ini selalu terbuka.']]]; };
function openGreet() {
  const n = nearNPC; if (!n || paused) return;
  faceTo(n, player); faceTo(player, n); n.talk = 4;
  say([{ p: n, t: greetOpen(n), e: n.kind === 'guru' ? '' : 'senang',
    ch: greetOptions(n).map(([t, act]) => [t, () => doGreet(n, act)]).concat([['Tidak jadi', () => { if (n.fixed && n.homeRot !== undefined) n.rotation.y = n.homeRot; }]]) }]);
}

// ---------- ikut main bola ----------
let playingBall = false;
function joinBall() {
  if (riding) return toast('🏍️ Parkir motor dulu');
  modal(`<div class="tag">⚽ Lapangan</div><div class="big">Ikut bertanding?</div><p>Kamu masuk tim <b>biru</b>, menyerang ke gawang kanan (timur).</p><p class="muted">Pertandingan 3 menit. Lari menyentuh bola untuk menggiring. <b>⚽ Tendang</b> = tendang ke arah hadapmu, <b>🔁 Oper</b> = ke teman terdekat.</p>`,
    [['Ayo main!', () => {
      closeModal(); if (playingSport) leaveSport(); playingBall = true;
      startMatch('bola', () => { player.position.set(FIELD.cx - 6, 0, FIELD.cz + 3); player.rotation.y = Math.PI / 2; ball.position.set(FIELD.cx, 0.32, FIELD.cz); ball.vel.set(0, 0, 0); },
        [['⚽ Tendang', kickBall], ['🔁 Oper', passBall], ['🚪 Selesai', () => { stopMatchQuiet(); leaveBall(); }]],
        'Giring bola ke gawang kanan, arahkan badan lalu ⚽ Tendang!');
      bubble(player, 'Aku ikut, ya!', 1500);
    }, 'main'], ['Nanti saja', closeModal, 'small']]);
}
function kickBall() {
  const B = ball.position; if (player.position.distanceTo(B) > 2.4) { toast('Dekati bola dulu'); return; }
  let a = player.rotation.y;
  const ga = Math.atan2(FIELD.bx + 1 - B.x, FIELD.cz - B.z);                    // bantuan bidik kecil ke arah gawang
  let d = Math.atan2(Math.sin(ga - a), Math.cos(ga - a)); if (Math.abs(d) < 0.45) a += d * 0.6;
  const pw = player.position.y > 0.2 ? 22 : 19;                                   // tendangan sambil melompat lebih keras
  ball.vel.set(Math.sin(a) * pw, 0, Math.cos(a) * pw); ball.last = player; playAnim(player, 'lambai', 0.4); Audio.sfx('knock');
}
function passBall() {
  const B = ball.position; if (player.position.distanceTo(B) > 2.4) { toast('Dekati bola dulu'); return; }
  const mates = ballers.filter((b) => b.team === 0);
  const m = mates.reduce((x, y) => (x.position.distanceTo(B) + (x.position.x < B.x ? 6 : 0) < y.position.distanceTo(B) + (y.position.x < B.x ? 6 : 0) ? x : y));
  const dx = m.position.x - B.x, dz = m.position.z - B.z, L = Math.hypot(dx, dz) || 1, pw = Math.min(16, 6 + L * 0.9);
  ball.vel.set(dx / L * pw, 0, dz / L * pw); ball.last = player; m.cool = 0.6; bubble(m, 'Oke!', 700); playAnim(player, 'lambai', 0.35);
}
function leaveBall() {
  if (!playingBall) return;
  match = null;
  playingBall = false; ctl([]);
  if (zone === 'luar') { player.position.set(0, 0, -32.5); player.rotation.y = 0; }
}
