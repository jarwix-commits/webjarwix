import "dotenv/config";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createJarwixMcpServer } from "../lib/mcp/server";

async function main() {
  const server = createJarwixMcpServer({
    actor: "mcp-stdio",
    onRevalidate: async (paths) => {
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
      const apiKey = process.env.MCP_API_KEY?.trim();
      if (!siteUrl || !apiKey) return;

      try {
        await fetch(`${siteUrl}/api/revalidate`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({ paths }),
        });
      } catch (err) {
        console.error("[mcp-stdio/revalidate]", err);
      }
    },
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("[mcp-stdio/fatal]", err);
  process.exit(1);
});
