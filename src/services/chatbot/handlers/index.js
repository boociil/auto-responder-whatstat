// Registry handler per kode layanan. Untuk menambah layanan baru:
// 1. tambahkan kode di constants/layanan.js,
// 2. buat file handler di folder ini,
// 3. daftarkan di sini.
const { LAYANAN } = require("../../../constants/layanan");

const pengaduan = require("./pengaduan");

module.exports = {
  [LAYANAN.KONSULTASI]: require("./konsultasi"),
  [LAYANAN.PENGADUAN_LAYANAN]: pengaduan,
  [LAYANAN.PENGADUAN_LAINNYA]: pengaduan,
  [LAYANAN.LAINNYA]: require("./lainnya"),
  [LAYANAN.REKRUTMEN]: require("./rekrutmen"),
};
