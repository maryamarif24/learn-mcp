import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/server";
import { deleteNote } from "../notes.js";

const inputSchema = z.object({
  id: z.string().uuid()
});

const outputSchema = z.object({
  id: z.string().uuid(),
  deleted: z.boolean()
});

export function registerDeleteNoteTool(
  server: McpServer,
  notes: KVNamespace
): void {
  server.registerTool(
    "delete_note",
    {
      title: "Delete Customer Note",
      description:
        "Permanently deletes a saved customer note using its UUID. Use list_notes or get_note to identify the correct note before deleting it.",
      inputSchema,
      outputSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async ({ id }) => {
      try {
        const deleted = await deleteNote(notes, id);

        if (!deleted) {
          return {
            content: [
              {
                type: "text",
                text: `No note was found with ID ${id}. Nothing was deleted.`
              }
            ],
            isError: true
          };
        }

        return {
          structuredContent: {
            id,
            deleted: true
          },
          content: [
            {
              type: "text",
              text: `Successfully deleted note ${id}.`
            }
          ]
        };
      } catch {
        return {
          content: [
            {
              type: "text",
              text: "Unable to delete the note right now. Please try again."
            }
          ],
          isError: true
        };
      }
    }
  );
}
