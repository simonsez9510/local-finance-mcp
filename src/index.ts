#!/usr/bin/env node
/**
 * 지방재정365 MCP Server
 *
 * 지방재정365 Open API를 MCP 프로토콜로 제공합니다.
 * 10개 재정 API + 1개 유틸리티 도구
 *
 * 인증키는 src/lib/api-keys.ts에 API별로 내장되어 있습니다.
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { FinanceApiClient } from "./lib/api-client.js";
import { registerTools } from "./tool-registry.js";

const VERSION = "1.0.0";

const apiClient = new FinanceApiClient();

function createServer(): Server {
  const server = new Server(
    { name: "local-finance", version: VERSION },
    { capabilities: { tools: {} } }
  );
  registerTools(server, apiClient);
  return server;
}

async function main() {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(`지방재정365 MCP Server v${VERSION} 시작 (STDIO 모드)`);
}

main().catch((error) => {
  console.error("서버 시작 실패:", error);
  process.exit(1);
});
