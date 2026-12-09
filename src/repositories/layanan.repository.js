const { pool } = require("../config/database");
const { getRentangBulan } = require("../utils/date");

// Catat satu permintaan layanan, mengembalikan id baris "DataLayanan".
const createDataLayanan = async ({ layanan, data, notelp, time = new Date() }) => {
  const user = await pool.query(
    'SELECT id FROM "Users" WHERE notelp = $1 LIMIT 1',
    [notelp],
  );
  if (user.rowCount === 0) {
    throw new Error(`User dengan notelp ${notelp} tidak ditemukan`);
  }

  const inserted = await pool.query(
    `INSERT INTO "DataLayanan" (user_id, layanan, data, time)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [user.rows[0].id, layanan, data, time],
  );
  return inserted.rows[0].id;
};

// Simpan riwayat chat (JSON string) ke baris "DataLayanan".
const saveChat = async (id, chat) => {
  await pool.query('UPDATE "DataLayanan" SET chat = $1 WHERE id = $2', [chat, id]);
};

// Data layanan WhatStat dalam satu bulan, beserta data user-nya.
const findByPeriode = async (periode) => {
  const { awal, akhir } = getRentangBulan(periode);

  const result = await pool.query(
    `SELECT
       "DataLayanan".id AS data_id,
       "DataLayanan".layanan,
       "DataLayanan".time,
       "DataLayanan".data,
       "DataLayanan".chat,
       "Users".id AS user_id,
       "Users".nama,
       "Users".nama_lengkap,
       "Users".email,
       "Users".instansi
     FROM "DataLayanan"
     JOIN "Users" ON "DataLayanan"."user_id" = "Users".id
     WHERE "DataLayanan".time >= $1 AND "DataLayanan".time < $2`,
    [awal, akhir],
  );

  return result.rows.map((row) => ({
    id: row.data_id,
    layanan: row.layanan,
    time: row.time,
    data: row.data,
    chat: row.chat,
    user: {
      id: row.user_id,
      nama: row.nama,
      namaLengkap: row.nama_lengkap,
      email: row.email,
      instansi: row.instansi,
    },
  }));
};

module.exports = { createDataLayanan, saveChat, findByPeriode };
