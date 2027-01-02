// =====================================================================
//  BAHASA ARAB KELAS XII: dipakai otomatis untuk kelas XII (selama guru belum memasukkan soal sendiri)
// =====================================================================
const BANK_UMUM_BA = QBANK.BA; QBANK._ba12 = [];
tambahSoal('_ba12', [
  ['Apa arti {الْحَضَارَةُ الْإِسْلَامِيَّةُ}?', 'Peradaban Islam', 'Pendidikan Islam', 'Sejarah bangsa', 'Hukum Islam'],
  ['Apa arti {الشَّبَابُ أَمَلُ الْأُمَّةِ}?', 'Pemuda adalah harapan umat', 'Pemuda adalah pemimpin kota', 'Umat membutuhkan guru', 'Harapan itu milik semua'],
  ['{لَنْ يَنْجَحَ الْكَسْلَانُ} artinya…', 'Orang malas tidak akan berhasil', 'Orang malas belum berhasil', 'Orang malas telah berhasil', 'Orang malas ingin berhasil'],
  ["Huruf {لَنْ} menjadikan fi'il mudhari' berharakat…", 'Manshub', "Marfu'", 'Majzum', 'Majrur'],
  ["Huruf {لَمْ} menjadikan fi'il mudhari'…", 'Majzum', "Marfu'", 'Manshub', 'Majrur'],
  ['Bentuk yang benar adalah…', '{لَمْ يَكْتُبْ}', '{لَمْ يَكْتُبُ}', '{لَمْ يَكْتُبَ}', '{لَمْ كَتَبَ}'],
  ['Kalimat yang benar setelah {كَانَ} adalah…', '{كَانَ الْجَوُّ جَمِيلًا}', '{كَانَ الْجَوَّ جَمِيلٌ}', '{كَانَ الْجَوُّ جَمِيلٌ}', '{كَانَ الْجَوِّ جَمِيلًا}'],
  ['Kalimat yang benar setelah {إِنَّ} adalah…', '{إِنَّ الْعِلْمَ نَافِعٌ}', '{إِنَّ الْعِلْمُ نَافِعٌ}', '{إِنَّ الْعِلْمُ نَافِعًا}', '{إِنَّ الْعِلْمِ نَافِعٌ}'],
  ["{كَانَ} merafa'kan isimnya dan menashabkan khabarnya.", true],
  ["{إِنَّ} merafa'kan isimnya dan menashabkan khabarnya.", false],
  ['Isim maushul yang tepat: {الطَّالِبَةُ … نَجَحَتْ مُجْتَهِدَةٌ}', '{الَّتِي}', '{الَّذِي}', '{الَّذِينَ}', '{اللَّذَانِ}'],
  ['Isim maushul untuk jamak mudzakkar (orang) adalah…', '{الَّذِينَ}', '{الَّذِي}', '{الَّتِي}', '{اللَّتَانِ}'],
  ["Pada {قَرَأْتُ كِتَابًا جَدِيدًا}, kata {جَدِيدًا} adalah…", "Na'at (sifat)", 'Khabar', "Fa'il", 'Mudhaf ilaih'],
  ['Pada {كِتَابُ الطَّالِبِ}, kata {الطَّالِبِ} adalah…', 'Mudhaf ilaih', 'Mudhaf', "Na'at", "Mubtada'"],
  ["Pada {رَجَعَ الْوَلَدُ ضَاحِكًا}, kata {ضَاحِكًا} berkedudukan sebagai…", 'Hal', 'Tamyiz', "Fa'il", 'Khabar'],
  ["Pada {اشْتَرَيْتُ عِشْرِينَ كِتَابًا}, kata {كِتَابًا} berkedudukan sebagai…", 'Tamyiz', 'Hal', "Na'at", "Fa'il"],
  ['Dalam {مَنْ جَدَّ وَجَدَ}, pesan yang terkandung adalah…', 'Siapa bersungguh-sungguh akan berhasil', 'Siapa bersabar akan beruntung', 'Siapa menanam akan menuai', 'Siapa jujur akan selamat'],
  ["Bentuk pasif (majhul) dari {كَتَبَ} adalah…", '{كُتِبَ}', '{كَاتَبَ}', '{كَتَّبَ}', '{يَكْتُبُ}'],
  ["Isim maf'ul dari {كَتَبَ} adalah…", '{مَكْتُوبٌ}', '{كَاتِبٌ}', '{كِتَابَةٌ}', '{مَكْتَبٌ}'],
  ['{سَافَرَ الطُّلَّابُ إِلَّا زَيْدًا} artinya semua siswa bepergian kecuali Zaid.', true],
]);
const BANK_BA12 = QBANK._ba12; delete QBANK._ba12;
// bank bawaan menurut kelas. Soal guru didahulukan; kalau masih sedikit (kurang dari 10) dilengkapi soal bawaan
const BANK_ASLI = { ...QBANK }; let bankGuru = {}, bankKelas = '';
const bankBawaan = (k, kelas) => (k === 'BA' && /^XII\b/.test(String(kelas || '').trim()) ? BANK_BA12 : BANK_ASLI[k]) || [];
function susunBank() { Object.keys({ ...BANK_ASLI, ...bankGuru }).forEach((k) => { const g = bankGuru[k] || []; QBANK[k] = g.length >= 10 ? g : g.concat(bankBawaan(k, bankKelas)); }); }
function aturBank(kelas) { bankKelas = kelas; susunBank(); }
function pasangBank(b) { bankGuru = b || {}; susunBank(); }
