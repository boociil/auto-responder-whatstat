// Menangani pilihan petugas pada list message "Menu Petugas".
// Deskripsi item berisi "phoneTamu;namaTamu;namaPetugas".
const wablas = require("../wablas.service");
const sessions = require("../session.service");
const layananRepo = require("../../repositories/layanan.repository");
const { endChat, safeDb } = require("./actions");
const { parseListReply } = require("../../utils/parser");
const { LAYANAN, LIST_MENU, PETUGAS_ACTION } = require("../../constants/layanan");
const { MESSAGES } = require("../../constants/messages");

// Mengembalikan true jika pesan merupakan balasan "Menu Petugas" (sudah ditangani),
// false jika bukan (pesan diproses seperti pesan user biasa).
const handlePetugasReply = async ({ text }) => {
  const reply = parseListReply(text);
  if (!reply || reply.menu !== LIST_MENU.PETUGAS) return false;

  const [phoneTamu, namaTamu, namaPetugas] = reply.description.split(";").map((s) => s.trim());
  const tamu = sessions.get(phoneTamu);

  if (!tamu) {
    console.warn(`Sesi tamu ${phoneTamu} tidak ditemukan (mungkin sudah berakhir).`);
    return true;
  }

  if (reply.title === PETUGAS_ACTION.RESPON) {
    if (tamu.layanan === LAYANAN.KONSULTASI) {
      await wablas.sendMessage(phoneTamu, MESSAGES.petugasMenungguData(namaTamu, namaPetugas));
    } else if (tamu.layanan === LAYANAN.LAINNYA || tamu.layanan === LAYANAN.REKRUTMEN) {
      await wablas.sendMessage(phoneTamu, MESSAGES.petugasSapa(namaTamu, namaPetugas));
    }
  } else if (reply.title === PETUGAS_ACTION.AKHIRI) {
    if (tamu.dbId) {
      await safeDb("saveChat", () => layananRepo.saveChat(tamu.dbId, JSON.stringify(tamu.chat)));
    }
    await wablas.sendMessage(phoneTamu, MESSAGES.petugasAkhiri(namaTamu, namaPetugas));
    await endChat(phoneTamu);
  }

  return true;
};

module.exports = handlePetugasReply;
