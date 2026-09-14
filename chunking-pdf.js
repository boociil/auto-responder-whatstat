const fs = require("fs");
const pdfParse = require("pdf-parse");

const { ChromaClient } = require("chromadb");
const { DefaultEmbeddingFunction } = require("@chroma-core/default-embed");

const client = new ChromaClient({
  host: "localhost",
  port: 8000,
});

const embedder = new DefaultEmbeddingFunction();

// Baca file PDF dan ekstrak teks
async function readPdf(filePath) {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
}

// Memecah Teks menjadi chunk
function chunkText(text, chunkSize = 800, overlap = 100) {

    const cleaned = text.replace(/\s+/g, " ").trim();

    const chunks = [];
    let start = 0;
    while (start < cleaned.length) {
        const end = start + chunkSize;
        chunks.push(cleaned.slice(start, end));
        start += chunkSize - overlap;
    }
    return chunks;
}

// Menyimpan chunk ke ChromaDB
async function indexPdf(filePath) {
  const fileName = filePath.split("/").pop();

  console.log(`Membaca ${fileName}...`);

  const text = await readPdf(filePath);
  const chunks = chunkText(text);

  console.log(`Terpecah jadi ${chunks.length} chunk`);

  // Ambil atau buat collection
  const collection = await client.getOrCreateCollection({
    name: "dokumen_internal",
    embeddingFunction: embedder,
  });

  // Proses secara batch supaya RAM/CPU tidak langsung penuh
  const BATCH_SIZE = 10;

  for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
    const batch = chunks.slice(i, i + BATCH_SIZE);

    const ids = batch.map(
      (_, j) => `${fileName}_chunk_${i + j}`
    );

    const metadatas = batch.map((_, j) => ({
      source: fileName,
      chunk_index: i + j,
    }));

    console.log(
      `Embedding chunk ${i + 1}-${Math.min(
        i + BATCH_SIZE,
        chunks.length
      )} / ${chunks.length}`
    );

    await collection.add({
      ids,
      documents: batch,
      metadatas,
    });
  }

  console.log(
    `✓ ${fileName} berhasil diindeks (${chunks.length} chunk)`
  );
}

const filePath = process.argv[2];
 
if (!filePath) {
  console.error("Cara pakai: node ingest-pdf.js <path-ke-pdf>");
  process.exit(1);
}
 
indexPdf(filePath).catch((err) => {
  console.error("Gagal indexing:", err);
  process.exit(1);
});
