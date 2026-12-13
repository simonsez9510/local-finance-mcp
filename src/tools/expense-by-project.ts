/**
 * 세부사업별 세출현황 (HUB: QWGJK, 신 시스템)
 * 필수: fyr, exe_ymd
 */
import { z } from "zod";
import { FinanceApiClient, rowsResult } from "../lib/api-client.js";
import { findLocalGovCode } from "../lib/local-gov-codes.js";

export const schema = z.object({
  year: z.string().describe("회계연도 (예: 2024)"),
  exe_ymd: z.string().describe("집행일자 (YYYYMMDD, 예: 20240331) — 신 시스템 필수"),
  local_gov: z.string().optional().describe("자치단체명 (예: 남동구, 인천남동구) — 생략시 전체"),
  page: z.number().default(1).describe("페이지 번호"),
  size: z.number().default(100).describe("페이지당 건수 (최대 1000)"),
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
      hubCode: "QWGJK",
      fyr: args.year,
      exe_ymd: args.exe_ymd,
      laf_cd: lafCd,
      pIndex: args.page,
      pSize: args.size,
    });

    const totalCount = result.head?.[0]?.list_total_count || 0;
    const rows = result.row || [];
    const title = `세부사업별 세출현황 ${args.year}년${args.local_gov ? ` - ${args.local_gov}` : ""} (총 ${totalCount}건)`;
    return rowsResult({
      hubCode: "QWGJK",
      title,
      rows: rows as Record<string, unknown>[],
      total: Number(totalCount) || 0,
      page: args.page,
      size: args.size,
      retry: "exe_ymd=를 그 회계연도 안의 다른 날짜(예: 그해 12월 31일)로 바꾸거나 year=·local_gov 명칭(search_local_gov로 확인)을 점검하십시오.",
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return { content: [{ type: "text" as const, text: `세부사업별 세출현황 조회 실패: ${msg}` }], isError: true };
  }
}
