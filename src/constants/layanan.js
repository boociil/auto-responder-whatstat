// Kode layanan yang disimpan di kolom "DataLayanan".layanan.
// Angka ini sudah tersimpan di database, jadi jangan diubah.
const LAYANAN = Object.freeze({
  KONSULTASI: 1,
  PENGADUAN_LAYANAN: 2,
  PANDUAN: 3,
  LAINNYA: 4,
  PENGADUAN_LAINNYA: 5,
  REKRUTMEN: 6,
});

// Judul item pada list message "Menu Layanan" (huruf kecil) -> kode layanan.
// Item "rekrutmen mitra bps" hanya muncul jika diaktifkan di constants/messages.js.
const MENU_TITLE_TO_LAYANAN = Object.freeze({
  "konsultasi statistik": LAYANAN.KONSULTASI,
  "pengaduan terkait layanan": LAYANAN.PENGADUAN_LAYANAN,
  "pengaduan lainnya": LAYANAN.PENGADUAN_LAINNYA,
  panduan: LAYANAN.PANDUAN,
  lainnya: LAYANAN.LAINNYA,
  "rekrutmen mitra bps": LAYANAN.REKRUTMEN,
});

// Nama "menu" pada list message, dipakai untuk mengenali balasan list.
const LIST_MENU = Object.freeze({
  LAYANAN: "menu layanan",
  PETUGAS: "menu petugas",
  HUBUNGKAN_PETUGAS: "hubungkan ke petugas",
});

// Judul item pada list message "Menu Petugas" (huruf kecil).
const PETUGAS_ACTION = Object.freeze({
  RESPON: "ok, saya akan respon",
  AKHIRI: "akhiri, sesi telah berakhir",
});

module.exports = { LAYANAN, MENU_TITLE_TO_LAYANAN, LIST_MENU, PETUGAS_ACTION };
