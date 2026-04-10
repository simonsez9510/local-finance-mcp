/**
 * 지방교부세 인센티브현황 (HUB: GRNTINCV)
 * data.go.kr ID: 15057324
 */
import { z } from "zod";
import { FinanceApiClient, formatRows, truncateResponse } from "../lib/api-client.js";
import { findLocalGovCode } from "../lib/local-gov-codes.js";

export const schema = z.object({
  year: z.string().describe("회계연도 (예: 2024, 2012년부터 제공)"),
  local_gov: z.string().optional().describe("자치단체명 — 생략시 전체"),
  page: z.number().default(1).describe("페이지 번호"),
  size: z.number().default(100).describe("페이지당 건수"),
});

export type Input = z.infer<typeof schema>;

export async function handler(api: FinanceApiClient, args: Input) {
  try {
    let sfrndCode: string | undefined;
    if (args.local_gov) {
      const matches = findLocalGovCode(args.local_gov);
      if (matches.length > 0) sfrndCode = matches[0].code;
    }

    const result = await api.callHubApi({
      hubCode: "GRNTINCV",
      accnut_year: args.year,
      sfrnd_code: sfrndCode,
      pIndex: args.page,
      pSize: args.size,
    });

    const totalCount = result.head?.[0]?.list_total_count || 0;
    const rows = result.row || [];
    const title = `지방교부세 인센티브 ${args.year}년${args.local_gov ? ` - ${args.local_gov}` : ""} (총 ${totalCount}건)`;
    const text = truncateResponse(formatRows(rows as Record<string, unknown>[], title));

    return { content: [{ type: "text" as const, text }] };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return { content: [{ type: "text" as const, text: `교부세 인센티브 조회 실패: ${msg}` }], isError: true };
  }
}
