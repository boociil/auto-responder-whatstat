// Aksi-aksi yang dipakai bersama oleh beberapa handler layanan.
const wablas = require("../wablas.service");
const sessions = require("../session.service");
const petugasService = require("../petugas.service");
const layananRepo = require("../../repositories/layanan.repository");
const userRepo = require("../../repositories/user.repository");
const { MESSAGES } = require("../../constants/messages");

// Jalankan operasi database tanpa menghentikan alur chat jika gagal.
const safeDb = async (label, fn) => {
  try {
    return await fn();
  } catch (err) {
    console.error(`DB error (${label}):`, err.message);
    return undefined;
  }
};

// Kirim pesan penutup dan hapus sesi user.
const endChat = async (phone) => {
  await wablas.sendMessage(phone, MESSAGES.END);
  sessions.remove(phone);
};

const sendFormDataDiri = async (phone) => {
  await wablas.sendMessage(phone, MESSAGES.FORM_INTRO);
  await wablas.sendMessage(phone, MESSAGES.FORM_TEMPLATE);
};

// Simpan data diri lengkap user ke tabel "Users".
const saveProfile = ({ session, phone, pushName }) =>
  safeDb("upsertUser", () =>
    userRepo.upsertUser({
      nama: pushName,
      notelp: phone,
      namaLengkap: session.namaLengkap,
      email: session.email,
      instansi: session.instansi,
    }),
  );

// Catat layanan ke database, mengembalikan id "DataLayanan".
const recordLayanan = ({ session, phone }, data) =>
  safeDb("createDataLayanan", () =>
    layananRepo.createDataLayanan({ layanan: session.layanan, data, notelp: phone }),
  );

// Hubungkan user ke petugas: mulai mode CS (pesan berikutnya dicatat sebagai chat),
// kabari user, kirim notifikasi ke petugas, dan catat layanan ke database.
const connectToPetugas = async (ctx, { label, detail, data, connectingMessage, namaTamu }) => {
  const { session, phone } = ctx;

  session.isCS = true;
  session.chat = [];

  await wablas.sendMessage(phone, connectingMessage);
  await petugasService.notify({
    namaTamu: namaTamu ?? session.namaLengkap,
    instansi: session.instansi,
    layanan: label,
    detail,
    phoneTamu: phone,
  });
  session.dbId = await recordLayanan(ctx, data);
};

module.exports = {
  safeDb,
  endChat,
  sendFormDataDiri,
  saveProfile,
  recordLayanan,
  connectToPetugas,
};
