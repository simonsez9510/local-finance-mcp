/**
 * 계약현황 (HUB: WCEGCF, 신 시스템)
 * 필수: smz_ctrt_ymd (계약일자)
 */
import { z } from "zod";
import { FinanceApiClient, formatRows, truncateResponse } from "../lib/api-client.js";
import { findLocalGovCode } from "../lib/local-gov-codes.js";

export const schema = z.object({
  smz_ctrt_ymd: z.string().describe("계약일자 (YYYYMMDD, 예: 20240101) — 신 시스템 필수"),
  local_gov: z.string().optional().describe("자치단체명 — 생략시 전체"),
  page: z.number().default(1).describe("페이지 번호"),
  size: z.number().default(100).describe("페이지당 건수"),
});

export type Input = z.infer<typeof schema>;

export async function handler(api: FinanceApiClient, args: Input) {
  try {
    let lafCd: string | undefined;
    if (args.local_gov) {
      const matches = findLocalGovCode(args.local_gov);
      if (matches.length > 0) lafCd = matches[0].code;
    }

    const result = await api.callHubApi({
      hubCode: "WCEGCF",
      smz_ctrt_ymd: args.smz_ctrt_ymd,
      laf_cd: lafCd,
      pIndex: args.page,
      pSize: args.size,
    });

    const totalCount = result.head?.[0]?.list_total_count || 0;
    const rows = result.row || [];
    const title = `계약현황 ${args.smz_ctrt_ymd}${args.local_gov ? ` - ${args.local_gov}` : ""} (총 ${totalCount}건)`;
    const text = truncateResponse(formatRows(rows as Record<string, unknown>[], title));

    return { content: [{ type: "text" as const, text }] };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return { content: [{ type: "text" as const, text: `계약현황 조회 실패: ${msg}` }], isError: true };
  }
}
