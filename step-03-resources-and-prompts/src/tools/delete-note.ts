import { z } from "zod";
import {
  type McpServer,
  type ServerNotifier
} from "@modelcontextprotocol/server";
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
  notes: KVNamespace,
  notifier: ServerNotifier
): void {
  server.registerTool(
    "delete_note",
    {
      description: "Delete a customer note by ID.",
      inputSchema,
      outputSchema
    },
    async ({ id }) => {
      try {
        const deleted = await deleteNote(notes, id);

        if (!deleted) {
          return {
            content: [
              {
                type: "text",
                text: `No customer note was found with ID ${id}.`
              }
            ],
            isError: true
          };
        }

        notifier.resourcesChanged();

        return {
          structuredContent: { id, deleted: true },
          content: [
            {
              type: "text",
              text: `Deleted customer note ${id}.`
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
