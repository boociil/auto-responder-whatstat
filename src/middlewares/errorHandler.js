// 404 untuk route yang tidak terdaftar.
function notFound(req, res) {
  res.status(404).json({ error: "Endpoint tidak ditemukan" });
}

// Penanganan error terpusat. Express 5 otomatis meneruskan error dari
// handler async ke sini.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error(`[${req.method} ${req.originalUrl}]`, err);
  res.status(err.status || 500).json({ error: "Terjadi kesalahan" });
}

module.exports = { notFound, errorHandler };
