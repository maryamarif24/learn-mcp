import { Client } from "@modelcontextprotocol/client";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

describe("MCP server concurrency", () => {
  it("keeps 20 concurrent greet responses isolated by request", async () => {
    const client = new Client({
      name: "learn-mcp-concurrency-test",
      version: "1.0.0"
    });

    const transport = new StreamableHTTPClientTransport(
      new URL("http://localhost/mcp"),
      {
        fetch: (input, init) => {
          const request = new Request(input, init);
          const headers = new Headers(request.headers);
          headers.set("Host", new URL(request.url).host);

          return SELF.fetch(new Request(request, { headers }));
        }
      }
    );

    try {
      await client.connect(transport);

      const names = Array.from(
        { length: 20 },
        (_, index) => `Concurrent User ${index + 1}`
      );

      const results = await Promise.all(
        names.map((name) =>
          client.callTool({
            name: "greet",
            arguments: { name }
          })
        )
      );

      expect(results).toHaveLength(20);

      results.forEach((result, index) => {
        expect(result.isError).not.toBe(true);
        expect(result.structuredContent).toEqual({
          greeting: `Hello, ${names[index]}! Nice to meet you.`
        });
      });
    } finally {
      await client.close();
    }
  });
});