# Fix #55: serverInfo.version is a literal

## Problem

`src/server.ts` passed `version: "0.2.0"` to the MCP `Server`, a second place to bump on every
release. #54 added a test that catches drift, but the literal still had to be edited by hand.

## Fix

- `packageVersionFrom(json, source)` (`src/package_version.ts`, pure): the `version` of a parsed
  package.json, or an error naming `source` when the input is not an object or the version is not a
  non-empty string.
- `getServer()` reads `../package.json` relative to `__dirname` (`lib/` when built, `src/` under
  ts-node — both one level below the root) and passes the result as the server's version. A read or
  parse failure is rethrown naming the path, with the original as `cause`. Reading it in
  `getServer()` rather than at module load lets the failure reach `main()`'s handler.
- `tsconfig.json` adds `es2022.error` to `lib` for `Error`'s `cause` option, which the lint rule
  `preserve-caught-error` asks for; the target stays es2021.

## Tests

`tests/test_package_version.ts` covers the pure function in both directions; `tests/test_server.ts`
still checks that a client is told `package.json`'s version.
