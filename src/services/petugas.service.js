const daftarPetugas = require("../config/petugas");
const wablas = require("./wablas.service");
const { menuPetugasList } = require("../constants/messages");

const findByPhone = (phone) => daftarPetugas.find((p) => p.phone === phone);

// Petugas yang bertugas dirotasi setiap bulan.
const getPetugasBertugas = (date = new Date()) =>
  daftarPetugas[(date.getMonth() + 1) % daftarPetugas.length];

// Kirim notifikasi (list message "Menu Petugas") ke petugas yang bertugas.
const notify = async ({ namaTamu, instansi, layanan, detail, phoneTamu }) => {
  const petugas = getPetugasBertugas();

  await wablas.sendList(
    petugas.phone,
    menuPetugasList({
      namaPetugas: petugas.nama,
      layanan,
      namaTamu,
      phoneTamu,
      instansi,
      detail,
    }),
  );

  console.log(
    `Notifikasi dikirim ke ${petugas.nama} (${petugas.phone}) untuk layanan ${layanan} dari ${namaTamu} (${instansi}) (${phoneTamu}) dengan detail: ${detail}`,
  );
};

module.exports = { findByPhone, getPetugasBertugas, notify };
