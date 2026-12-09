// Tampilkan jumlah dokumen dan 5 contoh isi collection ChromaDB.
// Pemakaian: npm run chroma:check
const { ChromaClient } = require("chromadb");
const config = require("../src/config");

async function main() {
  const client = new ChromaClient({ host: config.chroma.host, port: config.chroma.port });
  const collection = await client.getCollection({ name: config.chroma.collection });

  console.log("Jumlah dokumen:", await collection.count());

  const result = await collection.get({
    limit: 5,
    include: ["documents", "metadatas", "embeddings"],
  });
  console.dir(result, { depth: null });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
