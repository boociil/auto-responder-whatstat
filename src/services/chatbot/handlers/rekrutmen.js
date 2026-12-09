// Layanan 6 — Rekrutmen Mitra BPS (menu dinonaktifkan di luar periode rekrutmen):
// info rekrutmen -> tanya "hubungkan ke petugas?" -> Ya: ke petugas, Tidak: selesai.
const wablas = require("../../wablas.service");
const sessions = require("../../session.service");
const { MESSAGES, hubungkanPetugasList } = require("../../../constants/messages");
const { LIST_MENU } = require("../../../constants/layanan");
const { parseListReply } = require("../../../utils/parser");
const { connectToPetugas } = require("../actions");

const sendInfo = async ({ phone, session }) => {
  await wablas.sendMessage(phone, MESSAGES.REKRUTMEN_INFO);
  setTimeout(() => wablas.sendMessage(phone, MESSAGES.REKRUTMEN_MEKANISME), 1000);
  session.infoRekrutmenDiberikan = true;
};

module.exports = {
  requiresDataDiri: false,

  onSelected: sendInfo,

  onMessage: async (ctx) => {
    const { phone, session, pushName, text } = ctx;

    if (!session.infoRekrutmenDiberikan) {
      await sendInfo(ctx);
      return;
    }

    const reply = parseListReply(text);
    if (!reply) {
      await wablas.sendList(phone, hubungkanPetugasList());
      return;
    }
    if (reply.menu !== LIST_MENU.HUBUNGKAN_PETUGAS) return;

    if (reply.title === "ya") {
      await connectToPetugas(ctx, {
        label: "Rekrutmen Mitra Statistik BPS 2026",
        detail: "Mau bicara lebih lanjut tentang rekrutmen mitra statistik BPS 2026",
        data: session.dataYangDibutuhkan,
        connectingMessage: MESSAGES.REKRUTMEN_CONNECTING,
        namaTamu: pushName,
      });
    } else {
      sessions.remove(phone);
    }
  },
};
