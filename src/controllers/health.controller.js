// GET / — cek apakah server berjalan.
const check = (req, res) => {
  res.send("Hallo");
};

module.exports = { check };
