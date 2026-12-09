// Balasan list message dari Wablas berbentuk:
//   "<menu> <~ <judul item> # <deskripsi item>"
// contoh: "menu petugas <~ Ok, saya akan respon # 08123456789;Nama Tamu;Nama Petugas"
const LIST_REPLY_SEPARATOR = "<~";

const isListReply = (message) =>
  typeof message === "string" && message.includes(LIST_REPLY_SEPARATOR);

// Mengembalikan { menu, title, description }. menu & title dibuat huruf kecil
// untuk dibandingkan, description dibiarkan apa adanya (berisi nama/nomor).
// Mengembalikan null jika pesan bukan balasan list.
const parseListReply = (message) => {
  if (!isListReply(message)) return null;

  const [menu, rest = ""] = message.split(LIST_REPLY_SEPARATOR).map((s) => s.trim());
  const [title = "", description = ""] = rest.split("#").map((s) => s.trim());

  return {
    menu: menu.toLowerCase(),
    title: title.toLowerCase(),
    description,
  };
};

// Parsing form data diri:
//   Nama : Budi
//   Email : budi@mail.com
//   Instansi : Dinas X
const parseFormDataDiri = (message) => {
  const result = {};

  message.split("\n").forEach((line) => {
    const [key, ...valueParts] = line.split(":");
    if (!valueParts.length) return;

    const field = key.trim().toLowerCase();
    const value = valueParts.join(":").trim();

    if (field === "nama") result.nama = value;
    else if (field === "email") result.email = value;
    else if (field === "instansi") result.instansi = value;
  });

  return result;
};

module.exports = { isListReply, parseListReply, parseFormDataDiri };
