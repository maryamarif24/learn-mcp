import {
  ResourceTemplate,
  type McpServer
} from "@modelcontextprotocol/server";
import { getNote, listNotes } from "../notes.js";

export function registerNoteResource(
  server: McpServer,
  notes: KVNamespace
): void {
  const template = new ResourceTemplate("note://{id}", {
    list: async () => {
      const result = await listNotes(notes, 1000);

      return {
        resources: result.notes.map((note) => ({
          uri: `note://${note.id}`,
          name: `Customer note: ${note.customer}`,
          description: `Customer note created at ${note.createdAt}`,
          mimeType: "text/plain"
        })),
        ...(result.nextCursor ? { nextCursor: result.nextCursor } : {})
      };
    }
  });

  server.registerResource(
    "customer-note",
    template,
    {
      title: "Customer Note",
      description: "Read the full content of an individual customer note.",
      mimeType: "text/plain"
    },
    async (uri, variables) => {
      const id = String(variables.id);
      const note = await getNote(notes, id);

      if (!note) {
        throw new Error(`No customer note was found with ID ${id}.`);
      }

      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "text/plain",
            text: [
              `Customer: ${note.customer}`,
              `Created: ${note.createdAt}`,
              "",
              note.content
            ].join("\n")
          }
        ]
      };
    }
  );
}
