import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server.js";

const handler = createMcpHandler(() => createServer(), {
  route: "/mcp"
});

export default {
  fetch(
    request: Request,
    env: unknown,
    ctx: ExecutionContext
  ): Promise<Response> {
    return handler(request, env, ctx);
  }
};