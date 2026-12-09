const { pool } = require("../config/database");
const { getRentangBulan } = require("../utils/date");

// Mulai periode ini, jenis evaluasi ke-4 dicatat dengan kode 5 (bukan 4).
const PERIODE_JENIS_BARU = "2026-05";
const jenisKeempat = (periode) => (periode >= PERIODE_JENIS_BARU ? 5 : 4);

// Catat evaluasi SIAKIP untuk sekumpulan username pegawai.
const addEvalSiakip = async (usernames, jenis) => {
  if (!usernames.length) return;

  const placeholders = usernames.map((_, i) => `$${i + 1}`).join(", ");
  const pegawai = await pool.query(
    `SELECT id, username FROM "Pegawai" WHERE username IN (${placeholders})`,
    usernames,
  );
  const idByUsername = Object.fromEntries(pegawai.rows.map((p) => [p.username, p.id]));

  const now = new Date();
  const values = [];
  const rows = [];
  usernames.forEach((username) => {
    const userId = idByUsername[username];
    if (!userId) {
      console.warn(`Pegawai dengan username ${username} tidak ditemukan`);
      return;
    }
    const offset = values.length;
    values.push(userId, jenis, now);
    rows.push(`($${offset + 1}, $${offset + 2}, $${offset + 3})`);
  });

  if (!rows.length) return;

  await pool.query(
    `INSERT INTO "EvalSiakip" ("userId", jenis, tanggal)
     VALUES ${rows.join(", ")}
     ON CONFLICT ("userId", jenis, tanggal) DO NOTHING`,
    values,
  );
};

// Rekap jumlah evaluasi per jenis untuk setiap pegawai dalam satu bulan.
const getRekapEval = async (periode) => {
  const { awal, akhir } = getRentangBulan(periode);

  const pegawai = await pool.query('SELECT id, nama FROM "Pegawai"');
  const evals = await pool.query(
    `SELECT "userId", jenis FROM "EvalSiakip"
     WHERE tanggal >= $1 AND tanggal < $2`,
    [awal, akhir],
  );

  const countsByUser = new Map();
  for (const { userId, jenis } of evals.rows) {
    if (!countsByUser.has(userId)) {
      countsByUser.set(userId, { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });
    }
    countsByUser.get(userId)[jenis] += 1;
  }

  const jenis4 = jenisKeempat(periode);
  return pegawai.rows.map((p) => {
    const counts = countsByUser.get(p.id) || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    return {
      nama: p.nama,
      jenis1: counts[1],
      jenis2: counts[2],
      jenis3: counts[3],
      jenis4: counts[jenis4],
    };
  });
};

// Indikator kinerja Benji per pegawai: 100 - floor(jumlah / 7).
const getIndikatorBenji = async (periode) => {
  const { awal, akhir } = getRentangBulan(periode);

  const result = await pool.query(
    `SELECT p.id, p.nama, COUNT(e.*) AS jumlah
     FROM "Pegawai" p
     LEFT JOIN "EvalSiakip" e
       ON p.id = e."userId"
       AND e.tanggal >= $1
       AND e.tanggal < $2
       AND e.jenis = $3
     GROUP BY p.id, p.nama
     ORDER BY p.nama`,
    [awal, akhir, jenisKeempat(periode)],
  );

  return result.rows.map((row) => {
    const jumlah = parseInt(row.jumlah, 10);
    return {
      id: row.id,
      nama: row.nama,
      jumlah,
      indikator: 100 - Math.floor(jumlah / 7),
    };
  });
};

// Data mentah evaluasi untuk diekspor ke Excel.
// Catatan: mengembalikan objek hasil query pg secara utuh (klien membaca .rows),
// sama seperti perilaku sebelumnya.
const getDataExcel = async (periode) => {
  const { awal, akhir } = getRentangBulan(periode);

  return pool.query(
    `SELECT p.nama, e.jenis, e.tanggal
     FROM "Pegawai" p
     JOIN "EvalSiakip" e
       ON p.id = e."userId"
       AND e.tanggal >= $1
       AND e.tanggal < $2
       AND e.jenis IN (1, 2, 4)
     ORDER BY p.nama`,
    [awal, akhir],
  );
};

module.exports = { addEvalSiakip, getRekapEval, getIndikatorBenji, getDataExcel };
