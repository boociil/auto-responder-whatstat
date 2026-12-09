// Inti alur chatbot WhatStat. Menerima satu pesan masuk dari webhook Wablas
// dan meneruskannya ke handler yang sesuai:
//
//   1. Pesan dari nomor bot sendiri / grup / user yang sedang dilayani petugas
//      -> hanya dicatat sebagai riwayat chat.
//   2. Balasan "Menu Petugas" dari petugas -> petugas.handler.
//   3. User baru -> kirim menu layanan.
//   4. User belum memilih layanan -> proses pilihan menu.
//   5. User sudah memilih layanan -> handler layanan (data diri, lalu isi layanan).
const wablas = require("../wablas.service");
const sessions = require("../session.service");
const petugasService = require("../petugas.service");
const userRepo = require("../../repositories/user.repository");
const layananRepo = require("../../repositories/layanan.repository");
const handlePetugasReply = require("./petugas.handler");
const layananHandlers = require("./handlers");
const { handleDataDiri, isDataDiriLengkap } = require("./dataDiri");
const { endChat, safeDb, sendFormDataDiri } = require("./actions");
const { parseListReply } = require("../../utils/parser");
const { LAYANAN, MENU_TITLE_TO_LAYANAN, LIST_MENU } = require("../../constants/layanan");
const { MESSAGES, menuLayananList } = require("../../constants/messages");

// Kalimat penutup yang diketik petugas untuk mengakhiri sesi.
const END_CHAT_TRIGGER = "terimakasih sudah";

// (1) Catat percakapan selama user dilayani petugas.
const handlePassiveMessage = async ({ phone, text, isFromMe, isGroup, session }) => {
  if (session?.isCS) {
    session.chat.push(`${isFromMe ? "whatstat : " : "client : "}${text} `);
  }

  if (!isGroup && text.toLowerCase().includes(END_CHAT_TRIGGER)) {
    if (session?.dbId) {
      await safeDb("saveChat", () => layananRepo.saveChat(session.dbId, JSON.stringify(session.chat)));
    }
    await endChat(phone);
  }
};

// (3) User pertama kali menghubungi: kirim menu dan buat sesi.
const startSession = async ({ phone, pushName }) => {
  sessions.create(phone, pushName);
  await wablas.sendList(phone, menuLayananList(pushName));
  await safeDb("ensureUser", () => userRepo.ensureUser({ nama: pushName, notelp: phone }));
};

// (4) User memilih layanan dari "Menu Layanan".
const handleMenuSelection = async (ctx) => {
  const reply = parseListReply(ctx.text);
  if (!reply || reply.menu !== LIST_MENU.LAYANAN) return;

  const layanan = MENU_TITLE_TO_LAYANAN[reply.title];
  if (!layanan) return;

  const { session, phone, pushName } = ctx;
  session.layanan = layanan;

  if (layanan === LAYANAN.PANDUAN) {
    await wablas.sendMessage(phone, MESSAGES.panduan(pushName));
    sessions.remove(phone);
    return;
  }

  const handler = layananHandlers[layanan];
  if (handler.requiresDataDiri) {
    await sendFormDataDiri(phone);
  } else {
    await handler.onSelected(ctx);
  }
};

// (5) User sudah memilih layanan.
const handleLayananMessage = async (ctx) => {
  const handler = layananHandlers[ctx.session.layanan];

  if (handler.requiresDataDiri && !isDataDiriLengkap(ctx.session)) {
    await handleDataDiri(ctx, handler.onDataDiriComplete);
    return;
  }
  await handler.onMessage(ctx);
};

// Payload webhook Wablas: { phone, message, isFromMe, pushName, isGroup, ... }
const handleIncomingMessage = async ({ phone, message, isFromMe, pushName, isGroup }) => {
  if (!phone || typeof message !== "string" || !message) return;

  const session = sessions.get(phone);
  const ctx = { phone, text: message, isFromMe, isGroup, pushName, session };

  if (isFromMe || isGroup || session?.isCS) {
    await handlePassiveMessage(ctx);
    return;
  }

  if (petugasService.findByPhone(phone)) {
    const handled = await handlePetugasReply(ctx);
    if (handled) return;
  }

  if (!session) {
    await startSession(ctx);
  } else if (!session.layanan) {
    await handleMenuSelection(ctx);
  } else {
    await handleLayananMessage(ctx);
  }
};

module.exports = { handleIncomingMessage };
