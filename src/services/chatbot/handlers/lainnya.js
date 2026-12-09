// Layanan 4 — Lainnya:
// data diri -> langsung dihubungkan ke petugas.
const { MESSAGES } = require("../../../constants/messages");
const { connectToPetugas } = require("../actions");

module.exports = {
  requiresDataDiri: true,

  onDataDiriComplete: (ctx) =>
    connectToPetugas(ctx, {
      label: "Lainnya",
      detail: "-",
      data: "-",
      connectingMessage: MESSAGES.LAINNYA_CONNECTING,
    }),

  // Setelah terhubung, sesi berstatus CS sehingga pesan berikutnya
  // hanya dicatat sebagai chat dan tidak sampai ke sini.
  onMessage: async () => {},
};
