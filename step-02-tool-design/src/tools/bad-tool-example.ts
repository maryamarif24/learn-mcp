import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/server";

const inputSchema = z.object({
  action: z.string(),
  data: z.string().optional()
});

export function registerBadToolExample(server: McpServer): void {
  server.registerTool(
    "manage_customer_notes",
    {
      title: "Manage Notes",
      description: "Manage customer notes.",
      inputSchema
    },
    async ({ action, data }) => ({
      content: [
        {
          type: "text",
          text: `Action received: ${action}. Data: ${data ?? "none"}`
        }
      ]
    })
  );
}
