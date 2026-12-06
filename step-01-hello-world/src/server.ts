import { McpServer } from "@modelcontextprotocol/server";
import { registerGreetTool } from "./tools/greet.js";
import { registerGetTimeTool } from "./tools/get-time.js";

export function createServer(): McpServer {
  const server = new McpServer({
    name: "learn-mcp-step-01",
    version: "1.0.0"
  });

  registerGreetTool(server);
  registerGetTimeTool(server);

  return server;
}
