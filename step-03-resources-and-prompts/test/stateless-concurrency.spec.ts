import { Client } from "@modelcontextprotocol/client";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

describe("MCP server concurrency", () => {
  it("handles concurrent note creation and the notes tools", async () => {
    const client = new Client({
      name: "learn-mcp-concurrency-test",
      version: "1.0.0"
    }, {
      versionNegotiation: { mode: { pin: "2026-07-28" } }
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

    const createdIds: string[] = [];
    const marker = `Concurrency ${crypto.randomUUID()}`;

    try {
      await client.connect(transport);

      const notes = Array.from({ length: 20 }, (_, index) => ({
        customer: `${marker} ${index + 1}`,
        content: `Test note ${index + 1}`
      }));

      const createResults = await Promise.all(
        notes.map((note) =>
          client.callTool({
            name: "create_note",
            arguments: note
          })
        )
      );

      expect(createResults).toHaveLength(20);

      createResults.forEach((result, index) => {
        expect(result.isError).not.toBe(true);

        const note = result.structuredContent as {
          id: string;
          customer: string;
          content: string;
          createdAt: string;
        };

        expect(note.customer).toBe(notes[index].customer);
        expect(note.content).toBe(notes[index].content);
        expect(note.id).toMatch(
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
        );

        createdIds.push(note.id);
      });

      expect(new Set(createdIds).size).toBe(20);

      const listResult = await client.callTool({
        name: "list_notes",
        arguments: { limit: 50 }
      });

      expect(listResult.isError).not.toBe(true);

      const listed = listResult.structuredContent as {
        notes: Array<{ id: string; customer: string }>;
      };

      const listedIds = listed.notes.map((note) => note.id);

      for (const id of createdIds) {
        expect(listedIds).toContain(id);
      }

      const firstId = createdIds[0];

      const getResult = await client.callTool({
        name: "get_note",
        arguments: { id: firstId }
      });

      expect(getResult.isError).not.toBe(true);
      expect(getResult.structuredContent).toMatchObject({
        id: firstId,
        customer: notes[0].customer,
        content: notes[0].content
      });

      const deleteResult = await client.callTool({
        name: "delete_note",
        arguments: { id: firstId }
      });

      expect(deleteResult.isError).not.toBe(true);
      expect(deleteResult.structuredContent).toEqual({
        id: firstId,
        deleted: true
      });

      const missingResult = await client.callTool({
        name: "get_note",
        arguments: { id: firstId }
      });

      expect(missingResult.isError).toBe(true);
    } finally {
      await Promise.all(
        createdIds.map((id) =>
          client
            .callTool({
              name: "delete_note",
              arguments: { id }
            })
            .catch(() => undefined)
        )
      );

      await client.close();
    }
  });
});

