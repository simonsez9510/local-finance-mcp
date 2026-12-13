/**
 * 지방보조금 (HUB: UCMZQA, 신 시스템 - 필수 파라미터 없음)
 */
import { z } from "zod";
import { FinanceApiClient, rowsResult } from "../lib/api-client.js";
import { resolveLocalGov } from "../lib/local-gov-codes.js";

export const schema = z.object({
  year: z.string().optional().describe("회계연도 (예: 2024) — 선택"),
  local_gov: z.string().optional().describe("자치단체명 — 생략시 전체"),
  page: z.number().default(1).describe("페이지 번호"),
  size: z.number().default(100).describe("페이지당 건수"),
});

export type Input = z.infer<typeof schema>;

export async function handler(api: FinanceApiClient, args: Input) {
  try {
    let lafCd: string | undefined;
    if (args.local_gov) {
      const resolved = resolveLocalGov(args.local_gov);
      lafCd = resolved.code;
    }

    const result = await api.callHubApi({
      hubCode: "UCMZQA",
      fyr: args.year,
      laf_cd: lafCd,
      pIndex: args.page,
      pSize: args.size,
    });

    const totalCount = result.head?.[0]?.list_total_count || 0;
    const rows = result.row || [];
    const title = `지방보조금 ${args.year}년${args.local_gov ? ` - ${args.local_gov}` : ""} (총 ${totalCount}건)`;
    return rowsResult({
      hubCode: "UCMZQA",
      title,
      rows: rows as Record<string, unknown>[],
      total: Number(totalCount) || 0,
      page: args.page,
      size: args.size,
      retry: "year=를 다른 회계연도로 바꾸거나(결산 자료는 직전 연도까지인 경우가 많다) local_gov 명칭을 search_local_gov로 확인한 뒤 다시 조회하십시오.",
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return { content: [{ type: "text" as const, text: `지방보조금 조회 실패: ${msg}` }], isError: true };
  }
}
