// Langkah pengisian data diri (nama, email, instansi) yang dipakai oleh
// layanan Konsultasi, Pengaduan, dan Lainnya.
const wablas = require("../wablas.service");
const { MESSAGES } = require("../../constants/messages");
const { parseFormDataDiri } = require("../../utils/parser");
const { isValidEmail } = require("../../utils/validators");
const { sendFormDataDiri, saveProfile } = require("./actions");

const isDataDiriLengkap = (session) =>
  Boolean(session.namaLengkap && session.email && session.instansi);

// Proses satu pesan user selama data diri belum lengkap.
// Jika setelah pesan ini data diri menjadi lengkap, simpan profil lalu
// jalankan `onComplete(ctx)` (langkah berikutnya milik layanan).
const handleDataDiri = async (ctx, onComplete) => {
  const { session, phone, text } = ctx;
  const input = text.trim();

  if (!session.namaLengkap) {
    // Langkah 1: user mengirim form "Nama : ...\nEmail : ...\nInstansi : ..."
    const form = parseFormDataDiri(input);
    if (!form.nama) {
      await sendFormDataDiri(phone);
      return;
    }
    session.namaLengkap = form.nama;
    if (form.instansi) session.instansi = form.instansi;
    if (isValidEmail(form.email)) session.email = form.email.toLowerCase();
  } else if (!session.email) {
    // Langkah 2: email di form sebelumnya tidak valid, user mengirim ulang email
    if (isValidEmail(input)) session.email = input.toLowerCase();
  } else if (!session.instansi) {
    // Langkah 3: instansi belum diisi di form
    session.instansi = input;
  }

  if (!session.email) {
    await wablas.sendMessage(phone, MESSAGES.EMAIL_INVALID);
    return;
  }
  if (!session.instansi) {
    await wablas.sendMessage(phone, MESSAGES.ASK_INSTANSI);
    return;
  }

  await saveProfile(ctx);
  await onComplete(ctx);
};

module.exports = { isDataDiriLengkap, handleDataDiri };
