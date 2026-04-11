/**
 * 분야별 세출현황 (HUB: HCFDA, 신 시스템)
 * 필수: fyr, laf_cd, exe_ymd
 */
import { z } from "zod";
import { FinanceApiClient, formatRows, truncateResponse } from "../lib/api-client.js";
import { findLocalGovCode } from "../lib/local-gov-codes.js";

export const schema = z.object({
  year: z.string().describe("회계연도 (예: 2024)"),
  local_gov: z.string().describe("자치단체명 (예: 남동구, 인천남동구) — 신 시스템 필수"),
  exe_ymd: z.string().describe("집행일자 (YYYYMMDD, 예: 20240331) — 신 시스템 필수"),
  page: z.number().default(1).describe("페이지 번호"),
  size: z.number().default(100).describe("페이지당 건수 (최대 1000)"),
});

export type Input = z.infer<typeof schema>;

export async function handler(api: FinanceApiClient, args: Input) {
  try {
    const matches = findLocalGovCode(args.local_gov);
    if (matches.length === 0) {
      throw new Error(`자치단체 코드를 찾을 수 없습니다: ${args.local_gov}`);
    }
    const lafCd = matches[0].code;

    const result = await api.callHubApi({
      hubCode: "HCFDA",
      fyr: args.year,
      laf_cd: lafCd,
      exe_ymd: args.exe_ymd,
      pIndex: args.page,
      pSize: args.size,
    });

    const totalCount = result.head?.[0]?.list_total_count || 0;
    const rows = result.row || [];
    const title = `분야별 세출현황 ${args.year}년${args.local_gov ? ` - ${args.local_gov}` : ""} (총 ${totalCount}건)`;
    const text = truncateResponse(formatRows(rows as Record<string, unknown>[], title));

    return { content: [{ type: "text" as const, text }] };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return { content: [{ type: "text" as const, text: `분야별 세출현황 조회 실패: ${msg}` }], isError: true };
  }
}
