/**
 * 지방재정365 MCP 도구 레지스트리
 */
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { FinanceApiClient } from "./lib/api-client.js";

// 도구 임포트
import * as budget from "./tools/budget.js";
import * as revenueExpense from "./tools/revenue-expense.js";
import * as expenseBySector from "./tools/expense-by-sector.js";
import * as expenseByProject from "./tools/expense-by-project.js";
import * as fiscalIndependence from "./tools/fiscal-independence.js";
import * as fiscalAutonomy from "./tools/fiscal-autonomy.js";
import * as fiscalDisclosure from "./tools/fiscal-disclosure.js";
import * as localSubsidy from "./tools/local-subsidy.js";
import * as grantIncentive from "./tools/grant-incentive.js";
import * as contract from "./tools/contract.js";
import * as searchLocalGov from "./tools/search-local-gov.js";
import * as fiscalProfile from "./tools/fiscal-profile.js";
import * as crisisIndicators from "./tools/crisis-indicators.js";

interface ToolDef {
  name: string;
  description: string;
  zod: z.ZodObject<z.ZodRawShape>;
  handler: (api: FinanceApiClient, args: any) => Promise<any>;
}

function baseTypeName(value: z.ZodTypeAny): string | undefined {
  let def = value._def;
  while (def?.typeName === "ZodOptional" || def?.typeName === "ZodDefault") def = def.innerType._def;
  return def?.typeName;
}

function coerceArgs(zodSchema: z.ZodObject<z.ZodRawShape>, args: Record<string, unknown>): Record<string, unknown> {
  const out = { ...args };
  for (const [key, value] of Object.entries(zodSchema.shape)) {
    const v = out[key];
    if (v === null) {
      delete out[key];
      continue;
    }
    const type = baseTypeName(value);
    if (type === "ZodString" && typeof v === "number" && Number.isFinite(v)) out[key] = String(v);
    if (type === "ZodNumber" && typeof v === "string" && /^\d+$/.test(v.trim())) out[key] = Number(v.trim());
  }
  return out;
}

export function parseToolArgs(tool: Pick<ToolDef, "zod">, args: Record<string, unknown>):
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; message: string } {
  const allowed = Object.keys(tool.zod.shape);
  const unknown = Object.keys(args).filter((k) => !allowed.includes(k));
  if (unknown.length > 0) {
    return { ok: false, message:
        allowed.length > 0
          ? `인자 오류 — 알 수 없는 인자: ${unknown.join(", ")} (허용: ${allowed.join(", ")}). 스키마의 인자 이름으로 다시 호출하십시오.`
          : `인자 오류 — 알 수 없는 인자: ${unknown.join(", ")}. 이 도구는 인자를 받지 않으니 인자 없이 다시 호출하십시오.`,
    };
  }
  const parsed = tool.zod.safeParse(coerceArgs(tool.zod, args));
  if (parsed.success) {
    const bad = (["page", "size"] as const).filter((k) => k in parsed.data && !(Number.isInteger(parsed.data[k]) && (parsed.data[k] as number) >= 1));
    if (bad.length === 0) return { ok: true, data: parsed.data };
    return { ok: false, message: `인자 오류 — ${bad.join("·")}는 1 이상의 정수여야 합니다. 스키마의 형식대로 다시 호출하십시오.` };
  }
  const issues = parsed.error.issues.map((i) => `${i.path.join(".") || "(인자)"}: ${i.message}`).join("; ");
  return { ok: false, message: `인자 오류 — ${issues}. 스키마의 형식대로 다시 호출하십시오.` };
}

function zodToJsonSchema(zodSchema: any): Record<string, unknown> {
  // Zod 스키마를 JSON Schema로 간단 변환
  const shape = zodSchema._def?.typeName === "ZodObject" ? zodSchema.shape : {};
  const properties: Record<string, unknown> = {};
  const required: string[] = [];

  for (const [key, value] of Object.entries(shape)) {
    const def = (value as any)._def;
    let prop: Record<string, unknown> = {};

    // 타입 추출
    let innerDef = def;
    let isOptional = false;
    let hasDefault = false;

    if (innerDef?.typeName === "ZodOptional") {
      isOptional = true;
      innerDef = innerDef.innerType._def;
    }
    if (innerDef?.typeName === "ZodDefault") {
      hasDefault = true;
      prop.default = innerDef.defaultValue();
      innerDef = innerDef.innerType._def;
    }

    if (innerDef?.typeName === "ZodString") {
      prop.type = "string";
    } else if (innerDef?.typeName === "ZodNumber") {
      prop.type = "number";
    }

    // 설명 추출
    if (def?.description) {
      prop.description = def.description;
    } else if (innerDef?.description) {
      prop.description = innerDef.description;
    }
    // ZodDefault과 ZodOptional의 description 찾기
    if (!prop.description) {
      const desc = (value as any).description || (value as any)._def?.description;
      if (desc) prop.description = desc;
    }

    properties[key] = prop;

    if (!isOptional && !hasDefault) {
      required.push(key);
    }
  }

  return {
    type: "object",
    properties,
    required: required.length > 0 ? required : undefined,
  };
}

const TOOLS: ToolDef[] = [
  {
    name: "get_budget",
    description: "지자체 예산서 게시 위치 조회 — 예산서가 올라간 지자체 누리집 링크를 돌려준다. 금액은 나오지 않는다 (지방재정365)",
    zod: budget.schema,
    handler: budget.handler,
  },
  {
    name: "get_revenue_expense",
    description: "세입세출현황 게시 위치 조회 — 지자체 누리집의 세입·세출 현황 링크를 돌려준다. 금액은 나오지 않는다 (지방재정365)",
    zod: revenueExpense.schema,
    handler: revenueExpense.handler,
  },
  {
    name: "get_expense_by_sector",
    description: "분야별 세출현황 — 분야(기능)별 세출 결산 비교 (지방재정365)",
    zod: expenseBySector.schema,
    handler: expenseBySector.handler,
  },
  {
    name: "get_expense_by_project",
    description: "세부사업별 세출현황 — 개별 사업 단위 세출 집행 현황 (지방재정365)",
    zod: expenseByProject.schema,
    handler: expenseByProject.handler,
  },
  {
    name: "get_fiscal_independence",
    description: "재정자립도 조회 — 자체수입/예산규모 비율 (지방재정365)",
    zod: fiscalIndependence.schema,
    handler: fiscalIndependence.handler,
  },
  {
    name: "get_fiscal_autonomy",
    description: "재정자주도 조회 — 자주재원/예산규모 비율 (지방재정365)",
    zod: fiscalAutonomy.schema,
    handler: fiscalAutonomy.handler,
  },
  {
    name: "get_fiscal_disclosure",
    description: "재정공시 게시 위치 조회 — 연 2회 재정공시가 올라간 지자체 누리집 링크를 돌려준다. 공시 수치는 나오지 않는다 (지방재정365)",
    zod: fiscalDisclosure.schema,
    handler: fiscalDisclosure.handler,
  },
  {
    name: "get_local_subsidy",
    description: "지방보조금 현황 — 보조금 총액, 비율 (지방재정365)",
    zod: localSubsidy.schema,
    handler: localSubsidy.handler,
  },
  {
    name: "get_grant_incentive",
    description: "지방교부세 인센티브 — 재정 성과 인센티브 현황 (지방재정365)",
    zod: grantIncentive.schema,
    handler: grantIncentive.handler,
  },
  {
    name: "get_contract_status",
    description: "계약현황 조회 — 지자체 일일 계약 정보 (지방재정365)",
    zod: contract.schema,
    handler: contract.handler,
  },
  {
    name: "get_fiscal_profile",
    description: "재정 프로필 — NABO 「2026 대한민국 지방재정」 부록 지표 + 같은 유형 내 순위·평균 + 최신 결산 자립도·자주도 (비교 기준)",
    zod: fiscalProfile.schema,
    handler: fiscalProfile.handler,
  },
  {
    name: "check_fiscal_crisis_indicators",
    description: "재정위기·주의단체 지정기준(지방재정법 시행령 제65조의3) 대비 결산 지표 점검 — 통합재정수지비율·예산대비채무비율·공기업부채비율 3/6 지표, 참고 판정 (지방재정365)",
    zod: crisisIndicators.schema,
    handler: crisisIndicators.handler,
  },
  {
    name: "search_local_gov",
    description: "자치단체코드 검색 — 자치단체명으로 코드 조회 (유틸리티)",
    zod: searchLocalGov.schema,
    handler: searchLocalGov.handler,
  },
];

export function registerTools(server: Server, apiClient: FinanceApiClient): void {
  // 도구 목록 제공
  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: TOOLS.map(t => ({
      name: t.name,
      description: t.description,
      inputSchema: zodToJsonSchema(t.zod),
    })),
  }));

  // 도구 호출 처리
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    const tool = TOOLS.find(t => t.name === name);

    if (!tool) {
      return {
        content: [{ type: "text", text: `알 수 없는 도구: ${name}` }],
        isError: true,
      };
    }

    const parsed = parseToolArgs(tool, (args ?? {}) as Record<string, unknown>);
    if (!parsed.ok) {
      return { content: [{ type: "text", text: parsed.message }], isError: true };
    }
    return tool.handler(apiClient, parsed.data);
  });
}
