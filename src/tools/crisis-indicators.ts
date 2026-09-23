/** @allow
 * 재정위기·주의단체 지정기준 대비 결산 지표 점검 (지방재정법 시행령 제65조의3)
 */
import { z } from "zod";
import { FinanceApiClient } from "../lib/api-client.js";
import { resolveLocalGov } from "../lib/local-gov-codes.js";

export const schema = z.object({
  local_gov: z.string().describe("자치단체명 (예: 광진구, 서울본청)"),
  year: z.string().default("2024").describe("결산 회계연도 (제공 2016~2024 전후)"),
});

export type Input = z.infer<typeof schema>;

type Row = Record<string, unknown>;
type Level = "위기 기준 초과" | "주의 기준 범위" | "주의 기준값 미만";

interface Indicator {
  hub: string;
  label: string;
  basis: string;
  level: (v: number) => Level;
  detail: (r: Row) => string;
}

export function parseRate(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string" || !/^-?\d+(\.\d+)?$/.test(value.trim())) return null;
  return Number(value.trim());
}

const eok = (v: unknown) => `${Math.round(Number(v) / 1e8).toLocaleString("ko-KR")}억원`;

// @allow 지방재정법 시행령(시행 2026.1.2.) 제65조의3 ①·② 각 호. 재정진단 기준(제65조의2②)은 주의 하한과 같아 별도 단계로 두지 않음
const INDICATORS: Indicator[] = [
  {
    hub: "UNIST",
    label: "통합재정수지비율[결산]",
    basis: "제65조의3 ①1(음수·절댓값 30% 초과 위기) · ②1(25% 초과~30% 이하 주의)",
    level: (v) => (v < 0 && -v > 30 ? "위기 기준 초과" : v < 0 && -v > 25 ? "주의 기준 범위" : "주의 기준값 미만"),
    detail: (r) => `세입 ${eok(r.pfa_amt1)} · 지출 ${eok(r.pfa_amt2)} · 순융자 ${eok(r.pfa_amt3)} · 통합재정규모 ${eok(r.pfa_amt4)}`,
  },
  {
    hub: "HEDFC",
    label: "예산대비 채무비율",
    basis: "제65조의3 ①2(40% 초과 위기) · ②2(25% 초과~40% 이하 주의)",
    level: (v) => (v > 40 ? "위기 기준 초과" : v > 25 ? "주의 기준 범위" : "주의 기준값 미만"),
    detail: (r) => `채무잔액 ${eok(r.pfa_amt1)} · 최종예산액 ${eok(r.pfa_amt2)}`,
  },
  {
    hub: "JEDHI",
    label: "지방공기업 부채비율(자본 대비)",
    basis: "제65조의3 ①6(600% 초과 위기) · ②6(400% 초과~600% 이하 주의)",
    level: (v) => (v > 600 ? "위기 기준 초과" : v > 400 ? "주의 기준 범위" : "주의 기준값 미만"),
    detail: (r) => `부채 ${eok(r.pfa_amt1)} · 자산 ${eok(r.pfa_amt2)}`,
  },
];

const UNAVAILABLE = [
  "채무상환비 비율(제65조의3 ①3·②3)",
  "지방세징수액 비율(①4·②4)",
  "금고잔액비율(①5·②5)",
];

const REFORMED_FROM_2026: Record<string, string> = {
  "2818000": "2026.7.1부터 이 코드는 인천서해구(검단구 분리)로 이어져 개편 전 인천서구와 섞입니다.",
  "2811000": "인천중구는 2026.7.1 폐지됐습니다.",
  "2812000": "인천동구는 2026.7.1 폐지됐습니다.",
  "2900000": "광주본청은 2026.7.1 전남광주통합특별시로 통합됐습니다.",
  "4600000": "전남본청은 2026.7.1 전남광주통합특별시로 통합됐습니다.",
};
const INCHEON_NEW_NAMES = new Set(["인천제물포구", "인천영종구", "인천서해구", "인천검단구"]);

export async function handler(api: FinanceApiClient, args: Input) {
  if (args.year !== undefined && !/^\d{4}$/.test(String(args.year))) {
    return { content: [{ type: "text" as const, text: `위기 지표 점검 실패: year는 네 자리 연도여야 합니다(입력: ${args.year}).` }], isError: true };
  }
  let resolved: { code: string; name: string };
  try {
    resolved = resolveLocalGov(args.local_gov);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return { content: [{ type: "text" as const, text: `위기 지표 점검 실패: ${msg}` }], isError: true };
  }

  const year = args.year || "2024";
  const { code, name } = resolved;
  const lines: string[] = [`## 재정위기 지정기준 대비 결산 지표 — ${name} (${year}년)`];

  let skipReason: string | null = null;
  if (INCHEON_NEW_NAMES.has(name)) {
    skipReason = `${name}은 2026.7.1 신설 구라 개편 전 연도 결산이 없습니다. 옛 구의 값을 이 구의 값으로 쓰지 않습니다.`;
  } else if (code === "6100000" && Number(year) < 2026) {
    skipReason = "전남광주본청은 2026.7.1 출범했습니다. 이전 연도는 광주본청(2900000)·전남본청(4600000)으로 조회하십시오.";
  } else if (Number(year) >= 2026 && REFORMED_FROM_2026[code]) {
    skipReason = REFORMED_FROM_2026[code];
  }
  if (skipReason) lines.push("", `> 조회하지 않음: ${skipReason}`);

  const results = skipReason
    ? []
    : await Promise.allSettled(
        INDICATORS.map((ind) => api.callHubApi({ hubCode: ind.hub, fyr: year, laf_cd: code, pIndex: 1, pSize: 1 })),
      );

  let checked = 0;
  const flagged: string[] = [];
  lines.push("", "### 지표별 결과 (지방재정365 결산 공시치)");
  INDICATORS.forEach((ind, i) => {
    const res = results[i];
    if (!res) {
      lines.push(`- ${ind.label}: 조회하지 않음`);
      return;
    }
    if (res.status === "rejected") {
      const reason = res.reason instanceof Error ? res.reason.message : String(res.reason);
      const apiCode = reason.match(/(ERROR|INFO)-\d+/)?.[0];
      lines.push(`- ${ind.label}: 조회 실패 (지방재정365 API 오류${apiCode ? ` ${apiCode}` : ""})`);
      return;
    }
    const r = res.value.row?.[0];
    const v = r ? parseRate(r.rate) : null;
    if (!r || r.laf_cd !== code || v === null) {
      const why = ind.hub === "JEDHI" ? "지방공기업이 없거나 데이터 없음" : "데이터 없음";
      lines.push(`- ${ind.label}: ${year}년 ${why}`);
      return;
    }
    checked++;
    const level = ind.level(v);
    if (level !== "주의 기준값 미만") flagged.push(`${ind.label} ${level}`);
    lines.push(`- ${ind.label}: **${v}%** → ${level}`, `  - ${ind.detail(r)}`, `  - 기준: ${ind.basis}`);
  });

  lines.push("", "### API로 확인할 수 없는 지표", ...UNAVAILABLE.map((u) => `- ${u}: 확인 불가(지방재정365 OpenAPI 해당 허브 없음)`));

  lines.push("", "### 요약");
  const coverage = `${checked}/6 지표 확인, ${6 - checked}개 확인 불가 — 종합 판정 불가`;
  if (flagged.length > 0) {
    lines.push(`- 연 결산치 기준 ${flagged.join(", ")} (${coverage}). 공식 지정 여부와는 별개입니다.`);
  } else {
    lines.push(`- 연 결산치 기준 주의 기준값 미만(${coverage})`);
  }

  lines.push(
    "",
    "### 기준과 주의",
    "- 기준값: 지방재정법 시행령(시행 2026.1.2.) 제65조의3 ①(재정위기단체)·②(재정주의단체). 재정진단 대상 기준(제65조의2②)은 주의 기준 하한과 같습니다.",
    "- 법정 지표는 분기·시점 단위로 산정합니다. 여기 값은 연 결산 공시치라 연중에 기준을 넘었는지는 알 수 없습니다.",
    "- 지정은 행정안전부 재정분석·재정진단을 거쳐 지방재정관리위원회 심의로 합니다. 이 결과는 참고용이며 지정 여부를 뜻하지 않습니다.",
    "- 예산대비 채무비율의 분모는 API 기준 최종예산액입니다. 공기업 부채비율은 자본(자산−부채) 대비라 자본이 작은 단체는 극단값이 나올 수 있어 금액을 함께 봐야 합니다.",
  );

  return { content: [{ type: "text" as const, text: lines.join("\n") }] };
}
