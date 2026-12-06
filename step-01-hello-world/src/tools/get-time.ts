import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/server";

const getTimeInputSchema = z.object({
  timezone: z.string().trim().min(1).max(100).optional()
});

const getTimeOutputSchema = z.object({
  timezone: z.string(),
  isoTime: z.string(),
  localTime: z.string()
});

export function registerGetTimeTool(server: McpServer): void {
  server.registerTool(
    "get_time",
    {
      title: "Get Current Time",
      description:
        "Returns the current date and time in an IANA timezone. Defaults to UTC.",
      inputSchema: getTimeInputSchema,
      outputSchema: getTimeOutputSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false
      }
    },
    async ({ timezone }) => {
      const selectedTimezone = timezone ?? "UTC";

      try {
        const now = new Date();

        const localTime = new Intl.DateTimeFormat("en-US", {
          timeZone: selectedTimezone,
          dateStyle: "full",
          timeStyle: "long"
        }).format(now);

        return {
          structuredContent: {
            timezone: selectedTimezone,
            isoTime: now.toISOString(),
            localTime
          },
          content: [
            {
              type: "text",
              text: `Current time in ${selectedTimezone}: ${localTime}`
            }
          ]
        };
      } catch {
        return {
          content: [
            {
              type: "text",
              text: `Invalid timezone: "${selectedTimezone}". Please provide a valid IANA timezone.`
            }
          ],
          isError: true
        };
      }
    }
  );
}
