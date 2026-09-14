const { ChromaClient } = require("chromadb");

const client = new ChromaClient({
  host: "localhost",
  port: 8000,
});

async function reset() {
  try {
    await client.deleteCollection({
      name: "dokumen_internal",
    });

    console.log("✓ Collection dokumen_internal berhasil dihapus");

    await client.getOrCreateCollection({
      name: "dokumen_internal",
    });

    console.log("✓ Collection dokumen_internal dibuat kembali");
  } catch (error) {
    console.error("Gagal:", error);
  }
}

reset();