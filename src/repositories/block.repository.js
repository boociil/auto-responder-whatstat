const { pool } = require("../config/database");

// Daftar tanggal yang diblokir (hari libur / tidak ada pengumuman).
const getBlockedDates = async () => {
  const result = await pool.query('SELECT tanggal FROM "public"."Block"');
  return result.rows.map((row) => row.tanggal);
};

// true jika tanggal (format YYYY-MM-DD) termasuk tanggal yang diblokir.
const isDateBlocked = async (tanggal) => {
  const result = await pool.query(
    'SELECT 1 FROM "public"."Block" WHERE tanggal = $1 LIMIT 1',
    [tanggal],
  );
  return result.rowCount > 0;
};

module.exports = { getBlockedDates, isDateBlocked };
