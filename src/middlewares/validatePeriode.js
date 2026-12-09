const { isValidMonth, isValidYear } = require("../utils/validators");

// Validasi body { tahun: "2025", bulan: "07" } untuk endpoint rekap.
function validatePeriode(req, res, next) {
  const { tahun, bulan } = req.body ?? {};

  if (!tahun || !bulan) {
    return res.status(400).json({ error: "Tahun dan bulan missing" });
  }
  if (!isValidMonth(bulan)) {
    return res.status(400).json({ error: "Bulan tidak valid" });
  }
  if (!isValidYear(tahun)) {
    return res.status(400).json({ error: "Tahun tidak valid" });
  }
  next();
}

module.exports = validatePeriode;
