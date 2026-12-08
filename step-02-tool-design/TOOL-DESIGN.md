# MCP Tool Design Comparison

## Poor design: manage_customer_notes

The example in `src/tools/bad-tool-example.ts` demonstrates a poorly designed tool.

Problems:
- The name does not clearly describe one specific operation.
- The description is vague.
- A generic `action` string does not define valid operations.
- A generic `data` string does not specify the required input structure.
- There is no output schema or structured response.
- There are no tool annotations to communicate read-only or destructive behavior.
- Errors and validation are not handled meaningfully.

## Improved design: Four focused tools

The notes server uses four separate tools:

| Tool | Purpose | Design benefit |
|---|---|---|
| `list_notes` | List customer notes | Supports pagination with a limit and cursor |
| `get_note` | Retrieve one note | Requires a specific UUID |
| `create_note` | Save a customer note | Validates customer name and note content |
| `delete_note` | Delete one note | Requires a specific UUID and is marked destructive |

## Improvements

- **Clear names and descriptions:** Each tool has one understandable purpose.
- **Precise schemas:** Required fields, length limits, UUID validation, and pagination are defined.
- **Structured output:** Successful operations return structured data alongside readable text.
- **Annotations:** Read operations are marked read-only, and deletion is marked destructive.
- **Recoverable errors:** Missing records and storage failures return useful error messages.
- **Stateless design:** Notes are stored in Cloudflare Workers KV rather than relying on Worker memory.

## Conclusion

Four focused tools make it easier for an AI assistant to select the correct operation, provide valid inputs, and understand the result. The deliberately poor example is kept separate and is not registered by the actual MCP server.
