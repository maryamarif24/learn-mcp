import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/server";
import { getNote, listNotes } from "../notes.js";

const argsSchema = z.object({
  tag: z.string().trim().min(1).optional()
});

export function registerSummarizeNotesPrompt(
  server: McpServer,
  notes: KVNamespace
): void {
  server.registerPrompt(
    "summarize_notes",
    {
      title: "Summarize Customer Notes",
      description:
        "Create a concise summary of customer notes. Optionally filter by a keyword matching the customer name or note content.",
      argsSchema
    },
    async ({ tag }) => {
      const result = await listNotes(notes, 1000);
      const allNotes = await Promise.all(
        result.notes.map((summary) => getNote(notes, summary.id))
      );

      const keyword = tag?.toLowerCase();

      const matchingNotes = allNotes.filter((note) => {
        if (!note) return false;
        if (!keyword) return true;

        return (
          note.customer.toLowerCase().includes(keyword) ||
          note.content.toLowerCase().includes(keyword)
        );
      });

      const noteText =
        matchingNotes.length === 0
          ? "No matching customer notes were found."
          : matchingNotes
              .map(
                (note) =>
                  `Customer: ${note!.customer}\nCreated: ${note!.createdAt}\nNote: ${note!.content}`
              )
              .join("\n\n---\n\n");

      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: [
                "Summarize the following customer notes for a manager.",
                "Identify recurring themes, customer concerns, important updates, and suggested follow-up actions.",
                tag ? `Filter keyword: ${tag}` : "Include all available notes.",
                "",
                noteText
              ].join("\n")
            }
          }
        ]
      };
    }
  );
}



