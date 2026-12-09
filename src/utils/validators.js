const isValidEmail = (email) =>
  typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Bulan harus 2 digit: 01 - 12
const isValidMonth = (month) => /^(0[1-9]|1[0-2])$/.test(String(month));

// Tahun harus 4 digit, contoh: 2025
const isValidYear = (year) => /^\d{4}$/.test(String(year));

module.exports = { isValidEmail, isValidMonth, isValidYear };
