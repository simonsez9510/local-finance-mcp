/**
 * 자치단체코드 검색 (유틸리티 도구)
 * API 호출 없이 로컬 코드 매핑으로 검색
 */
import { z } from "zod";
import { FinanceApiClient } from "../lib/api-client.js";
import { findLocalGovCode, getSidoList, getSigunguList } from "../lib/local-gov-codes.js";

export const schema = z.object({
  query: z.string().optional().describe("검색할 자치단체명 (예: 남동구, 인천) — 생략시 시도 목록"),
});

export type Input = z.infer<typeof schema>;

export async function handler(_api: FinanceApiClient, args: Input) {
  try {
    if (!args.query) {
      const sidoList = getSidoList();
      const lines = ["## 시도 목록", ""];
      for (const s of sidoList) {
        lines.push(`- **${s.name}** (${s.code})`);
      }
      lines.push("", "시군구 목록을 보려면 시도명을 입력하세요.");
      return { content: [{ type: "text" as const, text: lines.join("\n") }] };
    }

    // 시도명으로 시군구 목록 조회
    const sidoList = getSidoList();
    const matchedSido = sidoList.find(s =>
      s.name.includes(args.query!) || args.query!.includes(s.name.replace(/특별시|광역시|특별자치시|특별자치도|도$/g, ""))
    );

    if (matchedSido) {
      const sigunguList = getSigunguList(matchedSido.name);
      if (sigunguList.length > 0) {
        const lines = [`## ${matchedSido.name} 시군구 목록`, ""];
        for (const g of sigunguList) {
          lines.push(`- **${g.name}** (${g.code})`);
        }
        return { content: [{ type: "text" as const, text: lines.join("\n") }] };
      }
    }

    // 일반 검색
    const results = findLocalGovCode(args.query);
    if (results.length === 0) {
      return { content: [{ type: "text" as const, text: `"${args.query}"에 해당하는 자치단체를 찾을 수 없습니다.` }] };
    }

    const lines = [`## "${args.query}" 검색 결과`, ""];
    for (const r of results) {
      const parent = r.parent ? ` (${r.parent})` : "";
      lines.push(`- **${r.name}**${parent} — 코드: ${r.code}`);
    }

    return { content: [{ type: "text" as const, text: lines.join("\n") }] };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return { content: [{ type: "text" as const, text: `검색 실패: ${msg}` }], isError: true };
  }
}
