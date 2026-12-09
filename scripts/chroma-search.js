// Cari potongan dokumen yang paling mirip dengan sebuah pertanyaan.
// Pemakaian: npm run chroma:search -- "pertanyaan kamu"
const { searchChroma } = require("../src/services/ai");

async function main(query) {
  console.log(`\n🔎 Mencari: "${query}"\n`);
  const results = await searchChroma(query, 5);

  results.forEach(({ document, metadata, distance }, i) => {
    console.log(`========== HASIL ${i + 1} ==========`);
    console.log("Source:", metadata.source);
    console.log("Chunk:", metadata.chunk_index);
    if (distance !== undefined) console.log("Distance:", distance);
    console.log("\n", document, "\n");
  });
}

const query = process.argv.slice(2).join(" ");
if (!query) {
  console.error('Cara pakai: npm run chroma:search -- "pertanyaan kamu"');
  process.exit(1);
}

main(query).catch((err) => {
  console.error(err);
  process.exit(1);
});
