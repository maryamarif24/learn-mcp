import { z } from "zod";
import {
  type McpServer,
  type ServerNotifier
} from "@modelcontextprotocol/server";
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
  notes: KVNamespace,
  notifier: ServerNotifier
): void {
  server.registerTool(
    "create_note",
    {
      description: "Create a customer note.",
      inputSchema,
      outputSchema
    },
    async ({ customer, content }) => {
      try {
        const note = await createNote(notes, customer, content);

        notifier.resourcesChanged();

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
