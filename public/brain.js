// Otak petugas: balasan berdasarkan kata kunci komen. Ganti/tambah aturan sesukamu,
// atau panggil LLM dari sini (fungsi answer boleh dibuat async dengan sedikit ubahan di main.js).
const RULES = [
  [/guru|dosen|ngajar|mengajar/i, 'Guru? Mulia sekali. Formasi pendidik masih terbuka, Nak.'],
  [/polisi|polri|tentara|tni/i, 'Seragam itu bukan di loket ini, tapi semangatmu dicatat.'],
  [/dokter|perawat|nakes/i, 'Tenaga kesehatan selalu dibutuhkan. Mana STR-nya?'],
  [/gaji|tunjangan|duit|uang/i, 'Gaji pokok kecil, tapi barokah. Tunjangan menyusul.'],
  [/kerja|lamar|daftar|cpns|pppk/i, 'Berkas dulu, baru mimpi. Silakan serahkan map hijau.'],
  [/lulus|diterima|nilai/i, 'Nilai SKD-mu sedang kami hitung. Jangan berisik.'],
  [/titip|orang dalam|nepotisme/i, 'Di sini tidak ada titipan. Antre yang tertib!'],
  [/halo|hai|hi|assalam/i, 'Selamat datang di Seleksi Pegawai Negara Pororo.'],
  [/jodoh|nikah|pacar/i, 'Soal jodoh bukan wewenang loket ini.'],
];
const FALLBACK = [
  'Hmm, komenmu kami catat dalam berita acara.',
  'Menarik. Lanjut ke tahap berikutnya.',
  'Mohon tenang, giliranmu sedang diproses.',
  'Pertanyaan bagus. Jawabannya ada di juknis halaman 47.',
];
export function answer(text = '') {
  for (const [re, reply] of RULES) if (re.test(text)) return reply;
  return FALLBACK[text.length % FALLBACK.length];
}
