import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/server";
import { createNote } from "../notes.js";

const inputSchema = z.object({
  customer: z.string().trim().min(1).max(100),
  content: z.string().trim().min(1).max(2000)
});

const outputSchema = z.object({
  id: z.string().uuid(),
  customer: z.string(),
  content: z.string(),
  createdAt: z.string()
});

export function registerCreateNoteTool(
  server: McpServer,
  notes: KVNamespace
): void {
  server.registerTool(
    "create_note",
    {
      title: "Create Customer Note",
      description:
        "Saves a note for a customer. Requires a customer name (1 to 100 characters) and note content (1 to 2000 characters). Returns the new note's UUID and creation date.",
      inputSchema,
      outputSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false
      }
    },
    async ({ customer, content }) => {
      try {
        const note = await createNote(notes, customer, content);

        return {
          structuredContent: note,
          content: [
            {
              type: "text",
              text: `Created a note for ${note.customer}. Note ID: ${note.id}`
            }
          ]
        };
      } catch {
        return {
          content: [
            {
              type: "text",
              text: "Unable to create the note right now. Please try again."
            }
          ],
          isError: true
        };
      }
    }
  );
}
