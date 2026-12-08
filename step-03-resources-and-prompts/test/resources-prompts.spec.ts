import { Client } from "@modelcontextprotocol/client";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

describe("MCP resources and prompts", () => {
  it("lists and reads note resources and runs the summary prompt", async () => {
    const client = new Client(
      {
        name: "learn-mcp-resources-prompts-test",
        version: "1.0.0"
      },
      {
        versionNegotiation: { mode: { pin: "2026-07-28" } }
      }
    );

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

    let createdId: string | undefined;
    const marker = `Resource Prompt ${crypto.randomUUID()}`;

    try {
      await client.connect(transport);

      const createResult = await client.callTool({
        name: "create_note",
        arguments: {
          customer: marker,
          content: `Follow up with ${marker} about the project proposal.`
        }
      });

      expect(createResult.isError).not.toBe(true);

      const createdNote = createResult.structuredContent as {
        id: string;
        customer: string;
      };

      createdId = createdNote.id;
      expect(createdNote.customer).toBe(marker);

      const resourceList = await client.listResources();
      const resource = resourceList.resources.find(
        (item) => item.uri === `note://${createdId}`
      );

      expect(resource).toBeDefined();

      const resourceResult = await client.readResource({
        uri: `note://${createdId}`
      });

      expect(resourceResult.contents[0]).toMatchObject({
        uri: `note://${createdId}`,
        mimeType: "text/plain"
      });

      expect(
        (resourceResult.contents[0] as { text?: string }).text
      ).toContain(marker);

      const promptList = await client.listPrompts();
      expect(
        promptList.prompts.some(
          (prompt) => prompt.name === "summarize_notes"
        )
      ).toBe(true);

      const promptResult = await client.getPrompt({
        name: "summarize_notes",
        arguments: { tag: marker }
      });

      expect(promptResult.messages.length).toBeGreaterThan(0);

      const promptText = promptResult.messages
        .map((message) =>
          message.content.type === "text" ? message.content.text : ""
        )
        .join("\n");

      expect(promptText).toContain(marker);
      expect(promptText).toContain("project proposal");
    } finally {
      if (createdId) {
        await client.callTool({
          name: "delete_note",
          arguments: { id: createdId }
        }).catch(() => undefined);
      }

      await client.close();
    }
  });
});
