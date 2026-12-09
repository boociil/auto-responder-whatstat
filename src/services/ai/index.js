// Asisten AI berbasis RAG: cari potongan dokumen relevan di ChromaDB,
// lalu minta LLM (via OpenRouter) menjawab hanya berdasarkan konteks tersebut.
//
// Catatan: belum dipakai di alur webhook. Bisa dicoba lewat `npm run ai:ask`.
const { ChromaClient } = require("chromadb");
const config = require("../../config");
const { SYSTEM_PROMPT } = require("./prompt");

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const NOT_FOUND_ANSWER =
  "Maaf, informasi yang ditanyakan belum ditemukan dalam dokumen yang tersedia.";

const chroma = new ChromaClient({ host: config.chroma.host, port: config.chroma.port });

// Cari `nResults` potongan dokumen yang paling mirip dengan pertanyaan.
async function searchChroma(question, nResults = 5) {
  const collection = await chroma.getCollection({ name: config.chroma.collection });
  const results = await collection.query({ queryTexts: [question], nResults });

  const documents = results.documents?.[0] || [];
  const metadatas = results.metadatas?.[0] || [];
  const distances = results.distances?.[0] || [];

  return documents.map((document, i) => ({
    document,
    metadata: metadatas[i] || {},
    distance: distances[i],
  }));
}

async function askOpenRouter(promptText) {
  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.openRouter.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: config.openRouter.model,
      messages: [{ role: "user", content: promptText }],
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenRouter error ${response.status}: ${await response.text()}`);
  }

  const result = await response.json();
  return result.choices[0].message.content;
}

const buildContext = (chunks) =>
  chunks
    .map(
      (chunk, i) => `
[Dokumen ${i + 1}]
Sumber: ${chunk.metadata?.source || "Tidak diketahui"}
Chunk: ${chunk.metadata?.chunk_index ?? "-"}

${chunk.document}
`,
    )
    .join("\n------------------------------\n");

const buildPrompt = (context, question) => `
${SYSTEM_PROMPT}

================================
CONTEXT DARI DATABASE
================================

${context}

================================
PERTANYAAN PENGGUNA
================================

${question}

================================
INSTRUKSI
================================

Jawab pertanyaan pengguna hanya berdasarkan
CONTEXT di atas.

Jika informasi tidak tersedia dalam CONTEXT,
jangan mengarang jawaban.
`;

async function getAIRespond(question) {
  const chunks = await searchChroma(question, 5);
  console.log(`Ditemukan ${chunks.length} chunk relevan untuk: ${question}`);

  if (chunks.length === 0) return NOT_FOUND_ANSWER;

  return askOpenRouter(buildPrompt(buildContext(chunks), question));
}

module.exports = { getAIRespond, searchChroma };
