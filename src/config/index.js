// Semua konfigurasi aplikasi dibaca dari environment variable di satu tempat.
require("dotenv").config();

const config = {
  port: Number(process.env.PORT) || 3000,

  wablas: {
    baseUrl: process.env.WABLAS_BASE_URL || "https://texas.wablas.com",
    token: process.env.WABLAS_TOKEN,
    secret: process.env.WABLAS_SECRET,
  },

  database: {
    url: process.env.DATABASE_URL,
  },

  // Password untuk endpoint rekap (/api/v1/*), dikirim lewat header "x-password"
  rekapPassword: process.env.REKAP_PASSWORD,

  chroma: {
    host: process.env.CHROMA_HOST || "localhost",
    port: Number(process.env.CHROMA_PORT) || 8000,
    collection: process.env.CHROMA_COLLECTION || "dokumen_internal",
  },

  openRouter: {
    apiKey: process.env.OPENROUTER_API_KEY,
    model: process.env.OPENROUTER_MODEL || "nex-agi/nex-n2.5-mini:free",
  },
};

module.exports = config;
