// Penyimpanan sesi chat user di memori (hilang saat server restart).
//
// Bentuk sesi:
// {
//   nama, noTelp,                     // dari WhatsApp
//   layanan,                          // kode layanan (constants/layanan.js)
//   namaLengkap, email, instansi,     // dari form data diri
//   dataYangDibutuhkan, pengaduan,    // isi permintaan
//   infoRekrutmenDiberikan,           // khusus layanan rekrutmen
//   isCS, chat, dbId,                 // saat sudah terhubung ke petugas
// }
const sessions = new Map();

const get = (phone) => sessions.get(phone);

const create = (phone, nama) => {
  const session = { nama, noTelp: phone };
  sessions.set(phone, session);
  return session;
};

const remove = (phone) => {
  sessions.delete(phone);
  console.log(`Sesi ${phone} telah dihapus`);
};

const all = () => [...sessions.values()];

module.exports = { get, create, remove, all };
