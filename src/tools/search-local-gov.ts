/**
 * 자치단체코드 검색 (유틸리티 도구, 신 시스템)
 * 로컬 매핑(LOCAL_GOVS)에서 검색
 */
import { z } from "zod";
import { FinanceApiClient, notFound } from "../lib/api-client.js";
import { findLocalGovCode, LOCAL_GOVS } from "../lib/local-gov-codes.js";

export const schema = z.object({
  query: z.string().optional().describe("검색할 자치단체명 (예: 남동구, 인천) — 생략시 광역 본청 목록"),
});

export type Input = z.infer<typeof schema>;

export async function handler(_api: FinanceApiClient, args: Input) {
  try {
    if (!args.query) {
      const headquarters = LOCAL_GOVS.filter((g) => g.name.endsWith("본청"));
      const lines = ["## 광역자치단체 본청 목록", ""];
      for (const h of headquarters) {
        lines.push(`- **${h.name}** (${h.code})${h.note ? ` — ${h.note}` : ""}`);
      }
      lines.push("", "시군구를 검색하려면 자치단체명을 입력하세요 (예: '남동구', '인천 남동구').");
      return { content: [{ type: "text" as const, text: lines.join("\n") }] };
    }

    const results = findLocalGovCode(args.query);
    if (results.length === 0) {
      return notFound(
        `"${args.query}"에 해당하는 자치단체를 찾을 수 없습니다. 다음 시도: 시군구 이름만(예: "남동구") 또는 광역명을 붙여(예: "인천 남동구") 다시 검색하거나, query 없이 불러 광역 본청 목록을 보십시오.`
      );
    }

    const lines = [`## "${args.query}" 검색 결과 (${results.length}건)`, ""];
    for (const r of results) {
      const region = r.region ? ` [${r.region}]` : "";
      lines.push(`- **${r.name}**${region} — 코드: \`${r.code}\`${r.note ? ` — ${r.note}` : ""}`);
    }
    lines.push("", `다음: 재정 도구의 local_gov 인자에 위 **굵은 이름**을 그대로 넣는다(예: local_gov="${results[0].name}").`);

    return { content: [{ type: "text" as const, text: lines.join("\n") }] };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return {
      content: [{ type: "text" as const, text: `검색 실패: ${msg}` }],
      isError: true,
    };
  }
}
