import { fileURLToPath } from "node:url";
import path from "node:path";
import { createJiti } from "jiti";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

// Ensure dotenv and public/ asset lookups resolve to the project root regardless of MCP client cwd.
process.chdir(rootDir);

const jiti = createJiti(rootDir, {
  alias: {
    "@": rootDir,
  },
});

await jiti.import(path.join(__dirname, "mcp-stdio.ts"));
