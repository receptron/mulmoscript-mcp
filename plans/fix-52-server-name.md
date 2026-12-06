# Fix #52: the server identifies itself as mcp-web-crawler

## Problem

`src/index.ts` created the MCP server with `name: "mcp-web-crawler"` and logged
`mcp-web-crawler MCP Server running on stdio`, a name left over from another project. Clients saw it
as `serverInfo.name` in the `initialize` result.

## Fix

- `SERVER_NAME = "mulmoscript-mcp"` (the package name), used by the `initialize` answer and the log.
- `getServer` and `openAIToolsToAnthropicTools` move to `src/server.ts`, so a test can build the
  server without starting stdio. `src/index.ts` keeps only the start-up, and re-exports both names
  because the package entry point exported them before.

## Tests

`tests/test_server.ts` connects a client over the SDK's in-memory transport and checks the name it
is told, and that it can list the tools; `SERVER_NAME` is checked against `package.json`'s name.
