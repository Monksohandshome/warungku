// Generates the server system prompt by calling library.prompt() on the
// @openuidev/react-lang component library. Run after changing components:
//   npm run generate:prompt
import { mkdirSync, writeFileSync } from "node:fs";
import { warungkuSystemPrompt } from "../src/lib/warungku-library";

mkdirSync("src/generated", { recursive: true });
writeFileSync(
  "src/generated/system-prompt.json",
  JSON.stringify({ systemPrompt: warungkuSystemPrompt() }, null, 2) + "\n",
);
console.log("wrote src/generated/system-prompt.json");
