const { Pool } = require("pg");
const config = require("./index");

const pool = new Pool({
  connectionString: config.database.url,
});

// Tanpa handler ini, error pada koneksi idle akan mematikan proses.
pool.on("error", (err) => {
  console.error("Unexpected database error:", err.message);
});

const testConnection = async () => {
  try {
    const client = await pool.connect();
    client.release();
    console.log("Database connected successfully");
  } catch (err) {
    console.error("Database connection error:", err.message);
  }
};

module.exports = { pool, testConnection };
