const { ChromaClient } = require("chromadb");

async function main() {
  const client = new ChromaClient({
    host: "localhost",
    port: 8000,
  });

  const collection = await client.getCollection({
    name: "dokumen_internal",
  });

  const count = await collection.count();

  console.log("Jumlah dokumen:", count);

  const result = await collection.get({
    limit: 5,
    include: ["documents", "metadatas", "embeddings"],
  });

  console.dir(result, { depth: null });
}

main().catch(console.error);