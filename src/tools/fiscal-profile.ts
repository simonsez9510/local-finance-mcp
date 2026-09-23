/** @allow
 * 재정 프로필 — NABO 「2026 대한민국 지방재정」 기준선 + 최신 결산 자립도·자주도
 */
import { z } from "zod";
import { FinanceApiClient } from "../lib/api-client.js";
import { resolveLocalGov } from "../lib/local-gov-codes.js";
import { NABO2026_ENTITIES, NaboEntityRow } from "../data/nabo2026.js";
import { NABO2026_TRENDS } from "../data/nabo2026-trends.js";

export const schema = z.object({
  local_gov: z.string().describe("자치단체명 (예: 광진구, 서울광진구, 서울본청)"),
  settlement_year: z.string().default("2024").describe("결산 자립도·자주도 조회 회계연도 (제공 2016~2024)"),
});

export type Input = z.infer<typeof schema>;

type EntityType = "특·광역시 본청" | "도 본청" | "시" | "군" | "자치구";

const METRO_SIDO = new Set(["서울", "부산", "대구", "인천", "광주", "대전", "울산", "세종"]);

const TREND_TYPE: Record<EntityType, string> = {
  "특·광역시 본청": "특별광역특별자치시",
  "도 본청": "도특별자치도",
  "시": "시",
  "군": "군",
  "자치구": "자치구",
};

// @allow 국회예산정책처(2026.9) 인쇄 p.11 「연도별·자치단체별 통합재정자립도/자주도」 2026년 행
const NABO_TYPE_AVG_2026: Record<EntityType, { selfReliance: number; autonomy: number }> = {
  "특·광역시 본청": { selfReliance: 55.6, autonomy: 63.6 },
  "도 본청": { selfReliance: 34.5, autonomy: 44.2 },
  "시": { selfReliance: 32.2, autonomy: 58.7 },
  "군": { selfReliance: 13.7, autonomy: 58.8 },
  "자치구": { selfReliance: 23.9, autonomy: 39.2 },
};
const NABO_NATIONAL_2026 = { selfReliance: 47.4, autonomy: 68.3 };

// @allow 인쇄 p.207: 강원 43.7·경북 41.4·전남 39.1%p 격차 사례를 '이전재원 의존' 근거로 제시
const GAP_THRESHOLD = 40;

const INCHEON_ABOLISHED = new Set(["중구", "동구", "서구"]);
const INCHEON_NEW = new Set(["제물포구", "영종구", "서해구", "검단구"]);

function classify(row: NaboEntityRow): EntityType {
  if (row.entity.includes("본청")) return METRO_SIDO.has(row.sido) ? "특·광역시 본청" : "도 본청";
  if (row.entity.endsWith("군")) return "군";
  if (row.entity.endsWith("구")) return "자치구";
  return "시";
}

function rowKey(row: NaboEntityRow): string {
  return row.sido + (row.entity.includes("본청") ? "본청" : row.entity);
}

function findRow(query: string): { row: NaboEntityRow; code?: string } {
  let resolveError: Error | undefined;
  try {
    const resolved = resolveLocalGov(query);
    const row = NABO2026_ENTITIES.find((r) => rowKey(r) === resolved.name);
    if (row) return { row, code: resolved.code };
    resolveError = new Error(`"${resolved.name}"은 NABO 2026 부록에 없습니다.`);
  } catch (e) {
    resolveError = e instanceof Error ? e : new Error(String(e));
  }

  const q = query.replace(/\s+/g, "");
  const matches = NABO2026_ENTITIES.filter((r) => rowKey(r) === q || r.entity === q);
  if (matches.length === 1) return { row: matches[0] };
  if (matches.length > 1) {
    throw new Error(`"${query}"에 해당하는 단체가 ${matches.length}건입니다: ${matches.map(rowKey).join(", ")}. 시도명을 붙여 다시 입력하세요.`);
  }
  throw resolveError;
}

function fmt(v: number | null, unit = ""): string {
  return v === null ? "원문 공란" : `${v}${unit}`;
}

function rankWithin(row: NaboEntityRow, type: EntityType, key: keyof NaboEntityRow): string {
  const own = row[key] as number | null;
  const peers = NABO2026_ENTITIES.filter((r) => classify(r) === type && r[key] !== null);
  if (own === null || peers.length === 0) return "산출 불가";
  const values = peers.map((r) => r[key] as number);
  const rank = values.filter((v) => v > own).length + 1;
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  return `${peers.length}곳 중 ${rank}위(높은 순) · 유형 평균 ${avg.toFixed(1)}`;
}

const REFORM_CODES_FROM_2026: Record<string, string> = {
  "2818000": "2026.7.1부터 이 코드는 인천서해구(검단구 분리)로 이어져 개편 전 인천서구와 섞입니다.",
  "2811000": "인천중구는 2026.7.1 폐지됐습니다.",
  "2812000": "인천동구는 2026.7.1 폐지됐습니다.",
  "2900000": "광주본청은 2026.7.1 전남광주통합특별시로 통합됐습니다.",
  "4600000": "전남본청은 2026.7.1 전남광주통합특별시로 통합됐습니다.",
};

function settlementSkipReason(isIncheonNew: boolean, code: string | undefined, year: string): string | null {
  if (isIncheonNew) return "2026.7.1 신설 구라 개편 전 결산이 없습니다(옛 구의 결산을 신설 구 값으로 쓰지 않음).";
  if (code && Number(year) >= 2026 && REFORM_CODES_FROM_2026[code]) return REFORM_CODES_FROM_2026[code];
  return null;
}

function reformNote(row: NaboEntityRow): string | null {
  if (row.sido === "인천" && INCHEON_NEW.has(row.entity)) {
    return "2026.7.1 인천 행정구역 개편으로 신설된 구입니다. 부록에는 인구·고령인구비율만 있고, 인구증감률은 원문에 13.0으로 표기돼 있으나 전년 대비 산출 근거가 없어 미산정으로 표시합니다.";
  }
  if (row.sido === "인천" && INCHEON_ABOLISHED.has(row.entity)) {
    return "2026.7.1 인천 행정구역 개편 이전 구역입니다. 부록에는 개편 전 기준 재정변수만 있습니다.";
  }
  if ((row.sido === "광주" || row.sido === "전남") && row.entity.includes("본청")) {
    return "2026.7.1 전남광주통합특별시 출범으로 본청 인구변수는 원문 공란입니다. 재정변수는 통합 이전 기준입니다.";
  }
  return null;
}

async function fetchSettlement(api: FinanceApiClient, code: string, year: string): Promise<string[]> {
  const [independence, autonomy] = await Promise.allSettled([
    api.callHubApi({ hubCode: "FNCST", fyr: year, laf_cd: code, pIndex: 1, pSize: 1 }),
    api.callHubApi({ hubCode: "FDOST", fyr: year, laf_cd: code, pIndex: 1, pSize: 1 }),
  ]);

  const line = (label: string, res: PromiseSettledResult<{ row?: Record<string, unknown>[] }>): string => {
    if (res.status === "rejected") {
      const reason = res.reason instanceof Error ? res.reason.message : String(res.reason);
      const apiCode = reason.match(/(ERROR|INFO)-\d+/)?.[0];
      return `- ${label}: 조회 실패 (지방재정365 API 오류${apiCode ? ` ${apiCode}` : ""})`;
    }
    const r = res.value.row?.[0];
    if (!r || r.laf_cd !== code) return `- ${label}: ${year}년 데이터 없음`;
    const after = Number(r.rate2);
    const before = Number(r.rate1);
    if (r.rate2 === null || r.rate2 === undefined || r.rate2 === "" || !Number.isFinite(after) ||
        r.rate1 === null || r.rate1 === undefined || r.rate1 === "" || !Number.isFinite(before)) {
      return `- ${label}: ${year}년 값 누락`;
    }
    return `- ${label}: 개편 후 ${after}% · 개편 전 ${before}%`;
  };

  return [line("재정자립도[결산]", independence), line("재정자주도[결산]", autonomy)];
}

export async function handler(api: FinanceApiClient, args: Input) {
  if (args.settlement_year !== undefined && !/^\d{4}$/.test(String(args.settlement_year))) {
    return { content: [{ type: "text" as const, text: `재정 프로필 조회 실패: settlement_year는 네 자리 연도여야 합니다(입력: ${args.settlement_year}).` }], isError: true };
  }
  let found: { row: NaboEntityRow; code?: string };
  try {
    found = findRow(args.local_gov);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return { content: [{ type: "text" as const, text: `재정 프로필 조회 실패: ${msg}` }], isError: true };
  }

  const { row, code } = found;
  const settlementYear = args.settlement_year || "2024";
  const type = classify(row);
  const typeAvg = NABO_TYPE_AVG_2026[type];
  const lines: string[] = [`## 재정 프로필 — ${row.sido} ${row.entity} (${type})`];

  const isIncheonNew = row.sido === "인천" && INCHEON_NEW.has(row.entity);
  const note = reformNote(row);
  if (note) lines.push("", `> ${note}`);

  lines.push(
    "",
    "### NABO 2026 부록 지표",
    `- 인구: ${fmt(row.population, "천명")} (증감률 ${isIncheonNew ? "미산정" : fmt(row.popGrowth, "%")})`,
    `- 고령인구비율: ${fmt(row.elderlyRatio, "%")} · 합계출산율: ${fmt(row.fertility)}`,
    `- 통합재정자립도: ${fmt(row.selfRelianceIntegrated, "%")} · 통합재정자주도: ${fmt(row.autonomyIntegrated, "%")}`,
    `- 세출규모: ${fmt(row.expenditureTrillion, "조원")} · 1인당 세출: ${fmt(row.perCapitaExpenditure, "백만원")}`,
    `- 사회복지비비율: ${fmt(row.socialWelfareRatio, "%")}`,
    "",
    `### 같은 유형(${type}) 안에서의 위치 — 부록 행 단순 평균, 공란 제외`,
    `- 통합재정자립도: ${rankWithin(row, type, "selfRelianceIntegrated")}`,
    `- 통합재정자주도: ${rankWithin(row, type, "autonomyIntegrated")}`,
    `- 사회복지비비율: ${rankWithin(row, type, "socialWelfareRatio")}`,
    `- 고령인구비율: ${rankWithin(row, type, "elderlyRatio")}`,
    `- 참고: NABO 본문 유형 평균(2026) 자립도 ${typeAvg.selfReliance}% · 자주도 ${typeAvg.autonomy}% / 전국 평균 ${NABO_NATIONAL_2026.selfReliance}% · ${NABO_NATIONAL_2026.autonomy}% (인쇄 p.11, 산출 방식이 달라 위 단순 평균과 다를 수 있음)`,
  );
  if (row.sido === "세종" || row.sido === "제주") {
    lines.push(`- ${row.sido}은 단층제라 NABO 원문에서 별도 표기하나, 이 도구는 ${type} 유형으로 묶어 비교합니다.`);
  }

  const trendType = TREND_TYPE[type];
  lines.push("", `### 유형 추이 2019→2026 — NABO 본문(인쇄 pp.106~107), ${type} 평균`);
  for (const metric of ["통합재정자립도", "통합재정자주도"]) {
    const t = NABO2026_TRENDS[metric].byType;
    const series = t[trendType];
    const national = t["전국"];
    const diff = (s: Record<string, number>) => (s["2026"] - s["2019"]).toFixed(1);
    lines.push(`- ${metric}: ${Object.keys(series).sort().map((y) => `${y.slice(2)}년 ${series[y]}`).join(" · ")} (${diff(series)}%p) / 전국 ${national["2019"]}→${national["2026"]} (${diff(national)}%p)`);
  }

  const flags: string[] = [];
  if (row.selfRelianceIntegrated !== null && row.autonomyIntegrated !== null) {
    const gap = row.autonomyIntegrated - row.selfRelianceIntegrated;
    if (gap >= GAP_THRESHOLD) {
      flags.push(`- 이전재원 의존형: 자주도-자립도 격차 ${gap.toFixed(1)}%p (도구의 규칙 기반 표시: 인쇄 p.207의 시도 단위 사례를 참고한 ${GAP_THRESHOLD}%p 임계값, 공식 판정 기준 아님)`);
    }
  }
  lines.push("", "### 표시", ...(flags.length ? flags : ["- 해당 없음"]));

  lines.push("", `### 지방재정365 결산 (${settlementYear}년)`);
  const reformSkip = settlementSkipReason(isIncheonNew, code, settlementYear);
  if (reformSkip) {
    lines.push(`- 조회하지 않음: ${reformSkip}`);
  } else if (code) {
    lines.push(...(await fetchSettlement(api, code, settlementYear)));
  } else {
    lines.push("- 자치단체 코드가 없어 조회하지 않았습니다.");
  }

  lines.push(
    "",
    "### 기준과 주의",
    "- 출처: 국회예산정책처(2026.9) 「2026 대한민국 지방재정」 부록 '자치단체별 인구 및 재정 현황'(인쇄 pp.275~283), 공공누리 1유형",
    "- 부록 기준: 인구·고령인구 2026.7, 합계출산율 2025, 자립도·자주도·세출 2026 당초예산 총계(통합재정: 일반+특별+기금), 사회복지비비율 2024 일반회계 결산",
    "- 결산 자립도·자주도는 지방재정365 FNCST·FDOST(세입결산규모 대비). '개편 후'가 세입과목 개편 이후 기준입니다. 부록의 통합재정 지표와 기준이 달라 같은 값으로 비교하면 안 됩니다.",
  );

  return { content: [{ type: "text" as const, text: lines.join("\n") }] };
}
