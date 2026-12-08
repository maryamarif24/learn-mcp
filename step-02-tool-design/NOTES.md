https://learn-mcp-step-02.maryam-learn-mcp.workers.dev/mcp

# Step 02 — Tool Design

## Project Overview

Built a stateless MCP server that manages customer notes using Cloudflare Workers and Workers KV.

## MCP Tools

1. `create_note` — Creates a customer note with a generated UUID and timestamp.
2. `get_note` — Retrieves a customer note using its UUID.
3. `list_notes` — Lists customer notes with pagination.
4. `delete_note` — Deletes a customer note using its UUID.

## Tool Design

- Used Zod schemas to validate tool inputs.
- Added structured output and human-readable text responses.
- Added read-only annotations to `list_notes` and `get_note`.
- Added a destructive annotation to `delete_note`.
- Included recoverable errors for missing notes and invalid stored data.
- Used Cloudflare Workers KV with the `NOTES` binding for persistent storage.
- Kept the deliberately bad tool example separate and unregistered.

## Testing

### Automated Tests
- TypeScript typecheck passed.
- Vitest concurrency test passed.

### Claude
- Successfully connected to the deployed MCP server.
- Tested create, get, list, and delete operations.
- Verified empty-list and missing-note responses.

### ChatGPT
- Successfully connected to the deployed MCP server.
- Tested create, get, list, and delete operations.
- Verified empty-list and missing-note responses.

## Deployment

Worker: `learn-mcp-step-02`

MCP endpoint:
https://learn-mcp-step-02.maryam-learn-mcp.workers.dev/mcp

KV binding: `NOTES`

## Screenshots

Evidence is saved in the `step_02_screenshots` folder.

## Reflections

What I learned: Designing clear MCP tools with precise schemas, structured outputs, and annotations.

What challenged me: Understanding how to provide request-specific KV access while keeping the MCP server stateless.

What I would improve: Further testing pagination, error handling, and behavior across distributed KV locations.
