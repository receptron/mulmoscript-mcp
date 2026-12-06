import test from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
import path from "node:path";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";

import { SERVER_NAME, getServer } from "../src/server";

const packageName = (): string => {
  const pkg: unknown = JSON.parse(readFileSync(path.join(__dirname, "..", "package.json"), "utf8"));
  assert.ok(typeof pkg === "object" && pkg !== null && "name" in pkg && typeof pkg.name === "string");
  return pkg.name;
};

const connectedClient = async (): Promise<Client> => {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await getServer().connect(serverTransport);
  const client = new Client({ name: "test", version: "0" });
  await client.connect(clientTransport);
  return client;
};

test("the server names itself after this package", () => {
  assert.strictEqual(SERVER_NAME, packageName());
});

test("a client is told that name when it connects", async () => {
  const client = await connectedClient();
  assert.strictEqual(client.getServerVersion()?.name, packageName());
  await client.close();
});

test("a connected client can list the tools", async () => {
  const client = await connectedClient();
  const { tools } = await client.listTools();
  assert.ok(tools.some((tool) => tool.name === "addBeatToMulmoScript"));
  await client.close();
});
