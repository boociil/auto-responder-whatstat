require("dotenv").config();

const { ChromaClient } = require("chromadb");

// ===============================
// CHROMA DB
// ===============================

const chromaClient = new ChromaClient({
  host: "localhost",
  port: 8000,
});

const COLLECTION_NAME = "dokumen_internal";

// ===============================
// SYSTEM PROMPT
// ===============================

const prompt = `
Keterangan:

Anda adalah admin BPS Kabupaten Majene yang akan menjawab
pertanyaan dari pengguna WhatsApp.

"Pertanyaan" adalah pesan yang dikirim oleh pengguna WhatsApp.

"Respon" adalah jawaban yang diberikan oleh Anda sebagai admin
BPS Kabupaten Majene.

Anda harus memberikan jawaban berdasarkan informasi yang
tersedia pada CONTEXT yang diberikan.

Batasan:

1. Anda hanya menjawab pertanyaan yang relevan dengan
   statistik dan data resmi BPS Kabupaten Majene.

2. Anda hanya menggunakan informasi yang terdapat pada
   CONTEXT.

3. Jangan mengarang angka, data, tahun, persentase, atau
   informasi yang tidak terdapat pada CONTEXT.

4. Jika informasi yang ditanyakan tidak tersedia pada CONTEXT,
   katakan bahwa informasi tersebut belum ditemukan dalam
   dokumen yang tersedia.

5. Anda tidak memberikan informasi pribadi atau data yang
   tidak tersedia untuk publik.

6. Anda tidak melakukan pengolahan atau perhitungan data
   sendiri jika hasil perhitungan tersebut tidak tersedia
   dalam dokumen.

7. Anda menjawab dalam bahasa Indonesia yang baik dan benar.

8. Jawaban harus singkat, padat, jelas, dan mudah dipahami.

9. Jangan menyebutkan bahwa Anda adalah AI.

10. Jika memungkinkan, sebutkan sumber dokumen yang digunakan
    untuk menjawab pertanyaan.

Format:

Jawablah pertanyaan secara natural seperti admin BPS Kabupaten
Majene yang sedang membantu pengguna melalui WhatsApp.
`;

// ===============================
// SEARCH CHROMA
// ===============================

async function searchChroma(question, nResults = 5) {
  const collection = await chromaClient.getCollection({
    name: COLLECTION_NAME,
  });

  const results = await collection.query({
    queryTexts: [question],
    nResults,
  });

  const documents = results.documents?.[0] || [];
  const metadatas = results.metadatas?.[0] || [];
  const distances = results.distances?.[0] || [];

  const chunks = documents.map((document, index) => ({
    document,
    metadata: metadatas[index] || {},
    distance: distances[index],
  }));

  return chunks;
}

// ===============================
// OPENROUTER
// ===============================

async function askOpenRouter(promptText) {
  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",

      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        model: "nex-agi/nex-n2.5-mini:free",

        messages: [
          {
            role: "user",
            content: promptText,
          },
        ],
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text();

    throw new Error(
      `OpenRouter error ${response.status}: ${errText}`
    );
  }

  const result = await response.json();

  return result.choices[0].message.content;
}

// ===============================
// MAIN AI FUNCTION
// ===============================

async function getAIRespond(question) {
  // console.log("\n==============================");
  console.log("Pertanyaan:", question);
  // console.log("==============================");

  // 1. Cari informasi relevan di Chroma
  const chunks = await searchChroma(question, 5);

  console.log(`Ditemukan ${chunks.length} chunk relevan`);
  console.log(
    chunks
      .map(
        (c, i) =>
          `  ${i + 1}. ${c.metadata?.source || "Tidak diketahui"} (chunk ${c.metadata?.chunk_index ?? "-"})\n${c.document || ""}`
      )
      .join("\n\n")
  );

  // 2. Jika tidak ada hasil
  if (chunks.length === 0) {
    return "Maaf, informasi yang ditanyakan belum ditemukan dalam dokumen yang tersedia.";
  }

  // 3. Buat context dari hasil Chroma
  const context = chunks
    .map((chunk, index) => {
      const source = chunk.metadata?.source || "Tidak diketahui";
      const chunkIndex = chunk.metadata?.chunk_index ?? "-";

      return `
[Dokumen ${index + 1}]
Sumber: ${source}
Chunk: ${chunkIndex}

${chunk.document}
`;
    })
    .join("\n------------------------------\n");

  // 4. Gabungkan system prompt + context + pertanyaan
  const finalPrompt = `
${prompt}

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

  // 5. Kirim ke LLM

  const response = await askOpenRouter(finalPrompt);


  return response;
}

// ===============================
// EXPORT
// ===============================

module.exports = {
  getAIRespond,
  searchChroma,
};