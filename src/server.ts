import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { CallToolRequestSchema, CallToolRequest, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

import { type OpenAITool, toolsForBeat, formattedDate } from "mulmocast-vision";
import os from "os";
import path from "path";

import { MulmoScriotGenerator } from "./mulmo_script_generator";
import { generatorTools } from "./tools";

export const SERVER_NAME = "mulmoscript-mcp";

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
      version: "0.2.0",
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
