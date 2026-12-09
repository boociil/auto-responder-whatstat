// Layanan 2 (Pengaduan Terkait Layanan) & 5 (Pengaduan Lainnya):
// data diri -> user menulis pengaduan -> dicatat ke database -> sesi diakhiri.
const wablas = require("../../wablas.service");
const { MESSAGES } = require("../../../constants/messages");
const { recordLayanan, endChat } = require("../actions");

module.exports = {
  requiresDataDiri: true,

  onDataDiriComplete: ({ phone, session }) =>
    wablas.sendMessage(phone, MESSAGES.askPengaduan(session.namaLengkap)),

  onMessage: async (ctx) => {
    const { session, phone } = ctx;
    session.pengaduan = ctx.text.trim();
    session.dbId = await recordLayanan(ctx, session.pengaduan);

    await wablas.sendMessage(phone, MESSAGES.PENGADUAN_DITERIMA);
    await endChat(phone);
  },
};
