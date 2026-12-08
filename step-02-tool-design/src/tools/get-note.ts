import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/server";
import { getNote, InvalidStoredNoteError } from "../notes.js";

const inputSchema = z.object({
  id: z.string().uuid()
});

const outputSchema = z.object({
  id: z.string().uuid(),
  customer: z.string(),
  content: z.string(),
  createdAt: z.string()
});

export function registerGetNoteTool(
  server: McpServer,
  notes: KVNamespace
): void {
  server.registerTool(
    "get_note",
    {
      title: "Get Customer Note",
      description:
        "Retrieves the complete contents of one saved customer note. Requires the note's UUID, which can be obtained using list_notes.",
      inputSchema,
      outputSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async ({ id }) => {
      try {
        const note = await getNote(notes, id);

        if (!note) {
          return {
            content: [
              {
                type: "text",
                text: `No note was found with ID ${id}. Check the ID and try again.`
              }
            ],
            isError: true
          };
        }

        return {
          structuredContent: note,
          content: [
            {
              type: "text",
              text: `Customer: ${note.customer}\nCreated: ${note.createdAt}\nNote: ${note.content}`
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
                  ? "The requested note contains invalid stored data."
                  : "Unable to retrieve this note right now. Please try again."
            }
          ],
          isError: true
        };
      }
    }
  );
}