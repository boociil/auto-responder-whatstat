// Indexing PDF ke ChromaDB: baca PDF -> pecah jadi chunk -> simpan (embedding) ke collection.
// Pemakaian: npm run chroma:ingest -- pdf/nama-file.pdf
const fs = require("fs");
const path = require("path");
const pdfParse = require("pdf-parse");
const { ChromaClient } = require("chromadb");
const { DefaultEmbeddingFunction } = require("@chroma-core/default-embed");
const config = require("../src/config");

const CHUNK_SIZE = 800;
const CHUNK_OVERLAP = 100;
const BATCH_SIZE = 10; // diproses per batch supaya RAM/CPU tidak langsung penuh

const client = new ChromaClient({ host: config.chroma.host, port: config.chroma.port });

async function readPdf(filePath) {
  const data = await pdfParse(fs.readFileSync(filePath));
  return data.text;
}

function chunkText(text, chunkSize = CHUNK_SIZE, overlap = CHUNK_OVERLAP) {
  const cleaned = text.replace(/\s+/g, " ").trim();
  const chunks = [];
  for (let start = 0; start < cleaned.length; start += chunkSize - overlap) {
    chunks.push(cleaned.slice(start, start + chunkSize));
  }
  return chunks;
}

async function indexPdf(filePath) {
  const fileName = path.basename(filePath);
  console.log(`Membaca ${fileName}...`);

  const chunks = chunkText(await readPdf(filePath));
  console.log(`Terpecah jadi ${chunks.length} chunk`);

  const collection = await client.getOrCreateCollection({
    name: config.chroma.collection,
    embeddingFunction: new DefaultEmbeddingFunction(),
  });

  for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
    const batch = chunks.slice(i, i + BATCH_SIZE);
    console.log(`Embedding chunk ${i + 1}-${i + batch.length} / ${chunks.length}`);

    await collection.add({
      ids: batch.map((_, j) => `${fileName}_chunk_${i + j}`),
      documents: batch,
      metadatas: batch.map((_, j) => ({ source: fileName, chunk_index: i + j })),
    });
  }

  console.log(`✓ ${fileName} berhasil diindeks (${chunks.length} chunk)`);
}

const filePath = process.argv[2];
if (!filePath) {
  console.error("Cara pakai: npm run chroma:ingest -- <path-ke-pdf>");
  process.exit(1);
}

indexPdf(filePath).catch((err) => {
  console.error("Gagal indexing:", err);
  process.exit(1);
});
