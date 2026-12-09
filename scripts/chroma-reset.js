// Hapus lalu buat ulang collection ChromaDB (semua hasil indexing hilang).
// Pemakaian: npm run chroma:reset
const { ChromaClient } = require("chromadb");
const config = require("../src/config");

async function reset() {
  const client = new ChromaClient({ host: config.chroma.host, port: config.chroma.port });
  const name = config.chroma.collection;

  await client.deleteCollection({ name });
  console.log(`✓ Collection ${name} berhasil dihapus`);

  await client.getOrCreateCollection({ name });
  console.log(`✓ Collection ${name} dibuat kembali`);
}

reset().catch((err) => {
  console.error("Gagal:", err);
  process.exit(1);
});
