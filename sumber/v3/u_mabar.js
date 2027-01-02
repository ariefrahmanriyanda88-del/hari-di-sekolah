// =====================================================================
//  👥 MABAR (main bareng): cepat-cepatan menjawab soal di arena 3D.
//  Guru atau murid membuka ruang, peserta masuk dengan kode 6 angka.
//  Pembuka ruang (host) mengatur soal & menghitung skor; peserta hanya
//  mengirim jawabannya. Kunci jawaban baru dikirim setelah waktu habis.
//  Ada juga "Lawan komputer" yang berjalan tanpa internet.
// =====================================================================
const MBO = new THREE.Vector3(1500, 0, 300), mbG = new THREE.Group(); mbG.position.copy(MBO); mbG.visible = false; scene.add(mbG);
let MB = null, mbKeluarKe = null; const MB_BACA = 3000, MB_AWAL = 9, MB_AKHIR = -47, MB_MAX = 12;
const MB_WARNA = ['#d8452f', '#2f6fc9', '#b97c05', '#258350'], MB_TANDA = ['▲', '◆', '●', '■'];
const teksAman = (s) => esc(s).replace(/[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿][؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿\s؟،]*/g, (m) => `<span class="ar">${m.trim()}</span>${/\s$/.test(m) ? ' ' : ''}`);
const AVK = ['skin', 'hair', 'hairC', 'eye', 'brow', 'mouth', 'glasses', 'peci', 'hijab', 'hijabC', 'bag'], AVN = [6, 4, 3, 3, 2, 3, 4, 3, 2, 7, 7];
const avKode = (putri, a) => { const q = { ...defaultAvatar(putri), ...(a || {}) }; return AVK.map((k) => q[k] || 0).join('.'); };
const avBaca = (s) => { const v = String(s || '').split('.'); const a = {}; AVK.forEach((k, i) => { const n = parseInt(v[i], 10); a[k] = n >= 0 && n < AVN[i] ? n : 0; }); return a; };
const mbNet = () => (window.HDS && window.HDS.mabar && !SCHOOL.demo ? window.HDS.mabar : null);
const mbTunda = (ms, f) => { const M = MB; M.tm.push(setTimeout(() => { if (MB === M) f(); }, ms)); };
// ---------- arena 3D ----------
let mbJadi = false; const mbBalon = [], mbBendera = [];
function mbBangun() {
  if (mbJadi) return; mbJadi = true; const add = (g, m, x, y, z, bay = true) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = bay; q.receiveShadow = true; mbG.add(q); return q; };
  const laut = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat(0x5db7e0)); laut.rotation.x = -Math.PI / 2; laut.position.y = -9; mbG.add(laut);
  add(pRound(46, 7, 92, 0.25, 30, 12), mat(0xb98a5a), 0, -4, -22); add(pRound(45, 1.2, 91, 0.25, 30, 10), mat(0x73bd58), 0, -0.62, -22);
  const c = document.createElement('canvas'); c.width = 416; c.height = 1024; const x = c.getContext('2d'); x.fillStyle = '#d9734a'; x.fillRect(0, 0, 416, 1024); for (let i = 0; i < 1400; i++) { x.globalAlpha = 0.1; x.fillStyle = i % 2 ? '#f0946c' : '#b9562f'; x.fillRect(Math.random() * 416, Math.random() * 1024, 3, 3); } x.globalAlpha = 1; x.fillStyle = '#fff'; for (let i = 0; i <= 12; i++) x.fillRect(Math.min(411, i * 34.4), 0, 4.5, 1024);
  for (let i = 0; i < 24; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#222' : '#fff'; x.fillRect(i * 17.33, 20 + j * 17, 17.33, 17); } x.fillStyle = '#fff'; x.fillRect(0, 950, 416, 7);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const lin = new THREE.Mesh(new THREE.PlaneGeometry(26, 64), new THREE.MeshLambertMaterial({ map: t })); lin.rotation.x = -Math.PI / 2; lin.position.set(0, 0.03, -19); lin.receiveShadow = true; mbG.add(lin);
  [-13.6, 13.6].forEach((a) => add(pRound(0.9, 0.9, 64, 0.3, 12, 8), mat(0x4a9a46), a, 0.4, -19));
  // gapura akhir, layar, panggung juara
  [-13.6, 13.6].forEach((a) => { add(new THREE.CylinderGeometry(0.5, 0.65, 8, 14), mat(0xf4efe0), a, 4, -49.5); add(new THREE.ConeGeometry(0.95, 1.4, 14), mat(0x2f9a68), a, 8.7, -49.5); });
  add(pRound(27.6, 1.6, 0.9, 0.5, 20, 10), mat(0x2f9a68), 0, 7.4, -49.5); { const l = label('JUARA CERDAS', 0, 0, 0, 1.5, true); scene.remove(l); l.position.set(0, 9.6, -49.5); mbG.add(l); }
  add(pRound(13, 0.7, 6.5, 0.3, 20, 8), mat(0xefe3c6), 0, 0.3, -57); [[0, 2.5, 0xffc83d], [-3.2, 1.7, 0xc9d1d8], [3.2, 1.2, 0xd08a4e]].forEach(([a, h, w], i) => { add(pRound(2.9, h, 2.9, 0.18, 14, 8), mat(w), a, 0.6 + h / 2, -57); add(new THREE.BoxGeometry(1.7, 0.04, 1.7), mat(w), a, 0.6 + h, -57, false); const l = label(String(i + 1), 0, 0, 0, 0.8); scene.remove(l); l.position.set(a, 0.5 + h * 0.55, -55.3); mbG.add(l); });
  // pohon, umbul-umbul, balon
  const P = []; for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; P.push([s * (17 + (i * 7 % 5)), -58 + i * 3]); }
  const im = (g, m, f) => { const q = new THREE.InstancedMesh(g, m, P.length), o = new THREE.Object3D(), w = new THREE.Color(); P.forEach((p, i) => { o.rotation.y = i; f(p, o, w, i); o.updateMatrix(); q.setMatrixAt(i, o.matrix); q.setColorAt(i, w); }); q.castShadow = true; mbG.add(q); };
  im(treeGeoT, mat0, ([a, b], o, w) => { o.scale.setScalar(1); o.position.set(a, 0.8, b); w.set(0x8a6242); }); im(treeGeoL, PMAT, ([a, b], o, w, i) => { o.position.set(a, 2.7, b); o.scale.setScalar(1.05 + i % 3 * 0.1); w.set([0x4fae4a, 0x5cb850, 0x429a48][i % 3]); });
  for (let i = 0; i < 10; i++) [-15, 15].forEach((a, k) => { const z = 8 - i * 6; add(new THREE.CylinderGeometry(0.06, 0.08, 4.4, 7), mat(0xe9e2d0), a, 2.2, z); const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, 1.9); s.quadraticCurveTo(0.95, 1.6, 0.9, 0.2); s.closePath(); const b = add(new THREE.ShapeGeometry(s, 6), new THREE.MeshLambertMaterial({ color: [0xe0503e, 0xffc83d, 0x3b7dd8, 0x2f9a5c][(i + k) % 4], side: THREE.DoubleSide }), a, 2.3, z); mbBendera.push(b); });
  for (let i = 0; i < 9; i++) { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(1.5, 18, 14), mat([0xe0503e, 0xffc83d, 0x3b7dd8, 0x8f5fb0][i % 4])); b.scale.y = 1.15; g.add(b); const k = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.45, 10), b.material); k.position.y = -1.8; g.add(k); g.position.set((i % 2 ? 1 : -1) * (24 + i * 2), 9 + i % 3 * 3, 2 - i * 9); mbG.add(g); mbBalon.push(g); }
  for (let i = 0; i < 9; i++) { const g = new THREE.Group(); [[0, 0, 3], [3, -0.4, 2.2], [-3, -0.3, 2.4], [1, 1, 2.1]].forEach(([a, b, r]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x889099 })); s.position.set(a, b, 0); s.scale.y = 0.6; g.add(s); }); g.position.set(-90 + i * 22, 24 + (i * 5 % 9), -95 - (i % 3) * 14); mbG.add(g); }
}
function mabarBayang() { const z = MB ? MB.camZ || 0 : 0; return { x: MBO.x, z: MBO.z + z, jauh: 1 }; }
// peserta yang tampil di lintasan: pemain sendiri + peringkat teratas; putra di kiri, putri di kanan
function mbTokoh(papan) {
  const M = MB, aku = papan.find((p) => p.u === M.uid), tampil = papan.slice(0, MB_MAX); if (aku && !tampil.includes(aku)) tampil[MB_MAX - 1] = aku;
  const ids = new Set(tampil.map((p) => p.u)); for (const [u, g] of M.orang) if (!ids.has(u)) { mbBuang(g); M.orang.delete(u); }
  tampil.forEach((p) => { let g = M.orang.get(p.u); if (!g) { g = GURU && p.u === 'aku' ? makePlayer(!!p.p) : makePerson(avatarModel(!!p.p, avBaca(p.a))); g.z = MB_AWAL + 1; g.tuju = MB_AWAL; nameTag(g, p.n, 0.52); g.tagEl.classList.toggle('aku', p.u === M.uid); mbG.add(g); M.orang.set(p.u, g); g.putri = !!p.p; } g.data = p; });
  const pa = tampil.filter((p) => !p.p).map((p) => p.u).sort(), pi = tampil.filter((p) => p.p).map((p) => p.u).sort(), dua = pa.length && pi.length, n = pa.length + pi.length, lb = Math.min(2.16, 24.5 / (n + (dua ? 1 : 0)));
  const L = (n + (dua ? 1 : 0) - 1) / 2; pa.forEach((u, i) => { M.orang.get(u).lx = (i - L) * lb; }); pi.forEach((u, i) => { M.orang.get(u).lx = (pa.length + (dua ? 1 : 0) + i - L) * lb; });
}
function mbBuang(g) { if (g.tagEl) { g.tagEl.remove(); tagged.delete(g); } mbG.remove(g); }
// ---------- layar ----------
const mbEl = () => $('mb');
function mbLayar(kelas, html, aksi = {}) { const e = mbEl(); e.className = 'show ' + kelas; e.innerHTML = html; e.querySelectorAll('[data-x]').forEach((b) => (b.onclick = () => { const f = aksi[b.dataset.x]; if (f) f(b); })); }
const tb = (x, t, k = '') => `<button type="button" class="mbb ${k}" data-x="${x}">${t}</button>`;
function mabarMasuk(opsi) {                                                    // opsi: {uid?, nama, putri, kelas, keluar, kode}
  mbBangun(); mbKeluarKe = opsi.keluar; MB = { o: opsi, uid: 'aku', orang: new Map(), tm: [], fase: 'menu', papan: [], camZ: 4, zmt: 0 };
  fade('Menuju arena Mabar…', 600, () => {
    const B = { bg: scene.background.getHex(), fg: scene.fog.color.getHex() }; MB.awal = B; zone = 'mabar'; paused = true; hud(); player.visible = false; mbG.visible = true; document.body.classList.add('mabar'); scene.background.set(0xa9def5); scene.fog.color.set(0xa9def5); Audio.setTrack('arena');
    mbTokoh([{ u: 'aku', n: opsi.nama, p: opsi.putri ? 1 : 0, a: avKode(opsi.putri, avatarOf(opsi.putri)), s: 0 }]); mbMenu(); if (/^\d{6}$/.test(opsi.kode || '')) mbGabungLayar(opsi.kode); else if (/^ruang-/.test(opsi.kode || '') && mbNet() && !GURU && [idRuang(opsi.kelas), opsi.putri ? 'ruang-putri' : 'ruang-putra'].includes(opsi.kode)) { mbMasukTetap(opsi.kode, false); }
  });
}
function mabarKeluar() {
  const M = MB; if (!M) return; mbPutus(); M.tm.forEach(clearTimeout); clearInterval(M.iv); M.orang.forEach(mbBuang); MB = null; mbEl().className = ''; mbEl().innerHTML = '';
  fade('Selesai bermain…', 500, () => { mbG.visible = false; document.body.classList.remove('mabar'); scene.background.set(M.awal.bg); scene.fog.color.set(M.awal.fg); player.visible = true; Audio.setTrack('sekolah'); if (mbKeluarKe) mbKeluarKe(); });
}
function mbPutus() { const M = MB, N = mbNet(); if (!M) return; if (M.lepas) { M.lepas(); M.lepas = null; } if (M.lepasP) { M.lepasP(); M.lepasP = null; } clearInterval(M.lt); clearInterval(M.wd); if (M.net && N && M.kode) { if (M.tetap) { if (M.host) N.lepasTetap(M.kode).catch(() => {}); else if (!M.tonton) N.keluar(M.kode).catch(() => {}); } else if (M.host) N.tutup(M.kode, [...M.pem.keys()]).catch(() => {}); else N.keluar(M.kode).catch(() => {}); } M.net = false; M.kode = ''; M.tetap = M.tonton = false; }
function mbUlangMenu() { const M = MB; mbPutus(); M.tm.forEach(clearTimeout); M.tm = []; clearInterval(M.iv); Object.assign(M, { fase: 'menu', host: false, main: false, uid: 'aku', R: null, pem: null, podium: false }); M.orang.forEach(mbBuang); M.orang.clear(); mbTokoh([{ u: 'aku', n: M.o.nama, p: M.o.putri ? 1 : 0, a: avKode(M.o.putri, avatarOf(M.o.putri)), s: 0 }]); mbMenu(); }
const idRuang = (kls) => 'ruang-' + String(kls).trim().replace(/\s+/g, '-');
const namaRuang = (id) => (id === 'ruang-putra' ? 'Ruang Putra · semua kelas' : id === 'ruang-putri' ? 'Ruang Putri · semua kelas' : 'Ruang Kelas ' + id.slice(6).replace(/-/g, ' '));
const linkMabar = (id) => location.href.split(/[?#]/)[0] + '?s=iqra&mabar=' + id;
const tombolRuang = (id) => `<button type="button" class="mbb ruang" data-x="ruang" data-id="${id}"><b>${esc(namaRuang(id))}</b><small data-isi="${id}">memeriksa…</small></button>`;
async function mbIsiRuang(ids) {
  const M = MB, ps = (t) => ids.forEach((i) => { const e = document.querySelector(`[data-isi="${i}"]`); if (e) e.textContent = t; });
  try { const L = await mbNet().lihat(ids); if (MB !== M) return; L.forEach((d, i) => { const e = document.querySelector(`[data-isi="${ids[i]}"]`); if (!e) return; const n = d && d.host && Date.now() - (d.detak || 0) < 70000 ? (d.papan || []).filter((p) => !p.k).length : 0; e.textContent = n ? `🟢 ${n} orang sedang di dalam` : 'Terbuka, belum ada orang'; if (n && d.mapel) e.textContent += ` · ${SUBJ[d.mapel] || d.mapel}`; }); } catch (e) { ps('Belum tersambung'); }
}
function mbMenu() {
  const N = mbNet();
  if (N && GURU) { mbLayar('menu', `<div class="mbk"><div class="tag">👥 Mabar</div><h2>Mabar murid</h2>${tb('hutan', '🌴 Pandu Hutan Terbuka', 'main')}${tb('lihat', '🏃 Pandu Balap Lari', 'main')}${tb('buat', '🏫 Buka ruang khusus (pakai kode)')}${tb('link', '🔗 Salin link untuk murid')}${tb('komp', '🤖 Coba lawan komputer')}${tb('keluar', 'Keluar', 'kecil')}</div>`, { hutan: () => { mbKeluarKe = () => { goOutside(0, 50, Math.PI); paused = false; hud(); guruHutanPilih(); }; mabarKeluar(); }, lihat: mbDaftarRuang, buat: () => mbAtur(true), link: () => mbSalin(linkMabar('masuk')), komp: () => mbAtur(false), keluar: mabarKeluar }); return; }
  if (N) { const o = MB.o; if (!kelasSama(o.putri).includes(o.pk)) o.pk = o.kelas; const ids = [idRuang(o.pk), o.putri ? 'ruang-putri' : 'ruang-putra']; mbLayar('menu', `<div class="mbk"><div class="tag">👥 Mabar</div><h2>Pilih kelas dan pelajaran</h2><div class="pilih"><label>Kelas<select id="mbkls">${opsiKelas(o.putri, o.pk)}</select></label><label>Pelajaran<select id="mbmpl"><option value="">🎲 Bergantian</option>${opsiMapel(o.pm)}</select></label></div>${ids.map(tombolRuang).join('')}<div class="mbr">${tb('kode', '🔑 Pakai kode', 'kecil')}${tb('komp', '🤖 Lawan komputer', 'kecil')}${tb('keluar', 'Keluar', 'kecil')}</div></div>`, { ruang: (b) => mbMasukTetap(b.dataset.id, false, b), kode: mbMenuKode, komp: () => mbAtur(false), keluar: mabarKeluar }); mbIsiRuang(ids); $('mbkls').onchange = () => { o.pk = $('mbkls').value; mbMenu(); }; $('mbmpl').onchange = () => { o.pm = $('mbmpl').value; }; if (soalKelas !== o.pk && !window.HDS.aktif) muatKelas(o.pk).then(() => { const e = $('mbmpl'); if (e && MB && MB.o === o && o.pk === $('mbkls').value) e.innerHTML = `<option value="">🎲 Bergantian</option>${opsiMapel(o.pm)}`; }); return; }
  mbMenuKode();
}
function mbDaftarRuang() {
  const ids = ['ruang-putra', 'ruang-putri', ...DATA.classes.map(idRuang)];
  mbLayar('menu', `<div class="mbk"><div class="tag">🎮 Ruang Mabar</div><p>Kirim link-nya, tunggu murid berkumpul, lalu tekan Mulai.</p><div class="daftar">${ids.map(tombolRuang).join('')}</div><div class="mbr">${tb('ulang', '🔄 Perbarui', 'kecil')}${tb('balik', 'Kembali', 'kecil')}</div></div>`, { ruang: (b) => mbPeran(b.dataset.id), ulang: mbDaftarRuang, balik: mbMenu }); mbIsiRuang(ids);
}
function mbPeran(id) {
  mbLayar('menu', `<div class="mbk"><div class="tag">${esc(namaRuang(id))}</div><h2>Masuk sebagai apa?</h2><button type="button" class="mbb main" data-x="pandu"><b>🎮 Pemandu</b><small style="display:block">Memilih pelajaran dan menekan Mulai</small></button><button type="button" class="mbb" data-x="tonton"><b>👀 Penonton</b><small style="display:block">Hanya melihat, murid tidak terganggu</small></button>${tb('link', '🔗 Salin link ruang ini')}${tb('balik', 'Kembali', 'kecil')}</div>`, { link: () => mbSalin(linkMabar(id)), balik: mbDaftarRuang, tonton: (b) => mbMasukTetap(id, true, b),
    pandu: async (b) => { const c = DATA.classes.find((k) => idRuang(k) === id); if (c && window.HDS.masukGuru && MB.soalKelas !== c) { b.disabled = true; try { const r = await window.HDS.masukGuru(c); Object.assign(QBANK, r.bank); ONLINE_GURU = r.guru || {}; if (MB) MB.soalKelas = c; } catch (e) { /* memakai soal yang sudah ada */ } b.disabled = false; } if (MB) mbMasukTetap(id, false, b, true); } });
}
async function mbSalin(t) { try { await navigator.clipboard.writeText(t); toast('Link disalin ✓'); } catch (e) { toast(t); } }
// ---------- ruang tetap: selalu terbuka, ronde berjalan sendiri ----------
const mbSaya = () => { const o = MB.o; return { nama: o.nama.slice(0, 20), putri: !!o.putri, av: avKode(o.putri, avatarOf(o.putri)) }; };
async function mbMasukTetap(id, tonton, b, paksa) {
  const M = MB, N = mbNet(); if (b) { b.disabled = true; b.querySelector('small').textContent = '⏳ Masuk…'; } if (M.sibuk) return; M.sibuk = true;
  try {
    const r = tonton ? { host: false, uid: 'tonton' } : await N.masukTetap(id, { guru: !!GURU, hostNama: M.o.nama.slice(0, 20), jk: /putri|-PI-/.test(id) ? 'P' : 'L', kelas: M.o.kelas, mapel: '', qi: -1, n: 10, dur: 20, soal: null, kunci: -1, hitung: 0 }, mbSaya(), paksa); if (MB !== M) return;
    if (M.lepas) { M.lepas(); M.lepas = null; } if (M.lepasP) { M.lepasP(); M.lepasP = null; } clearInterval(M.lt); clearInterval(M.wd); clearTimeout(M.tt); M.tm.forEach(clearTimeout); M.tm = [];
    Object.assign(M, { uid: r.uid, kode: id, net: true, tetap: true, tonton: !!tonton, host: r.host, main: !tonton && !GURU, hostLama: undefined, daftarUlang: false, masuk: false, buka: false, dg: performance.now(), podium: false }); M.orang.forEach(mbBuang); M.orang.clear();
    if (r.host) { M.pem = new Map(); M.fase = 'ganti'; if (!GURU) mbTambah(M.uid, mbSaya()); M.R = { mapel: '', fase: 'ganti', jk: /putri|-PI-/.test(id) ? 'P' : 'L', qi: -1, n: 10, dur: 20, papan: [], guru: !!GURU, tetap: true, hitung: 0 }; M.lepasP = N.dengarPemain(id, (L) => { if (MB === M && M.host) mbPemain(L); }, () => {}); mbRonde(); M.lt = setInterval(() => { if (MB === M && M.host) mbDetak(); }, 1000); }
    else { M.fase = 'ganti'; if (!M.tonton) { M.wd = setInterval(() => { if (MB === M && !M.host && !M.masuk && ['lobi', 'soal', 'hasil'].includes(M.fase)) mbNet().daftar(M.kode, mbSaya()).catch(() => {}); if (MB === M && !M.host && performance.now() - M.dg > 48000) { M.dg = performance.now(); mbMasukTetap(id, false, null, true); } }, 4000); } mbTunggu(); }
    M.lepas = N.dengar(id, (d) => { if (MB === M && M.kode === id) mbDok(d); }, () => toast('⚠️ Sambungan terganggu'));
  } catch (e) { if (MB === M) { toast('⚠️ ' + (e.message || e)); if (b && b.isConnected) { b.disabled = false; b.querySelector('small').textContent = 'Gagal masuk, ketuk lagi'; } else if (M.fase !== 'menu') mbUlangMenu(); } } finally { M.sibuk = false; }
}
function mbTunggu() { const M = MB; mbLayar('lobi', `<div class="mbt"><b>${esc(namaRuang(M.kode))}</b></div><div class="mbbw"><p>${M.tonton ? 'Belum ada murid di ruang ini. Layar ini berubah sendiri saat ada yang masuk.' : 'Menyiapkan ruang…'}</p>${tb('keluar', 'Keluar', 'kecil')}</div>`, { keluar: mbUlangMenu }); }
function mbDok(d) {
  const M = MB; M.dg = performance.now();
  if (M.host) { if (d && d.host && d.host !== M.uid) { M.host = false; mbMasukTetap(M.kode, false); } return; }
  if (M.tonton) { if (!d || !d.host || d.fase === 'ganti') { M.fase = 'ganti'; M.orang.forEach(mbBuang); M.orang.clear(); return mbTunggu(); } return mbTerima(d); }
  if (!d || !d.host) { const i = Math.max(0, M.papan.findIndex((p) => p.u === M.uid)); M.hostLama = ''; M.fase = 'ganti'; mbTunggu(); return mbTunda(250 + Math.min(i, 8) * 450 + Math.random() * 300, () => { if (!M.host && M.hostLama === '') mbMasukTetap(M.kode, false); }); }
  if (d.host !== M.hostLama) { M.daftarUlang = M.hostLama !== undefined || d.fase === 'ganti'; M.hostLama = d.host; M.masuk = false; }
  if (d.fase === 'ganti') return; if (M.daftarUlang) { M.daftarUlang = false; mbNet().daftar(M.kode, mbSaya()).catch(() => {}); } mbTerima(d);
}
function mbRonde() {                                                            // ronde baru: pelajaran berganti, skor mulai dari nol
  const M = MB, semua = Object.keys(QBANK).filter((k) => QBANK[k].length >= 5), guruP = semua.filter((k) => ONLINE_GURU[k]), K = guruP.length ? guruP : semua; let m = pick(K); if (K.length > 1) while (m === M.R.mapel) m = pick(K); if (M.o.pm && QBANK[M.o.pm]) m = M.o.pm;
  [...M.pem.values()].forEach((p) => { if (p.komp !== undefined) M.pem.delete(p.u); else Object.assign(p, { s: 0, c: 0, b: 0, d: 0, qi: -1, j: -1 }); }); M.hit = false; M.lobiT = performance.now();
  M.J = M.J || { n: 10, dur: 20 }; mbSiar({ fase: 'lobi', hostNama: M.o.nama.slice(0, 20), qi: -1, mapel: m, n: Math.min(M.J.n, QBANK[m].length), dur: M.J.dur, soal: null, kunci: -1, hitung: 0, papan: mbPapan() });
}
function mbDetak() {
  const M = MB; if (performance.now() - (M.siarT || 0) > 20000) mbNet().ubah(M.kode, {}).then(() => { M.siarT = performance.now(); }, () => {}); if (GURU || M.fase !== 'lobi' || M.hit) return; const n = [...M.pem.values()].filter((p) => p.komp === undefined).length, lama = performance.now() - M.lobiT; if (n >= 2 && lama > 90000) mbMulaiRonde(10);                          // pemandu tidak menekan Mulai: berjalan sendiri
}
function mbMulaiRonde(s) {
  const M = MB, n = [...M.pem.values()].filter((p) => p.komp === undefined).length; if (M.hit || M.fase !== 'lobi') return; if (GURU && !n) return toast('Belum ada murid yang masuk'); if (!GURU && n < 2) mbKomputer(4, ' 🤖'); M.hit = true; Audio.sfx('bell'); mbSiar({ papan: mbPapan(), hitung: s });
  mbTunda(s * 1000, () => { if (!M.host || M.fase !== 'lobi') return; M.soal = mbSiapSoal(M.R.mapel, M.R.n); mbSoal(0); });
}
function mbKomputer(n, akhir = '') { const M = MB; shuffle(M.o.putri ? NAMES_PI : NAMES_PA).filter((x) => x !== M.o.nama).slice(0, n).forEach((x, i) => { mbTambah('k' + i, { nama: x + akhir, putri: M.o.putri, av: avKode(M.o.putri, { skin: i % 6, hair: i % 4, hairC: i % 3, eye: i % 3, mouth: i % 3, hijab: i % 2, hijabC: [0, 2, 3, 4, 5][i % 5], bag: i % 7 }) }); const p = M.pem.get('k' + i); p.komp = 0.45 + Math.random() * 0.4; p.cepat = 0.25 + Math.random() * 0.45; }); }
const mbSiapSoal = (m, n) => shuffle(QBANK[m]).slice(0, n).map((q) => { if (q.t === 'ox') return { q: plainText(q.q), o: ['Benar', 'Salah'], k: q.a ? 0 : 1, ox: 1 }; const o = shuffle(q.o.slice(0, 4).map((t, i) => ({ t: plainText(t), ok: i === 0 }))); return { q: plainText(q.q), o: o.map((x) => x.t), k: o.findIndex((x) => x.ok) }; });
function mbLobiTetap() {
  const M = MB, R = M.R, pandu = M.host; if (R.hitung && !M.hitT) M.hitT = performance.now() + R.hitung * 1000; if (!R.hitung) M.hitT = 0; const n = R.papan.filter((p) => !p.k).length, kunci = [pandu, R.hitung, R.hostNama, M.hitT > 0, pandu ? '' : R.mapel + R.n].join('|');
  const orang = R.papan.map((p) => `<button type="button" data-u="${esc(p.u)}" class="${p.u === M.uid ? 'aku' : ''}">${esc(p.n)}</button>`).join('') || '<i>Menunggu murid masuk…</i>', ada = $('mborang');
  if (ada && M.kunciL === kunci) { ada.innerHTML = orang; const e = $('mbn'); if (e) e.textContent = n; return; } M.kunciL = kunci; const K = Object.keys(QBANK).filter((k) => QBANK[k].length >= 3);
  const atur = pandu && !R.hitung ? `<div class="mbr atur"><select id="mbpel" aria-label="Pelajaran">${K.map((k) => `<option value="${k}" ${k === R.mapel ? 'selected' : ''}>${esc(SUBJ[k] || k)}</option>`).join('')}</select><select id="mbjs" aria-label="Jumlah soal">${[5, 10, 15, 20].map((v) => `<option value="${v}" ${v === M.J.n ? 'selected' : ''}>${v} soal</option>`).join('')}</select><select id="mbwk" aria-label="Waktu tiap soal">${[10, 20, 30, 45].map((v) => `<option value="${v}" ${v === M.J.dur ? 'selected' : ''}>${v} dtk</option>`).join('')}</select></div>${tb('mulai', '▶️ Mulai', 'main')}` : '';
  mbLayar('lobi', `<div class="mbt"><small>${M.tonton ? '👀 Menonton · ' : ''}${esc(namaRuang(M.kode))}</small><div class="mbh ok" id="mbhit">${R.hitung ? 'Bersiap…' : pandu ? 'Kamu pemandunya!'.replace('Kamu', GURU ? 'Anda' : 'Kamu') : 'Tunggu pemandu menekan Mulai'}</div><small>${R.hitung || !pandu ? `${pandu ? '' : `Pemandu: <b>${esc(R.hostNama || '-')}</b> · `}${esc(SUBJ[R.mapel] || R.mapel)} · ${R.n} soal` : 'Tunggu semua berkumpul, lalu tekan Mulai'}</small></div><div class="mbbw"><small><b id="mbn">${n}</b> murid di dalam ruang</small><div class="orang" id="mborang">${orang}</div>${atur}<div class="mbr">${tb('salin', GURU ? '🔗 Salin link' : '🔗 Ajak teman', 'kecil')}${tb('keluar', 'Keluar', 'kecil')}</div></div>`, { keluar: mbUlangMenu, salin: () => mbSalin(linkMabar(M.kode)),
    mulai: () => { M.J = { n: +$('mbjs').value, dur: +$('mbwk').value }; const m = $('mbpel').value; M.R = { ...M.R, mapel: m, n: Math.min(M.J.n, QBANK[m].length), dur: M.J.dur }; if (M.hit) return; if (GURU && !M.pem.size) return toast('Belum ada murid yang masuk'); if (M.o.pm) M.o.pm = m; mbSiar({ mapel: m, n: M.R.n, dur: M.R.dur }); mbMulaiRonde(5); } });
  $('mborang').onclick = (ev) => { const b = ev.target.closest('button'); if (!b || !GURU || /^k\d+$/.test(b.dataset.u)) return; if (b.classList.contains('hapus')) mbNet().keluarkan(M.kode, b.dataset.u).then(() => toast('Dikeluarkan'), () => toast('Tidak bisa dikeluarkan sekarang')); else { b.classList.add('hapus'); b.textContent = '✕ Keluarkan?'; } };
  clearInterval(M.iv); M.iv = setInterval(() => { const e = $('mbhit'); if (MB !== M || M.fase !== 'lobi' || !e) return clearInterval(M.iv); if (M.hitT) e.textContent = `Mulai dalam ${Math.max(0, Math.ceil((M.hitT - performance.now()) / 1000))}`; }, 200);
}
function mbMenuKode() {
  const N = mbNet();
  mbLayar('menu', `<div class="mbk"><div class="tag">👥 Mabar</div><h2>Cepat-cepatan menjawab!</h2><p>Benar dan cepat = skor lebih besar. Siapa yang sampai di panggung juara?</p>${N ? (GURU ? tb('buat', '🏫 Buka ruang untuk kelas', 'main') : tb('gabung', '🔑 Gabung dengan kode', 'main') + tb('buat', '🧑‍🤝‍🧑 Buat ruang bersama teman')) : '<p class="muted">Bermain bersama teman memerlukan kode kelas dan internet.</p>'}${tb('komp', '🤖 Lawan komputer')}${tb('keluar', N ? 'Kembali' : 'Keluar', 'kecil')}</div>`,
    { gabung: () => mbGabungLayar(''), buat: () => { if (!GURU && !(window.HDS && window.HDS.aktif)) return toast('Isi kode kelas dulu di layar awal supaya bisa membuat ruang'); mbAtur(true); }, komp: () => mbAtur(false), keluar: N ? mbMenu : mabarKeluar });
}
function mbGabungLayar(kode) {
  mbLayar('menu', `<div class="mbk"><div class="tag">🔑 Gabung</div><h2>Masukkan kode ruang</h2><input id="mbkode" inputmode="numeric" maxlength="6" placeholder="6 angka" autocomplete="off" value="${esc(String(kode || '').replace(/\D/g, '').slice(0, 6))}"><div class="mberr" id="mberr"></div>${tb('ok', 'Masuk', 'main')}${tb('balik', 'Kembali', 'kecil')}</div>`, {
    balik: mbMenu, ok: async (b) => {
      const k = $('mbkode').value.replace(/\D/g, ''), E = (t) => { const e = $('mberr'); if (e) e.textContent = t; b.disabled = false; b.textContent = 'Masuk'; }; if (k.length !== 6) return E('Kode terdiri dari 6 angka.'); b.disabled = true; b.textContent = '⏳ Menghubungkan…'; const M = MB;
      try {
        const r = await mbNet().gabung(k, { nama: M.o.nama.slice(0, 20), putri: !!M.o.putri, av: avKode(M.o.putri, avatarOf(M.o.putri)) }); if (MB !== M) return;
        if (r.jk && r.jk !== (M.o.putri ? 'P' : 'L') && r.jk !== 'S') { await mbNet().keluar(k); return E(`Ruang ini khusus ${r.jk === 'P' ? 'putri' : 'putra'}.`); }
        Object.assign(M, { uid: r.uid, kode: k, net: true, host: false, main: true, skor: 0, tercatat: false, benar: 0 }); REVIEW = [];
        M.lepas = mbNet().dengar(k, (d) => { if (MB === M) (d ? mbTerima(d) : mbBubar()); }, () => { if (MB === M) toast('⚠️ Sambungan terganggu'); });
      } catch (e) { E(e.message || String(e)); }
    } }); const i = $('mbkode'); if (i && !matchMedia('(pointer:coarse)').matches) i.focus();
}
function mbBubar() { const M = MB; if (!M || M.fase === 'selesai') return; if (M.lepas) { M.lepas(); M.lepas = null; } M.net = false; toast('Ruang sudah ditutup'); mbUlangMenu(); }
function mbAtur(online) {
  const M = MB, kode = Object.keys(QBANK).filter((k) => QBANK[k].length >= 3); if (!kode.length) return toast('Belum ada soal'); const S = M.set = M.set || { mapel: kode[0], n: 10, dur: 20 }; if (!QBANK[S.mapel]) S.mapel = kode[0]; if (GURU && ONLINE_GURU) { const p = kode.find((k) => ONLINE_GURU[k]); if (p && !M.pilihM) S.mapel = p; }
  const pil = (k, v, t) => `<button type="button" class="mbc${S[k] === v ? ' on' : ''}" data-x="set" data-k="${k}" data-v="${v}">${t}</button>`;
  mbLayar('menu', `<div class="mbk"><div class="tag">${online ? '⚙️ Ruang baru' : '🤖 Lawan komputer'}</div><label>Pelajaran<select id="mbm">${kode.map((k) => `<option value="${k}" ${k === S.mapel ? 'selected' : ''}>${esc(SUBJ[k] || k)} (${QBANK[k].length} soal)</option>`).join('')}</select></label><label>Jumlah soal</label><div class="mbr">${[5, 10, 15, 20].map((v) => pil('n', v, v)).join('')}</div><label>Waktu tiap soal</label><div class="mbr">${[10, 20, 30, 45].map((v) => pil('dur', v, v + ' dtk')).join('')}</div>${tb('ok', online ? 'Buka ruang' : 'Mulai', 'main')}${tb('balik', 'Kembali', 'kecil')}</div>`, {
    set: (b) => { S[b.dataset.k] = +b.dataset.v; S.mapel = $('mbm').value; M.pilihM = true; mbAtur(online); }, balik: mbMenu,
    ok: async (b) => {
      S.mapel = $('mbm').value; Object.assign(M, { host: true, main: !GURU, soal: mbSiapSoal(S.mapel, S.n), pem: new Map(), qi: -1, benar: 0, tercatat: false }); REVIEW = [];
      const R = { hostNama: M.o.nama, guru: !!GURU, jk: GURU ? 'S' : M.o.putri ? 'P' : 'L', kelas: M.o.kelas, mapel: S.mapel, fase: 'lobi', qi: -1, n: M.soal.length, dur: S.dur, soal: null, kunci: -1, papan: [] };
      if (online) { b.disabled = true; b.textContent = '⏳ Membuka ruang…'; try { const r = await mbNet().buat(R); if (MB !== M) { mbNet().tutup(r.kode, []); return; } M.kode = r.kode; M.uid = r.uid; M.net = true; } catch (e) { b.disabled = false; b.textContent = 'Buka ruang'; M.host = false; return toast('⚠️ ' + (e.message || e)); } }
      M.R = R; M.orang.forEach(mbBuang); M.orang.clear(); if (M.main) mbTambah(M.uid, { nama: M.o.nama, putri: M.o.putri, av: avKode(M.o.putri, avatarOf(M.o.putri)) });
      if (M.net) { M.lepasP = mbNet().dengarPemain(M.kode, (L) => { if (MB === M) mbPemain(L); }, () => toast('⚠️ Sambungan terganggu')); mbSiar({ papan: mbPapan() }); }
      else { mbKomputer(7); mbSiar({ papan: mbPapan() }); mbTunda(900, () => mbSoal(0)); }
    } });
}
// ---------- sisi host ----------
function mbTambah(u, d) { MB.pem.set(u, { u, n: String(d.nama || 'Siswa').slice(0, 20), p: d.putri ? 1 : 0, a: d.av, s: 0, c: 0, b: 0, d: 0, qi: -1, j: -1, ms: 0 }); }
function mbPapan() { return [...MB.pem.values()].sort((a, b) => b.s - a.s || (a.n < b.n ? -1 : 1)).slice(0, 60).map((p) => ({ u: p.u, n: p.n, p: p.p, a: p.a, s: p.s, d: p.d, c: p.c, b: p.b, ...(p.komp === undefined ? {} : { k: 1 }) })); }
function mbSiar(patch) { const M = MB; M.R = { ...M.R, ...patch }; M.siarT = performance.now(); if (M.net) mbNet().ubah(M.kode, patch).catch(() => { if (MB === M && M.tetap && M.host) { M.host = false; mbMasukTetap(M.kode, false); } else if (MB === M) toast('⚠️ Gagal mengirim, periksa internet'); }); mbTerima(M.R); }
function mbPemain(L) {
  const M = MB, ada = new Set([M.uid]); let beda = false;
  L.forEach((d) => { ada.add(d.id); if (!M.pem.has(d.id)) { if (M.pem.size >= 60 || (M.R.jk !== 'S' && M.R.jk !== (d.putri ? 'P' : 'L'))) return; mbTambah(d.id, d); beda = true; } const p = M.pem.get(d.id); if (M.fase === 'soal' && d.qi === M.qi && p.qi !== M.qi) { p.qi = d.qi; p.j = d.j | 0; p.ms = Math.max(0, Math.min(M.R.dur * 1000, +d.ms || 0)); mbHitung(); } });
  for (const [u, p] of [...M.pem]) if (!ada.has(u) && p.komp === undefined) { M.pem.delete(u); beda = true; }
  if (beda && (M.fase === 'lobi')) { Audio.sfx('tick'); clearTimeout(M.tl); mbTerima({ ...M.R, papan: mbPapan() }); M.tl = setTimeout(() => { if (MB === M && M.fase === 'lobi') mbSiar({ papan: mbPapan() }); }, 1800); }
}
function mbSoal(i) {
  const M = MB; clearTimeout(M.tl); if (i >= M.soal.length) return mbTutupGame(); M.qi = i; const q = M.soal[i]; M.pem.forEach((p) => { p.qi = -1; p.j = -1; p.d = 0; }); M.buka = true;
  mbSiar({ fase: 'soal', qi: i, soal: { q: q.q, o: q.o, ox: q.ox || 0 }, kunci: -1, papan: mbPapan() });
  M.pem.forEach((p) => { if (p.komp === undefined) return; const ms = MB_BACA + Math.min(M.R.dur * 900, M.R.dur * 1000 * (p.cepat * (0.35 + Math.random() * 0.8))); mbTunda(ms, () => { if (!M.buka || M.qi !== i) return; p.qi = i; p.ms = ms - MB_BACA; p.j = Math.random() < p.komp ? q.k : (q.k + 1 + Math.floor(Math.random() * (q.o.length - 1))) % q.o.length; mbHitung(); }); });
  clearTimeout(M.tt); M.tt = setTimeout(() => { if (MB === M && M.qi === i) mbTutupSoal(); }, MB_BACA + M.R.dur * 1000 + (M.net ? 1800 : 150)); M.tm.push(M.tt);
}
function mbHitung() { const M = MB; let n = 0; M.pem.forEach((p) => { if (p.qi === M.qi) n++; }); const e = $('mbjml'); if (e) e.textContent = `${n}/${M.pem.size} sudah menjawab`; if (M.buka && M.pem.size && n >= M.pem.size) mbTunda(500, mbTutupSoal); }
function mbTutupSoal() {
  const M = MB; if (!M.buka) return; M.buka = false; clearTimeout(M.tt); const q = M.soal[M.qi], dist = q.o.map(() => 0);
  M.pem.forEach((p) => { const jw = p.qi === M.qi; p.diam = jw ? 0 : (p.diam || 0) + 1; if (jw && dist[p.j] !== undefined) dist[p.j]++; if (jw && p.j === q.k) { p.b++; p.c++; p.d = 500 + Math.round(500 * (1 - p.ms / (M.R.dur * 1000))) + Math.min(300, (p.b - 1) * 100); p.s += p.d; } else { p.b = 0; p.d = 0; } });
  if (M.tetap) M.pem.forEach((p) => { if (p.komp === undefined && p.u !== M.uid && p.diam >= 4) { M.pem.delete(p.u); mbNet().keluarkan(M.kode, p.u).catch(() => {}); } });
  mbSiar({ fase: 'hasil', kunci: q.k, dist, papan: mbPapan() }); if (!GURU) mbTunda(6500, () => { if (M.fase === 'hasil') mbSoal(M.qi + 1); });
}
function mbTutupGame() { mbSiar({ fase: 'selesai', papan: mbPapan() }); if (MB.tetap && !GURU) mbTunda(15000, () => { if (MB.host && MB.fase === 'selesai') mbRonde(); }); }
// ---------- semua peserta: menampilkan keadaan ruang ----------
function mbTerima(R) {
  const M = MB, baru = R.fase !== M.fase || (R.fase === 'soal' && R.qi !== M.tq); M.R = M.host ? { ...R } : R; if (M.net && !M.host && (M.tetap || (R.fase === 'lobi' && M.fase === 'lobi')) && M.masuk && !R.papan.some((p) => p.u === M.uid)) { toast('Kamu dikeluarkan dari ruang'); return mbUlangMenu(); } if (R.papan.some((p) => p.u === M.uid)) M.masuk = true;
  if (R.fase === 'lobi' && M.fase !== 'lobi') { M.benar = 0; M.ikut = 0; M.jwb = 0; M.tercatat = false; M.tq = -1; REVIEW = []; if (M.podium) { M.podium = false; M.orang.forEach(mbBuang); M.orang.clear(); } if (M.konf) { M.konf.forEach((k) => mbG.remove(k.m)); M.konf = null; } }
  M.papan = R.papan; M.fase = R.fase; const maks = Math.max(1, R.n * 1050); let daftar = R.papan; if (M.main && !daftar.some((p) => p.u === M.uid)) daftar = daftar.concat([{ u: M.uid, n: M.o.nama, p: M.o.putri ? 1 : 0, a: avKode(M.o.putri, avatarOf(M.o.putri)), s: 0, d: 0, c: 0 }]); if (R.fase !== 'selesai' || !M.podium) mbTokoh(daftar); if (R.fase === 'lobi' || R.fase === 'hasil') M.orang.forEach((g) => { g.tuju = MB_AWAL + (MB_AKHIR - MB_AWAL) * Math.min(1, (g.data.s || 0) / maks); });
  if (R.fase === 'lobi') return M.tetap ? mbLobiTetap() : mbLobi(); if (!baru) return;
  if (R.fase === 'soal') { M.tq = R.qi; mbTampilSoal(); } if (R.fase === 'hasil') { if (M.tq !== R.qi) { M.tq = R.qi; M.jw = -2; } mbTampilHasil(); } if (R.fase === 'selesai') mbTampilAkhir();
}
function mbLobi() {
  const M = MB, R = M.R; if (!M.net) return mbLayar('lobi', `<div class="mbt"><b>Bersiap…</b></div>`); const link = location.href.split(/[?#]/)[0] + '?s=iqra&mabar=' + M.kode;
  mbLayar('lobi', `<div class="mbt"><small>Kode ruang</small><div class="kode">${M.kode.slice(0, 3)} ${M.kode.slice(3)}</div><small>${esc(SUBJ[R.mapel] || R.mapel)} · ${R.n} soal · ${R.dur} detik${R.guru ? ` · ${esc(R.hostNama)}` : ''}</small></div><div class="mbbw"><div class="orang">${R.papan.map((p) => `<button type="button" data-x="org" data-u="${esc(p.u)}" class="${p.u === M.uid ? 'aku' : ''}">${esc(p.n)}</button>`).join('') || '<i>Menunggu peserta masuk…</i>'}</div>${M.host ? `<div class="mbr">${tb('salin', '🔗 Salin undangan')}${tb('mulai', `▶️ Mulai (${R.papan.length})`, 'main')}</div>` : '<p>Kamu sudah masuk. Tunggu ruang dimulai ya…</p>'}${tb('keluar', 'Keluar', 'kecil')}</div>`, {
    keluar: mbUlangMenu, org: (b) => { const u = b.dataset.u; if (!M.host || u === M.uid) return; if (b.classList.contains('hapus')) { mbNet().keluarkan(M.kode, u).catch(() => {}); } else { b.classList.add('hapus'); b.textContent = '✕ Keluarkan?'; } },
    salin: async () => { try { await navigator.clipboard.writeText(`Ayo mabar Hari di Sekolah! Kode: ${M.kode}\n${link}`); toast('Undangan disalin ✓'); } catch (e) { toast('Kode ruang: ' + M.kode); } },
    mulai: () => { if (M.pem.size < 1) return toast('Belum ada peserta'); if (M.pem.size < 2 && !GURU) return toast('Tunggu minimal satu teman masuk'); Audio.sfx('bell'); mbSoal(0); } });
}
function mbHenti(b) { if (b.dataset.ya) return mbUlangMenu(); b.dataset.ya = 1; b.textContent = b.classList.contains('mbx') ? 'Keluar?' : 'Ketuk lagi untuk keluar'; setTimeout(() => { if (b.isConnected) { b.dataset.ya = ''; b.textContent = b.classList.contains('mbx') ? '✕' : 'Keluar'; } }, 2500); }
function mbTampilSoal() {
  const M = MB, R = M.R, q = R.soal; M.jw = -1; M.t0 = performance.now(); M.orang.forEach((g) => { g.hasil = 0; }); clearInterval(M.iv); Audio.sfx('knock');
  const o = q.o.map((t, k) => `<button type="button" class="jwb" data-x="jwb" data-k="${k}" style="background:${MB_WARNA[k]}" disabled><i>${MB_TANDA[k]}</i><span>${teksAman(t)}</span></button>`).join('');
  mbLayar('soal baca', `<div class="mbt"><div class="mbinfo"><span><button type="button" class="mbx" data-x="henti" aria-label="Keluar">✕</button> Soal ${R.qi + 1}/${R.n}</span><b id="mbjam">…</b><span id="mbjml">${M.main ? `⭐ ${(R.papan.find((p) => p.u === M.uid) || {}).s || 0}` : 'Peserta membaca soal'}</span></div><div class="mbq${q.q.length > 130 ? ' panjang' : ''}">${teksAman(q.q)}</div><div class="tbar"><i id="mbbar"></i></div></div><div class="mbbw"><div class="jw n${q.o.length}">${o}</div>${M.host && GURU ? `<div class="mbr">${tb('tutup', '⏭ Tutup soal', 'kecil')}</div>` : ''}</div>`, {
    jwb: (b) => { if (M.jw >= 0 || !M.main) return; const ms = Math.round(performance.now() - M.t0 - MB_BACA); M.jw = +b.dataset.k; Audio.sfx('tick'); mbEl().classList.add('sudah'); b.classList.add('pilih'); const g = M.orang.get(M.uid); if (g) playAnim(g, 'lambai', 0.8);
      if (M.host) { const p = M.pem.get(M.uid); p.qi = M.qi; p.j = M.jw; p.ms = ms; mbHitung(); } else mbNet().jawab(M.kode, { qi: R.qi, j: M.jw, ms }).catch(() => toast('⚠️ Jawaban belum terkirim')); },
    tutup: () => mbTutupSoal(), henti: mbHenti });
  let mulai = false; M.iv = setInterval(() => { if (MB !== M || M.fase !== 'soal') return clearInterval(M.iv); const t = performance.now() - M.t0, j = $('mbjam'), bar = $('mbbar'); if (!j) return;
    if (t < MB_BACA) { j.textContent = Math.ceil((MB_BACA - t) / 1000); bar.style.width = '100%'; return; } if (!mulai) { mulai = true; mbEl().classList.remove('baca'); if (M.main) mbEl().querySelectorAll('.jwb').forEach((b) => (b.disabled = false)); Audio.sfx('greet'); if (!M.main) mbHitung(); }
    const s = R.dur - (t - MB_BACA) / 1000; j.textContent = Math.max(0, Math.ceil(s)); j.classList.toggle('gawat', s < 5); bar.style.width = Math.max(0, s / R.dur * 100) + '%'; if (s <= 0) { mbEl().querySelectorAll('.jwb').forEach((b) => (b.disabled = true)); if (s < -12 && !M.host) { clearInterval(M.iv); toast('Pembuka ruang terputus. Tunggu atau ketuk ✕ untuk keluar'); } } }, 100);
}
function mbTampilHasil() {
  const M = MB, R = M.R, q = R.soal, aku = R.papan.find((p) => p.u === M.uid), ok = M.jw === R.kunci, pos = R.papan.findIndex((p) => p.u === M.uid) + 1; clearInterval(M.iv); const tot = Math.max(1, (R.dist || []).reduce((a, b) => a + b, 0));
  M.orang.forEach((g) => { g.hasil = g.data.d > 0 ? 1 : -1; if (g.hasil > 0) playAnim(g, 'lambai', 1); });
  if (M.main && M.jw > -2) { M.ikut = (M.ikut || 0) + 1; if (M.jw >= 0) M.jwb = (M.jwb || 0) + 1; REVIEW.push({ q: q.q, pilih: M.jw < 0 ? '(tidak menjawab)' : q.o[M.jw], benar: q.o[R.kunci], ok }); if (ok) M.benar++; Audio.sfx(ok ? 'ok' : 'no'); } else Audio.sfx('bell');
  mbLayar('hasil', `<div class="mbt"><div class="mbh ${M.main ? (ok ? 'ok' : 'no') : 'ok'}">${M.main ? (ok ? `✓ Benar! +${aku ? aku.d : 0}${aku && aku.b > 1 ? ` · 🔥 ${aku.b} beruntun` : ''}` : M.jw < 0 ? '⏰ Waktu habis' : '✗ Belum tepat') : 'Jawaban yang benar'}</div><div class="kj">${M.main ? 'Jawaban: ' : ''}${teksAman(q.o[R.kunci])}</div>${M.main ? '' : `<div class="dist">${q.o.map((t, k) => `<span style="background:${MB_WARNA[k]};opacity:${k === R.kunci ? 1 : 0.45}">${MB_TANDA[k]} ${(R.dist || [])[k] || 0}</span>`).join('')}</div>`}</div><div class="mbbw"><div class="rank pr">${R.papan.slice(0, 5).map((p, i) => `<div class="${p.u === M.uid ? 'me' : ''}"><span>${i + 1}</span>${esc(p.n)}<em>${p.s}${p.d ? ` <u>+${p.d}</u>` : ''}</em></div>`).join('')}${pos > 5 && aku ? `<div class="me"><span>${pos}</span>${esc(aku.n)}<em>${aku.s}</em></div>` : ''}</div>${M.host && (!M.tetap || GURU) ? tb('lanjut', R.qi + 1 >= R.n ? '🏆 Lihat juara' : 'Soal berikutnya ▶', 'main') : ''}${tb('henti', 'Keluar', 'kecil')}</div>`, { henti: mbHenti, lanjut: () => { if (M.fase === 'hasil') mbSoal(M.qi + 1); } });
}
function mbTampilAkhir() {
  const M = MB, R = M.R, aku = R.papan.find((p) => p.u === M.uid), pos = R.papan.findIndex((p) => p.u === M.uid) + 1; M.podium = true; M.camT = 0; clearInterval(M.iv); Audio.sfx('bell'); setTimeout(() => Audio.sfx('ok'), 700);
  const J = R.papan.slice(0, 3); M.orang.forEach((g, u) => { const i = J.findIndex((p) => p.u === u); g.hasil = 0; if (i >= 0) { g.juara = i; g.position.set([0, -3.2, 3.2][i], [3.1, 2.3, 1.8][i], -57); g.rotation.y = 0; playAnim(g, 'lambai', 2.4); } else g.visible = false; }); M.konf = []; mbKonfeti();
  if (M.main && !M.tercatat) { M.tercatat = true; addPts(Math.round((aku ? aku.s : 0) / 100)); if (M.net && (R.guru || (M.tetap && M.jwb >= 3))) lapor({ s: R.mapel, a: '', mabar: true }, 'mabar', M.benar, M.tetap ? M.ikut : R.n, aku ? aku.s : 0); }
  const isi = reviewHtml();
  mbLayar('akhir', `<div class="mbt"><div class="tag">🏆 Juara Cerdas</div>${M.main ? `<div class="kj">${pos === 1 ? 'MasyaAllah, kamu juara 1!' : `Kamu peringkat ${pos} dari ${R.papan.length}`} · ${M.benar}/${M.tetap ? M.ikut || 0 : R.n} benar</div>` : ''}</div><div class="mbbw"><div class="rank pr">${R.papan.slice(0, M.main ? 5 : 10).map((p, i) => `<div class="${p.u === M.uid ? 'me' : ''}"><span>${['🥇', '🥈', '🥉'][i] || i + 1}</span>${esc(p.n)}<em>${p.s} · ${p.c}/${R.n}</em></div>`).join('')}</div>${M.main ? isi.replace(' open', '') : ''}${M.tetap ? (M.host && GURU ? tb('ronde', '🔁 Ronde baru', 'main') : '<p>Sebentar lagi kembali ke ruang tunggu…</p>') : ''}<div class="mbr">${M.tetap ? '' : tb('lagi', '🔁 Main lagi', 'main')}${tb('keluar', 'Keluar', 'kecil')}</div></div>`, { lagi: mbUlangMenu, ronde: () => mbRonde(), keluar: mabarKeluar });
}
function mbKonfeti() { const M = MB; for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(hgeo('ptg', () => new THREE.BoxGeometry(0.13, 0.13, 0.04)), glow([0xffd84d, 0x3fa35a, 0x3b7dd8, 0xe0623e, 0xff7aa8][i % 5])); m.position.set((Math.random() - 0.5) * 14, 8 + Math.random() * 7, -57 + (Math.random() - 0.5) * 6); mbG.add(m); M.konf.push({ m, v: 1.6 + Math.random() * 1.6, k: Math.random() * 6 }); } }
function updateMabar(dt) {
  if (zone !== 'mabar' || !MB) return; const M = MB, t = clock.elapsedTime, por = innerWidth < innerHeight; let belakang = -99;
  mbBalon.forEach((b, i) => { b.position.y += Math.sin(t * 0.8 + i) * 0.004; }); mbBendera.forEach((b, i) => { b.rotation.y = Math.sin(t * 2.2 + i) * 0.35; });
  M.orang.forEach((g) => {
    const ani = updateAnim(g, dt); if (M.podium && g.juara !== undefined) { if (!ani) { const k = Math.max(0, Math.sin(t * 5 + g.juara)); g.armL.rotation.x = -2.6 * k; } return; }
    const tx = g.lx || 0; g.position.x += (tx - g.position.x) * Math.min(1, dt * 4); if (g.tuju === undefined) g.tuju = MB_AWAL; const d = g.tuju - g.z, v = Math.sign(d) * Math.min(Math.abs(d), (3 + Math.abs(d) * 1.1) * dt), lari = Math.abs(d) > 0.05; g.z += v; g.position.z = g.z; g.rotation.y = Math.PI; belakang = Math.max(belakang, g.z);
    if (lari) { g.walkT += dt * 13; const s = Math.sin(g.walkT) * 0.95; g.legL.rotation.x = s; g.legR.rotation.x = -s; if (!ani) { g.armL.rotation.x = -s; g.armR.rotation.x = s; } g.position.y = Math.abs(Math.cos(g.walkT)) * 0.07; } else { g.legL.rotation.x *= 0.8; g.legR.rotation.x *= 0.8; if (!ani) { g.armL.rotation.x *= 0.8; g.armR.rotation.x *= 0.8; } g.position.y = g.hasil > 0 ? Math.abs(Math.sin(t * 7 + g.lx)) * 0.28 : M.fase === 'soal' ? Math.abs(Math.sin(t * 3 + (g.lx || 0))) * 0.035 : 0; }
  });
  if (M.konf) M.konf.forEach((k) => { k.m.position.y -= k.v * dt; k.m.position.x += Math.sin(t * 2 + k.k) * dt; k.m.rotation.x += dt * 5; k.m.rotation.y += dt * 4; if (k.m.position.y < 0.8) k.m.position.y = 12; });
  if (M.fase === 'menu' && M.konf) { M.konf.forEach((k) => mbG.remove(k.m)); M.konf = null; }
  const a = M.orang.get(M.uid); let q;
  if (M.podium) { M.camZ = -52; const kn = por || innerHeight > 620 ? 0 : 2.9; q = [Math.sin(t * 0.25) * 2 + kn, por ? 5.4 : 5, -57 + (por ? 16 : 13), kn, por ? 1.4 : kn ? 3.1 : 1.5, -57]; }
  else if (M.fase === 'menu' || M.fase === 'lobi') { const g = Math.sin(t * 0.2) * 2; M.camZ = MB_AWAL - 4; const kn = por || innerHeight > 620 ? 0 : -3.2; q = [g + kn, por ? 4.6 : 3.8, MB_AWAL - (por ? 15 : 11.5), kn, por ? 0.6 : 1.1, MB_AWAL]; }
  else { const z = a ? a.z : belakang, x = a ? a.position.x * 0.55 : 0; M.camZ = z - 8; q = [x, por ? 10.5 : 7.4, z + (por ? 13 : 9.5), x * 0.7, por ? 0 : M.fase === 'soal' || innerHeight > 620 ? -1.9 : 0.6, z - (por ? 7 : 9)]; }
  tmp.set(q[0], q[1], q[2]).add(MBO); if (!M.lih) { M.lih = new THREE.Vector3(q[3], q[4], q[5]); camera.position.copy(tmp); } camera.position.lerp(tmp, 1 - Math.pow(0.02, dt)); M.lih.lerp(tmp.set(q[3], q[4], q[5]), 1 - Math.pow(0.02, dt)); camera.lookAt(MBO.x + M.lih.x, M.lih.y, MBO.z + M.lih.z);
}
