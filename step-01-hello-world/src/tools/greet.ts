import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/server";

const greetInputSchema = z.object({
  name: z.string().trim().min(1).max(80)
});

const greetOutputSchema = z.object({
  greeting: z.string()
});

export function registerGreetTool(server: McpServer): void {
  server.registerTool(
    "greet",
    {
      title: "Greet Someone",
      description: "Returns a friendly greeting for the provided name.",
      inputSchema: greetInputSchema,
      outputSchema: greetOutputSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async ({ name }) => {
      const greeting = `Hello, ${name}! Nice to meet you.`;

      return {
        structuredContent: {
          greeting
        },
        content: [
          {
            type: "text",
            text: greeting
          }
        ]
      };
    }
  );
}
