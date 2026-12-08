Live MCP endpoint: https://learn-mcp-step-03.maryam-learn-mcp.workers.dev/mcp

# Step 03 — Resources and Prompts

## Overview

This step extends the customer-notes MCP server with resources and prompts while keeping the existing CRUD tools.

## Tools, Resources, and Prompts

### Tools — application actions

Tools are model-controlled. The AI can decide when to call them to perform an action.

- `create_note` — creates a customer note.
- `get_note` — retrieves a note by ID.
- `list_notes` — lists customer notes.
- `delete_note` — deletes a note by ID.

These remain tools because they perform operations on the stored data.

### Resources — application data

Resources expose data through URIs. The application or host decides which resource to make available to the model.

- Resource template: `note://{id}`
- `resources/list` — lists available customer-note resources.
- `resources/read` — reads the full content of a note using its URI.

Customer notes are resources because they are data the model can read for context, rather than actions the model performs.

The server also sends `notifications/resources/list_changed` after a note is created or deleted.

### Prompts — reusable user workflows

The `summarize_notes` prompt creates a reusable instruction for summarizing customer notes.

It accepts an optional `tag` argument. In this implementation, the value works as a keyword filter matching the customer name or note content.

Prompts are user-controlled: the user selects a prepared prompt when they want to run that workflow.

## Why prompts are less common today

Prompts are useful for reusable workflows, but many AI clients now let users write instructions directly or save their own workflows. This can make server-provided prompts less visible or less frequently used.

In Step 10, skills provide another approach. A skill can provide reusable instructions and supporting files that an AI can load when relevant.

### Prompts vs. Skills

- **Who chooses:** A user explicitly selects a prompt. An AI can identify and use a relevant skill.
- **When loaded:** A prompt is requested when the user selects it. A skill can be loaded when its description matches the task.
- **Why skills can work better across clients:** Skills package instructions and supporting resources in a reusable format, although client support and behavior can vary.

## Testing

- TypeScript typecheck passed.
- `resources-prompts.spec.ts` passed.
- `stateless-concurrency.spec.ts` passed.
- MCP Inspector connected to the deployed Worker.
- Created and read a customer-note resource successfully.
- Ran the `summarize_notes` prompt successfully.
- Observed `notifications/resources/list_changed` after creating a note in MCP Inspector.

Claude and ChatGPT client behavior should be tested separately. MCP Inspector was used to verify resources, prompts, and notifications.

## Reflection

- **What I learned:** To create MCP and test it.
- **What was difficult and how I overcame it:** PowerShell commands were confusing.
- **What I want to learn next:** More about MCP.
## Reflection

- **What I learned:** I learned how to extend an MCP server beyond tools by implementing resources and prompts, connecting resources to URI templates, and testing MCP capabilities through automated tests and MCP Inspector.

- **What was challenging and how I overcame it:** Understanding the PowerShell workflow and integrating the MCP SDK APIs were challenging. I overcame this by breaking the implementation into smaller steps, inspecting SDK types and errors, using targeted PowerShell commands, and validating each feature through typechecking and tests.

- **What I want to learn next:** I want to deepen my understanding of MCP architecture, including advanced resource subscriptions, notifications, transport behavior, authentication, and building reliable MCP integrations that work across different AI clients.
