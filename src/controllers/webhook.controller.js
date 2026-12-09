const chatbot = require("../services/chatbot");
const sessions = require("../services/session.service");

// POST /webhook — dipanggil Wablas setiap ada pesan masuk.
const receive = async (req, res) => {
  const { phone, isFromMe, isGroup } = req.body ?? {};
  console.log(
    `[webhook] ${new Date().toISOString()} phone=${phone} isFromMe=${isFromMe} isGroup=${isGroup}`,
  );

  await chatbot.handleIncomingMessage(req.body ?? {});

  if (process.env.NODE_ENV !== "production") {
    console.log("Sesi aktif:", JSON.stringify(sessions.all(), null, 2));
  }

  // Wablas wajib menerima respon 200
  res.sendStatus(200);
};

module.exports = { receive };
