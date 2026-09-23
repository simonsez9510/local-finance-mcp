// NABO 「2026 대한민국 지방재정」 부록 CSV → src/data/nabo2026.ts
// 사용: node scripts/gen-nabo2026.mjs <부록 CSV 경로>
import { readFileSync, writeFileSync } from "node:fs";

const src = process.argv[2];
if (!src) {
  console.error("사용법: node scripts/gen-nabo2026.mjs <NABO_2026_부록_자치단체별_인구재정.csv>");
  process.exit(1);
}

const METRICS = [
  "population", "popGrowth", "elderlyRatio", "fertility",
  "selfRelianceIntegrated", "autonomyIntegrated", "expenditureTrillion",
  "socialWelfareRatio", "perCapitaExpenditure",
];

// 원문 13.0 표기 — 2026.7 신설구라 전년 동월 대비 증감률의 근거가 없어 공란 처리
const NULL_OVERRIDES = new Set(["인천|제물포구|popGrowth", "인천|영종구|popGrowth", "인천|서해구|popGrowth", "인천|검단구|popGrowth"]);

const lines = readFileSync(src, "utf8").replace(/^﻿/, "").trim().split(/\r?\n/);
if (lines.some((l) => l.includes('"'))) throw new Error("따옴표가 든 CSV는 지원하지 않습니다(인용 셀 없는 부록 CSV 전용)");
const header = lines.shift().split(",");
if (header.length !== 11) throw new Error(`열 수 ${header.length} (기대 11)`);

const rows = lines.map((line) => {
  const cells = line.split(",");
  if (cells.length !== 11) throw new Error(`열 수 불일치: ${line}`);
  const [sido, entity, ...vals] = cells;
  const row = { sido, entity };
  METRICS.forEach((key, i) => {
    const raw = vals[i];
    const num = raw === "" ? null : Number(raw);
    if (num !== null && Number.isNaN(num)) throw new Error(`숫자 아님: ${line}`);
    row[key] = NULL_OVERRIDES.has(`${sido}|${entity}|${key}`) ? null : num;
  });
  return row;
});

if (rows.length !== 247) throw new Error(`행 수 ${rows.length} (기대 247)`);

const out = `// 자동 생성 파일 — scripts/gen-nabo2026.mjs 로 재생성. 직접 수정 금지.
// 출처: 국회예산정책처(2026.9) 「2026 대한민국 지방재정」 부록 '자치단체별 인구 및 재정 현황'(인쇄 pp.275~283)

export interface NaboEntityRow {
  sido: string;
  entity: string;
${METRICS.map((m) => `  ${m}: number | null;`).join("\n")}
}

export const NABO2026_ENTITIES: NaboEntityRow[] = ${JSON.stringify(rows, null, 2)};
`;

writeFileSync(new URL("../src/data/nabo2026.ts", import.meta.url), out, "utf8");
console.log(`${rows.length}행 생성`);
