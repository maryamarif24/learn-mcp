import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/server";
import { InvalidStoredNoteError, listNotes } from "../notes.js";

const inputSchema = z.object({
  limit: z.number().int().min(1).max(50).default(20),
  cursor: z.string().optional()
});

const noteSummarySchema = z.object({
  id: z.string().uuid(),
  customer: z.string(),
  createdAt: z.string()
});

const outputSchema = z.object({
  notes: z.array(noteSummarySchema),
  nextCursor: z.string().optional()
});

export function registerListNotesTool(
  server: McpServer,
  notes: KVNamespace
): void {
  server.registerTool(
    "list_notes",
    {
      title: "List Customer Notes",
      description:
        "Lists saved customer notes, showing each note's ID, customer, and creation date. Use the optional cursor to retrieve the next page. Defaults to 20 notes and allows 1 to 50 per page. KV changes may take time to become visible across locations.",
      inputSchema,
      outputSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async ({ limit, cursor }) => {
      try {
        const result = await listNotes(notes, limit, cursor);

        return {
          structuredContent: result,
          content: [
            {
              type: "text",
              text:
                result.notes.length === 0
                  ? "No customer notes found."
                  : `Found ${result.notes.length} customer note(s):\n${result.notes.map((note) => `ID: ${note.id}\nCustomer: ${note.customer}\nCreated: ${note.createdAt}`).join("\n\n")}${result.nextCursor ? "\nMore notes are available on the next page." : ""}`
            }
          ]
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text:
                error instanceof InvalidStoredNoteError
                  ? "A stored note has invalid metadata. Please check the stored data."
                  : "Unable to list notes right now. Please try again."
            }
          ],
          isError: true
        };
      }
    }
  );
}
