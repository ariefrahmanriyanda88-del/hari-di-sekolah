// Penghubung game murid <-> server (dimuat sebelum game)
import { makeBackend, pesanError, ruangHutan } from './backend.js';

const B = makeBackend();
const escH = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// teks guru -> HTML aman; huruf Arab otomatis memakai font Arab
const fmt = (s) => escH(s).replace(/[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿][؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿\s؟،]*/g, (m) => `<span class="ar">${m.trim()}</span>${/\s$/.test(m) ? ' ' : ''}`);

// halaman materi: teks guru -> HTML aman (# judul, - daftar, baris baru)
function pageHtml(txt) {
  let out = '', list = false;
  txt.split('\n').forEach((ln) => {
    const l = ln.trim();
    if (/^[-•*]\s+/.test(l)) { if (!list) { out += '<ul>'; list = true; } out += `<li>${fmt(l.replace(/^[-•*]\s+/, ''))}</li>`; return; }
    if (list) { out += '</ul>'; list = false; }
    if (!l) return;
    if (/^#+\s*/.test(l)) out += `<h4>${fmt(l.replace(/^#+\s*/, ''))}</h4>`;
    else out += `<p>${fmt(l)}</p>`;
  });
  return out + (list ? '</ul>' : '');
}
function toBank(items) {
  return items.map((it) => {
    if (it.t === 'bs') return { t: 'ox', q: fmt(it.q), a: !!it.a };
    const salah = (it.s || []).filter((x) => String(x).trim());
    return { t: 'pg', q: fmt(it.q), o: [fmt(it.b)].concat(salah.map(fmt)) };
  }).filter((x) => x.q && (x.t === 'ox' || x.o.length >= 2));
}

const mabarError = (e) => (!e.code ? e.message : e.code === 'permission-denied' ? 'Mabar belum diizinkan di server. Admin perlu memasang aturan terbaru di Firebase.' : pesanError(e));
const HDS = {
  aktif: false, demo: B.demo, murid: null,
  async masukMurid(nama, kelas, kode) {
    try {
      await B.anon();
      const k = await B.get('kodekelas', kode);
      if (!k) throw new Error('Kode kelas tidak ditemukan. Tanyakan kode kepada guru.');
      if (k.kelas !== kelas) throw new Error(`Kode ini untuk kelas ${k.kelas}. Periksa pilihan kelasmu.`);
      const docs = (await B.q('soal', [['kelas', 'array-contains-any', [kelas, 'semua']]])).filter((d) => d.aktif !== false);
      const bank = {}, mode = {}, books = [], guru = {};
      docs.filter((d) => d.jenis === 'materi').forEach((d) => {
        const pages = String(d.isi || '').split(/\n\s*---+\s*\n/).map((x) => x.trim()).filter(Boolean).map(pageHtml);
        if (pages.length) books.push({ id: 'G_' + d.id, mapel: d.mapel, t: d.judul || 'Materi', oleh: d.guruNama || '', p: pages });
      });
      docs.sort((a, b) => (a.diubahMs || 0) - (b.diubahMs || 0)).forEach((d) => {
        const qs = toBank(d.items || []); if (!qs.length) return;
        bank[d.mapel] = (bank[d.mapel] || []).concat(qs);
        if (d.mode && d.mode !== 'auto') mode[d.mapel] = d.mode;
        if (d.guruNama) guru[d.mapel] = d.guruNama;
      });
      this.murid = { nama, kelas, kode }; this.aktif = true;
      return { bank, mode, guru, books, n: docs.length, mapel: Object.keys(bank) };
    } catch (e) {
      if (e.code) throw new Error(pesanError(e));
      throw e;
    }
  },
  // mode guru: memuat soal & materi kelas tanpa kode kelas; nilai percobaan tidak dikirim
  async masukGuru(kelas) {
    if (B.ready) await B.ready();                                   // tunggu sesi login guru dipulihkan (jangan menimpa dengan akun anonim)
    if (!B.user()) await B.anon();
    const docs = (await B.q('soal', [['kelas', 'array-contains-any', [kelas, 'semua']]])).filter((d) => d.aktif !== false);
    const bank = {}, mode = {}, books = [], guru = {};
    docs.filter((d) => d.jenis === 'materi').forEach((d) => {
      const pages = String(d.isi || '').split(/\n\s*---+\s*\n/).map((x) => x.trim()).filter(Boolean).map(pageHtml);
      if (pages.length) books.push({ id: 'G_' + d.id, mapel: d.mapel, t: d.judul || 'Materi', oleh: d.guruNama || '', p: pages });
    });
    docs.sort((a, b) => (a.diubahMs || 0) - (b.diubahMs || 0)).forEach((d) => {
      const qs = toBank(d.items || []); if (!qs.length) return;
      bank[d.mapel] = (bank[d.mapel] || []).concat(qs);
      if (d.mode && d.mode !== 'auto') mode[d.mapel] = d.mode;
      if (d.guruNama) guru[d.mapel] = d.guruNama;
    });
    this.aktif = false;
    return { bank, mode, guru, books, mapel: Object.keys(bank) };
  },
  // ---------- Mabar: ruang bermain bersama (kode 6 angka) ----------
  mabar: {
    async buat(R) {
      try {
        if (B.ready) await B.ready(); const uid = B.user() ? B.user().uid : await B.anon(); let kode = '';
        for (let i = 0; i < 5; i++) { kode = String(Math.floor(100000 + Math.random() * 900000)); if (!(await B.get('mabar', kode))) break; }
        const kk = HDS.murid ? HDS.murid.kode : '';
        await B.set('mabar', kode, { ...R, host: uid, kk, ms: Date.now(), waktu: B.now() });       // kode kelas hanya untuk pemeriksaan, langsung dihapus
        await B.upd('mabar', kode, { kk: B.hapusField() });
        return { kode, uid };
      } catch (e) { throw new Error(mabarError(e)); }
    },
    async gabung(kode, p) {
      try {
        if (B.ready) await B.ready(); const uid = B.user() ? B.user().uid : await B.anon(), r = await B.get('mabar', kode);
        if (!r) throw new Error('Ruang tidak ditemukan. Periksa lagi kodenya.');
        if (r.fase === 'selesai') throw new Error('Permainan di ruang ini sudah selesai.');
        if (r.host === uid) throw new Error('Kamu pembuka ruang ini di perangkat yang sama. Gabung dari HP lain.');
        await B.set(`mabar/${kode}/pemain`, uid, { nama: p.nama, putri: p.putri, av: p.av, qi: -1, j: -1, ms: 0 });
        return { uid, jk: r.jk };
      } catch (e) { throw new Error(mabarError(e)); }
    },
    // ---- ruang tetap: selalu ada. Perangkat pertama yang masuk menjalankan ruang; bila ia pergi, perangkat lain melanjutkan ----
    async lihat(ids) { if (B.ready) await B.ready(); if (!B.user()) await B.anon(); return Promise.all(ids.map((i) => B.get('mabar', i).catch(() => null))); },
    async masukTetap(id, R, p, paksa) {
      try {
        if (B.ready) await B.ready(); const uid = B.user() ? B.user().uid : await B.anon(); let host = false;
        try { host = await B.klaim('mabar', id, (d) => (!d || !d.host || d.host === uid || paksa || Date.now() - (d.detak || 0) > 45000 ? { ...R, host: uid, tetap: true, guru: !!R.guru, fase: 'ganti', papan: [], detak: B.now() } : null)); } catch (e) { const d = await B.get('mabar', id); if (!d || !d.host) throw e; }
        if (host) { const L = await B.q(`mabar/${id}/pemain`); await Promise.all(L.map((x) => B.del(`mabar/${id}/pemain`, x.id).catch(() => {}))); } else await this.daftar(id, p);
        return { host, uid };
      } catch (e) { throw new Error(mabarError(e)); }
    },
    daftar: (id, p) => B.set(`mabar/${id}/pemain`, B.user().uid, { nama: p.nama, putri: p.putri, av: p.av, qi: -1, j: -1, ms: 0 }),
    lepasTetap: (id) => B.upd('mabar', id, { host: '', guru: false, fase: 'ganti', papan: [] }),
    dengar: (kode, cb, er) => B.watch('mabar', kode, cb, er),
    dengarPemain: (kode, cb, er) => B.watchCol(`mabar/${kode}/pemain`, cb, er),
    ubah: (kode, d) => B.upd('mabar', kode, /^ruang-/.test(kode) ? { ...d, detak: B.now() } : d),
    jawab: (kode, d) => B.upd(`mabar/${kode}/pemain`, B.user().uid, d),
    keluar: (kode) => B.del(`mabar/${kode}/pemain`, B.user().uid),
    keluarkan: (kode, uid) => B.del(`mabar/${kode}/pemain`, uid),
    async tutup(kode, ids) { await Promise.all(ids.map((u) => B.del(`mabar/${kode}/pemain`, u).catch(() => {}))); await B.del('mabar', kode); },
  },
  // ---------- Hutan Terbuka yang dipandu guru: pelajaran, jumlah soal, dan waktunya dari Panel Guru ----------
  hutan: B.demo ? null : {
    jam: () => (B.jamServer ? B.jamServer() : Date.now()),
    baca(d) { if (!d || !d.hutan || !d.guru) return null; const ms = d.mulai && d.mulai.toMillis ? d.mulai.toMillis() : +d.mulai || Date.now(); return { id: d.sid, mapel: d.mapel, n: d.n, oleh: d.g || 'Guru', siap: d.st === 'siap', menit: d.menit || 0, main: d.st === 'main' && !(d.menit && this.jam() > ms + d.menit * 60000), akhir: d.menit ? ms + d.menit * 60000 : 0, campur: d.campur !== false, bank: toBank(d.soal || []) }; },
    guru: () => { const u = B.user(); return !!u && !u.anon; },                     // hanya guru yang masuk lewat Panel Guru yang boleh mengatur (diperiksa juga oleh server)
    atur: (kelas, d) => B.upd('mabar', ruangHutan(kelas), { ...d, ...(d.st === 'main' ? { mulai: B.now() } : {}), host: B.user().uid, detak: B.now() }),
    async lihat(kelas) { if (B.ready) await B.ready(); if (!B.user()) await B.anon(); return this.baca(await B.get('mabar', ruangHutan(kelas))); },
    async dengar(kelas, cb) { if (B.ready) await B.ready(); if (!B.user()) await B.anon(); return B.watch('mabar', ruangHutan(kelas), (d) => cb(this.baca(d)), () => {}); },
  },
  arena: B.arena ? { masuk: B.arena } : null,                          // hutan bersama teman sekelas
  kirimNilai(o) {
    if (!this.aktif) return Promise.resolve(false);
    const m = this.murid, u = B.user();
    return B.add('nilai', { ...o, nama: m.nama, namaKecil: m.nama.toLowerCase(), kelas: m.kelas, kode: m.kode, uid: u ? u.uid : '', waktu: B.now(), ms: Date.now() });
  },
};
window.HDS = HDS;
