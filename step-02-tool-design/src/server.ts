import { McpServer } from "@modelcontextprotocol/server";
import { registerListNotesTool } from "./tools/list-notes.js";
import { registerGetNoteTool } from "./tools/get-note.js";
import { registerCreateNoteTool } from "./tools/create-note.js";
import { registerDeleteNoteTool } from "./tools/delete-note.js";

export function createServer(notes: KVNamespace): McpServer {
  const server = new McpServer({
    name: "learn-mcp-step-02",
    version: "1.0.0"
  });

  registerListNotesTool(server, notes);
  registerGetNoteTool(server, notes);
  registerCreateNoteTool(server, notes);
  registerDeleteNoteTool(server, notes);

  return server;
}
