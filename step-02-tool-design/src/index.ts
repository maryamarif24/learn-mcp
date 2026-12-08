import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server.js";

export default {
  fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext
  ): Promise<Response> {
    const handler = createMcpHandler(
      () => createServer(env.NOTES),
      { route: "/mcp" }
    );

    return handler(request, env, ctx);
  }
};
