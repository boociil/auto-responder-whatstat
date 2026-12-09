// Wrapper API Wablas (WhatsApp gateway). Semua pengiriman pesan lewat sini.
const axios = require("axios");
const config = require("../config");

const http = axios.create({
  baseURL: config.wablas.baseUrl,
  headers: {
    "Content-Type": "application/json",
    Authorization: `${config.wablas.token}.${config.wablas.secret}`,
  },
});

const logError = (label, error) =>
  console.error(`${label}:`, error.response?.data || error.message);

// Kirim pesan teks biasa. Error hanya di-log agar alur chat tidak terhenti.
const sendMessage = async (phone, message) => {
  try {
    await http.post("/api/v2/send-message", {
      data: [{ phone, message, secret: false, priority: true }],
    });
  } catch (error) {
    logError("Gagal kirim pesan", error);
  }
};

// Kirim list message (menu pilihan). `list` berisi { menu, title, description,
// buttonText, lists, footer } — lihat constants/messages.js.
const sendList = async (phone, list) => {
  try {
    await http.post("/api/v2/send-list", {
      data: [{ phone, messageType: "list", message: list }],
    });
  } catch (error) {
    logError("Gagal kirim list message", error);
  }
};

module.exports = { sendMessage, sendList };
