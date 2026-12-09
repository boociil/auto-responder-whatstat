// Tanya asisten AI (RAG) lewat terminal.
// Pemakaian: npm run ai:ask            (pertanyaan diketik interaktif)
//            npm run ai:ask -- "pertanyaan kamu"
const readline = require("readline/promises");
const { getAIRespond } = require("../src/services/ai");

async function main() {
  let question = process.argv.slice(2).join(" ");

  if (!question) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    question = await rl.question("Pertanyaan: ");
    rl.close();
  }

  const answer = await getAIRespond(question);
  console.log("\nJawaban:\n" + answer);
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
