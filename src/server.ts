import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { CallToolRequestSchema, CallToolRequest, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

import { type OpenAITool, toolsForBeat, formattedDate } from "mulmocast-vision";
import { readFileSync } from "fs";
import os from "os";
import path from "path";

import { MulmoScriotGenerator } from "./mulmo_script_generator";
import { generatorTools } from "./tools";
import { packageVersionFrom } from "./package_version";

export const SERVER_NAME = "mulmoscript-mcp";

// lib/ when built and src/ under ts-node: both sit one level below the package root.
const PACKAGE_JSON_PATH = path.join(__dirname, "..", "package.json");

const readServerVersion = (): string => {
  try {
    return packageVersionFrom(JSON.parse(readFileSync(PACKAGE_JSON_PATH, "utf8")), PACKAGE_JSON_PATH);
  } catch (error) {
    throw new Error(`cannot read the server version from ${PACKAGE_JSON_PATH}`, { cause: error });
  }
};

export const SERVER_VERSION = readServerVersion();

export const openAIToolsToAnthropicTools = (tools: OpenAITool[]) => {
  return {
    tools: tools.map((tool) => {
      const { name, description, parameters } = tool.function;
      return { name, description, inputSchema: parameters };
    }),
  };
};

export const getServer = () => {
  const outputDir = path.join(os.homedir(), "Documents", "mulmocast-script", formattedDate());
  const generator = new MulmoScriotGenerator({ outputDir });

  const server = new Server(
    {
      name: SERVER_NAME,
      version: SERVER_VERSION,
    },
    {
      capabilities: {
        tools: {},
      },
    },
  );

  // List available tools
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return openAIToolsToAnthropicTools([...generatorTools, ...toolsForBeat]);
  });

  // Handle tool calls
  server.setRequestHandler(CallToolRequestSchema, async (request: CallToolRequest) => {
    const { name, arguments: args } = request.params;
    try {
      console.error(name, JSON.stringify(args));
      // MulmoScriotGenerator
      if (name in generator && args) {
        const key = name as keyof typeof generator;
        const method = generator[key];
        if (typeof method === "function") {
          const ret = await method(args as any);
          return {
            content: [
              {
                type: "text",
                text: ret?.text,
              },
            ],
          };
        }
      }
      // mulmo vision
      await generator.callNamedFunction(name, args as any);
      return {
        content: [
          {
            type: "text",
            text: `${name} created successfully`,
          },
        ],
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      return {
        content: [
          {
            type: "text",
            text: `Error: ${errorMessage}`,
          },
        ],
        isError: true,
      };
    }
  });
  return server;
};
