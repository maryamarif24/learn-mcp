import {
  McpServer,
  type ServerNotifier
} from "@modelcontextprotocol/server";

import { registerListNotesTool } from "./tools/list-notes.js";
import { registerGetNoteTool } from "./tools/get-note.js";
import { registerCreateNoteTool } from "./tools/create-note.js";
import { registerDeleteNoteTool } from "./tools/delete-note.js";
import { registerNoteResource } from "./resources/note-resource.js";
import { registerSummarizeNotesPrompt } from "./prompts/summarize-notes.js";

export function createServer(
  notes: KVNamespace,
  notifier: ServerNotifier
): McpServer {
  const server = new McpServer({
    name: "learn-mcp-step-03",
    version: "1.0.0"
  });

  registerListNotesTool(server, notes);
  registerGetNoteTool(server, notes);
  registerCreateNoteTool(server, notes, notifier);
  registerDeleteNoteTool(server, notes, notifier);
  registerNoteResource(server, notes);
  registerSummarizeNotesPrompt(server, notes);

  return server;
}