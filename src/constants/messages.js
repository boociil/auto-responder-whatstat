// Semua teks pesan yang dikirim bot ada di sini, supaya mudah diubah
// tanpa menyentuh logika alur chat.

const FOOTER = "BPS Majene";

const MESSAGES = {
  // ---------- Umum ----------
  END: `*Terimakasih* sudah menggunakan layanan WhatStat 😁🙏🏻\n\nJika ada pertanyaan atau butuh bantuan terkait data statistik Kabupaten Majene, jangan ragu hubungi kami 😊\n\nKunjungi website BPS Majene di https://majenekab.bps.go.id/ untuk info terbaru!  Ohiya, untuk meningkatkan layanan kami, mohon bantuan untuk mengisi Survei kebutuhan data ya 😁🙏🏻 \n\nLink SKD dapat diakses pada link berikut : \nhttps://s.bps.go.id/SKD7601`,

  // ---------- Form data diri ----------
  FORM_INTRO: "Mohon bantuan anda untuk mengisi form data diri.",
  FORM_TEMPLATE: "Nama : \nEmail : \nInstansi : ",
  EMAIL_INVALID:
    "Mohon maaf, email yang anda masukkan tidak valid, silahkan masukkan email dengan format yang benar.",
  ASK_INSTANSI: "Silahkan Masukan Nama Instansi Anda.",

  // ---------- Konsultasi ----------
  ASK_KEBUTUHAN_DATA:
    "Silahkan masukkan data yang anda butuhkan atau sampaikan keluhan anda terkait data statistik.",
  KONSULTASI_CONNECTING: "Terimakasih, anda akan segera dihubungkan ke petugas kami",

  // ---------- Pengaduan ----------
  askPengaduan: (nama) =>
    `Kami mohon maaf atas ketidaknyamanannya Bapak/Ibu *${nama}*🙏🏻. Silahkan sampaikan pengaduan anda.`,
  PENGADUAN_DITERIMA:
    "Terimakasih Sudah menghubungi *WhatStat*, Pengaduan anda akan kami proses paling lambat 1x24 Jam",

  // ---------- Lainnya ----------
  LAINNYA_CONNECTING:
    "Terimakasih, anda akan segera dihubungkan ke Petugas kami, mohon tunggu sebentar.",

  // ---------- Panduan ----------
  panduan: (nama) =>
    `Halo *${nama}*, Berikut kami sampaikan terkait Layanan Statistik BPS Kabupaten Majene.\n` +
    `Secara umum, BPS Kabupaten Majene memiliki 3 Layanan yang diberikan kepada masyarakat.\n` +
    `1. Layanan Konsultasi Statistik\n` +
    `Merupakan layanan konsultasi/permintaan data Statistik bagi Instansi Daerah atau Masyarakat Sipil. Layanan Konsultasi Statistik maksimal kami layani 1x24 Jam dari pengajuan layanan. Pengajuan layanan dapat dilakukan melalui *WhatStat* pada menu 1.\n\n` +
    `2. Layanan Perpustakaan Statistik\n` +
    `Merupakan layanan yang membantu pengguna data dalam mengakses Perpustakaan Statistik tercetak maupun digital yang berisi Publikasi data Statistik yang dirilis oleh BPS. Layanan Perpustakaan Statistik maksimal kami layani 1x24 Jam dari pengajuan. Pengajuan layanan dapat dilakukan melalui *WhatStat* pada menu 1.\n\n` +
    `3. Layanan Rekomendasi Statistik\n` +
    `Merupakan layanan Rekomendasi untuk kegiatan statistik yang dilaksanakan oleh OPD terkait agar data yang dihasilkan merupakan data yang berkualitas. Layanan Rekomendasi Statistik maksimal kami layani 20 Hari kerja setelah pengajuan rekomendasi kami terima. Layanan ini akan segera diadakan di *WhatStat*.\n\n\n` +
    `Jika anda sudah menentukan layanan mana yang mau anda gunakan, silahkan ketik "Menu".`,

  // ---------- Rekrutmen Mitra ----------
  REKRUTMEN_INFO:
    "Seputar Rekrutmen Mitra Statistik BPS Kabupaten Majene 2026\n\n" +
    "1. Mitra statistik adalah tenaga kerja yang direkrut untuk menunjang kegiatan sensus/survei baik kegiatan pendataan lapangan maupun pengolahan di Badan Pusat Statistik.\n\n" +
    "2. Tahapan & Jadwal Rekrutmen:\n" +
    "- Registrasi: 11–14 November 2025\n" +
    "- Seleksi Administrasi: 11–17 November 2025\n" +
    "- Seleksi Kompetensi & Wawancara: 18–26 November 2025\n" +
    "- Seleksi Akhir: 26 November–1 Desember 2025\n" +
    "- Pengumuman: 9 Desember 2025\n\n" +
    "3. Pendaftaran dapat diakses melalui website:\n" +
    "https://mitra.bps.go.id/beranda\n" +
    "(dapat diakses mulai tanggal 11 November 2025)\n\n" +
    "4. Dokumen pendaftaran:\n" +
    "- KTP\n" +
    "- Surat Keterangan Domisili\n" +
    "- Ijazah\n" +
    "- Foto Terbaru\n\n" +
    "*Catatan:* KTP dan Surat Keterangan Domisili digabung menjadi 1 dokumen.",
  REKRUTMEN_MEKANISME:
    "Mekanisme Pendaftaran\n\n" +
    "Calon Mitra yang *BELUM PERNAH TERDAFTAR* pada aplikasi SOBAT:\n" +
    "• Registrasi dan aktivasi akun melalui https://mitra.bps.go.id\n" +
    "• Melengkapi data profil\n" +
    "• Mendaftar pada kegiatan “Rekrutmen Mitra BPS 2026 - Pendaftaran”\n\n" +
    "Calon Mitra yang *SUDAH TERDAFTAR* pada aplikasi SOBAT:\n" +
    "• Melengkapi data profil\n" +
    "• Mendaftar pada kegiatan “Rekrutmen Mitra BPS 2026 - Pendaftaran”",
  REKRUTMEN_CONNECTING: "Anda akan segera dihubungkan ke petugas.",

  // ---------- Pesan dari petugas ----------
  petugasMenungguData: (namaTamu, namaPetugas) =>
    `Halo ${namaTamu}, saya ${namaPetugas}😄, mohon berkenan untuk menunggu sembari saya mengecek data yang anda butuhkan.`,
  petugasSapa: (namaTamu, namaPetugas) =>
    `Halo ${namaTamu}, saya ${namaPetugas}😄, ada yang bisa kami bantu?.`,
  petugasAkhiri: (namaTamu, namaPetugas) =>
    `Baik ${namaTamu}, Terimakasih sudah menghubungi Whatstat, saya ${namaPetugas} sebagai petugas PST izin mengakhiri sesi ini, terimakasih.🙏🏻`,
};

// ---------- Definisi list message ----------

const menuLayananList = (nama) => ({
  menu: "menu layanan",
  title: "Menu Layanan",
  description: `Halo *${nama}*, Selamat datang di *WhatStat BPS Kabupaten Majene*👋😊, silahkan pilih layanan.`,
  buttonText: "Pilih Menu",
  lists: [
    {
      title: "Konsultasi Statistik",
      description: "Layanan Permintaan Data atau Konsultasi terkait data statistik",
    },
    {
      title: "Pengaduan Terkait Layanan",
      description: "Layanan pengaduan terkait layanan kami",
    },
    {
      title: "Pengaduan Lainnya",
      description: "Layanan pengaduan di luar layanan kami",
    },
    // Aktifkan kembali saat periode rekrutmen mitra:
    // { title: "Rekrutmen Mitra BPS", description: "" },
    { title: "Panduan", description: "" },
    { title: "Lainnya", description: "" },
  ],
  footer: FOOTER,
});

// Deskripsi item berisi "phoneTamu;namaTamu;namaPetugas" supaya saat petugas
// memilih item, webhook tahu tamu mana yang dimaksud.
const menuPetugasList = ({ namaPetugas, layanan, namaTamu, phoneTamu, instansi, detail }) => {
  const ref = `${phoneTamu};${namaTamu};${namaPetugas}`;
  return {
    menu: "menu petugas",
    title: "Menu Petugas",
    description: `Halo ${namaPetugas}, ada tamu dengan jenis layanan "*${layanan}*" nih, namanya *${namaTamu}* dari ${instansi}, detailnya : ${detail}`,
    buttonText: "Pilih Menu",
    lists: [
      { title: "Ok, saya akan respon", description: ref },
      { title: "Akhiri, sesi telah berakhir", description: ref },
    ],
    footer: FOOTER,
  };
};

const hubungkanPetugasList = () => ({
  menu: "Hubungkan ke Petugas",
  title: "Hubungkan ke Petugas",
  description: `Apakah informasi yang kami berikan sudah jelas? Jika belum, silahkan pilih "*Ya*" untuk menghubungkan dengan Petugas kami.`,
  buttonText: "Pilih Menu",
  lists: [
    { title: "Ya", description: "Hubungkan saya dengan Petugas" },
    { title: "Tidak", description: "Informasi sudah jelas, terimakasih" },
  ],
  footer: FOOTER,
});

module.exports = { MESSAGES, menuLayananList, menuPetugasList, hubungkanPetugasList };
