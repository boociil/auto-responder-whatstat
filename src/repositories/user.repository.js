const { pool } = require("../config/database");

// Simpan user baru atau perbarui data diri user yang sudah ada (berdasarkan notelp).
const upsertUser = async ({ nama, notelp, namaLengkap, email, instansi }) => {
  const existing = await pool.query(
    'SELECT id FROM "Users" WHERE notelp = $1 LIMIT 1',
    [notelp],
  );
  const now = new Date();

  if (existing.rowCount === 0) {
    await pool.query(
      `INSERT INTO "Users" (nama, notelp, nama_lengkap, email, instansi, newest_time)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [nama, notelp, namaLengkap ?? "", email ?? "", instansi ?? "", now],
    );
    return;
  }

  await pool.query(
    `UPDATE "Users"
     SET nama_lengkap = $1, email = $2, instansi = $3, newest_time = $4
     WHERE id = $5`,
    [namaLengkap ?? "", email ?? "", instansi ?? "", now, existing.rows[0].id],
  );
};

// Pastikan user tercatat tanpa menimpa data diri yang sudah ada.
// Dipanggil saat user pertama kali mengirim pesan di sebuah sesi.
const ensureUser = async ({ nama, notelp }) => {
  const existing = await pool.query(
    'SELECT 1 FROM "Users" WHERE notelp = $1 LIMIT 1',
    [notelp],
  );
  if (existing.rowCount > 0) return;

  await pool.query(
    `INSERT INTO "Users" (nama, notelp, nama_lengkap, email, instansi, newest_time)
     VALUES ($1, $2, '', '', '', $3)`,
    [nama, notelp, new Date()],
  );
};

module.exports = { upsertUser, ensureUser };
