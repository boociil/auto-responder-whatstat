const config = require("../config");

// Proteksi endpoint rekap: header "x-password" harus sama dengan REKAP_PASSWORD.
function checkAuth(req, res, next) {
  const password = req.headers["x-password"];
  if (!password || !config.rekapPassword || password !== config.rekapPassword) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

// Proteksi webhook: header "authorization" harus sama dengan WABLAS_TOKEN.
// Belum dipasang di route /webhook — aktifkan setelah memastikan Wablas
// mengirim header tersebut (lihat README).
function authWablas(req, res, next) {
  const authorization = req.headers.authorization;
  if (!authorization || authorization !== config.wablas.token) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

module.exports = { checkAuth, authWablas };
