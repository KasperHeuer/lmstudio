// index.js
import readline from "readline";
import { LMStudioClient } from "@lmstudio/sdk";

const MODEL_NAME = "google/gemma-3-4b@q4_k_m"; // Vervang door jouw model key (of laat leeg om default te gebruiken)

async function main() {
  const client = new LMStudioClient();

  // Optioneel: lijst gedownloade modellen (handig bij debugging)
  // console.log(await client.system.listDownloadedModels());

  console.log("🔁 Model laden... (even geduld)");
  const model = await client.llm.model(MODEL_NAME); // of client.llm.model() als je default wilt
  console.log(`✅ Model geladen: ${MODEL_NAME}`);

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: "\nJij> "
  });

  console.log("Typ je bericht. Typ 'exit' om te stoppen.");
  rl.prompt();

  rl.on("line", async (line) => {
    const message = line.trim();
    if (!message) { rl.prompt(); return; }
    if (message.toLowerCase() === "exit") {
      rl.close();
      return;
    }

    process.stdout.write("Bot> ");

    // Streaming: laat de output incrementieel verschijnen
    try {
      for await (const fragment of model.respond(message)) {
        // fragment.content bevat het nieuwe tekstfragment
        process.stdout.write(fragment.content);
      }
      console.log(""); // newline na volledige antwoord
    } catch (err) {
      console.error("\n[Fout tijdens generatie]", err);
    }

    rl.prompt();
  }).on("close", () => {
    console.log("\nGroetjes 👋");
    process.exit(0);
  });
}

main().catch(err => {
  console.error("Onverwachte fout:", err);
  process.exit(1);
});