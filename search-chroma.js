const { ChromaClient } = require("chromadb");

const client = new ChromaClient({
  host: "localhost",
  port: 8000,
});

async function search(query) {
  const collection = await client.getCollection({
    name: "dokumen_internal",
  });

  console.log(`\n🔎 Mencari: "${query}"\n`);

  const results = await collection.query({
    queryTexts: [query],
    nResults: 5,
  });

  const documents = results.documents[0];
  const metadatas = results.metadatas[0];
  const distances = results.distances?.[0];

  for (let i = 0; i < documents.length; i++) {
    console.log(`========== HASIL ${i + 1} ==========`);

    console.log("Source:", metadatas[i].source);
    console.log("Chunk:", metadatas[i].chunk_index);

    if (distances) {
      console.log("Distance:", distances[i]);
    }

    console.log("\n", documents[i]);
    console.log();
  }
}

const query = process.argv.slice(2).join(" ");

if (!query) {
  console.error(
    'Cara pakai: node search-chroma.js "pertanyaan kamu"'
  );
  process.exit(1);
}

search(query).catch(console.error);