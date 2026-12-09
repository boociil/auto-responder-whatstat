// Layanan 1 — Konsultasi Statistik:
// data diri -> user menulis kebutuhan data -> dihubungkan ke petugas.
const wablas = require("../../wablas.service");
const { MESSAGES } = require("../../../constants/messages");
const { connectToPetugas } = require("../actions");

module.exports = {
  requiresDataDiri: true,

  onDataDiriComplete: ({ phone }) => wablas.sendMessage(phone, MESSAGES.ASK_KEBUTUHAN_DATA),

  onMessage: async (ctx) => {
    const kebutuhan = ctx.text.trim();
    ctx.session.dataYangDibutuhkan = kebutuhan;

    await connectToPetugas(ctx, {
      label: "Konsultasi",
      detail: kebutuhan,
      data: kebutuhan,
      connectingMessage: MESSAGES.KONSULTASI_CONNECTING,
    });
  },
};
