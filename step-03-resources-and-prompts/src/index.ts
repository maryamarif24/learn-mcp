import {
  createMcpHandler,
  InMemoryServerEventBus
} from "@modelcontextprotocol/server";
import { createServer } from "./server.js";

const eventBus = new InMemoryServerEventBus();

export default {
  fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname !== "/mcp") {
      return Promise.resolve(new Response("Not Found", { status: 404 }));
    }

    const handler = createMcpHandler(
      () => createServer(env.NOTES, handler.notify),
      {
        bus: eventBus,
        legacy: "reject"
      }
    );

    return handler.fetch(request);
  }
};