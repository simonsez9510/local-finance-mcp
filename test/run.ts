/**
 * 지방재정365 MCP 전수 테스트
 *
 * 사용법: npx tsx test/run.ts
 *
 * API 서버(lofin.mois.go.kr)가 다운일 때도 프로토콜 테스트는 통과.
 * API 호출 테스트는 에러 메시지가 정상 반환되는지 검증.
 */
import { McpTestHarness } from "./harness.js";

let passed = 0;
let failed = 0;

function assert(condition: boolean, message: string): void {
  if (condition) {
    console.log(`  PASS  ${message}`);
    passed++;
  } else {
    console.log(`  FAIL  ${message}`);
    failed++;
  }
}

async function main(): Promise<void> {
  const harness = new McpTestHarness("build/index.js");

  try {
    // ── 1. 서버 시작 ──
    console.log("\n[1/5] 서버 시작");
    await harness.start();
    assert(true, "MCP 서버 초기화 성공");

    // ── 2. 도구 목록 검증 ──
    console.log("\n[2/5] 도구 목록 검증");
    const tools = await harness.listTools();
    assert(tools.length === 12, `도구 ${tools.length}개 등록 (기대: 12)`);

    const expectedTools = [
      "get_budget",
      "get_revenue_expense",
      "get_expense_by_sector",
      "get_expense_by_project",
      "get_fiscal_independence",
      "get_fiscal_autonomy",
      "get_fiscal_disclosure",
      "get_local_subsidy",
      "get_grant_incentive",
      "get_contract_status",
      "search_local_gov",
      "get_fiscal_profile",
    ];
    for (const name of expectedTools) {
      assert(
        tools.some((t) => t.name === name),
        `도구 "${name}" 존재`
      );
    }

    // ── 3. search_local_gov (로컬 데이터, API 불필요) ──
    console.log("\n[3/5] search_local_gov 테스트 (로컬)");

    const search1 = await harness.callTool("search_local_gov", {
      query: "남동구",
    });
    assert(!search1.isError, "남동구 검색 에러 없음");
    assert(search1.text.includes("남동구"), "남동구 결과 포함");

    const search2 = await harness.callTool("search_local_gov", {
      query: "인천",
    });
    assert(!search2.isError, "인천 검색 에러 없음");
    assert(search2.text.includes("인천"), "인천 결과 포함");

    const search3 = await harness.callTool("search_local_gov", {});
    assert(!search3.isError, "시도 목록 에러 없음");

    const search4 = await harness.callTool("search_local_gov", { query: "전남광주통합특별시" });
    assert(search4.text.includes("6100000"), "전남광주통합특별시 → 6100000");
    const search5 = await harness.callTool("search_local_gov", { query: "제물포구" });
    assert(search5.text.includes("2812500") && search5.text.includes("2026.7.1 신설"), "제물포구 코드·개편 안내");
    const search6 = await harness.callTool("search_local_gov", { query: "서구" });
    assert(search6.text.includes("- **인천서구**") && !search6.text.includes("- **인천서해구**"), "서구 검색에 서해구 행 미포함");
    const search7 = await harness.callTool("search_local_gov", { query: "인천서구" });
    assert(search7.text.includes("인천서해구(검단구 분리)"), "인천서구 코드 승계 안내");

    const profile1 = await harness.callTool("get_fiscal_profile", { local_gov: "광진구" });
    assert(!profile1.isError, "광진구 프로필 에러 없음");
    assert(profile1.text.includes("통합재정자립도: 23.6%") && profile1.text.includes("통합재정자주도: 45.5%"), "광진구 NABO 값 원문 일치");
    assert(profile1.text.includes("(자치구)"), "광진구 유형 자치구");
    assert(profile1.text.includes("19년 27 ·") && profile1.text.includes("26년 23.9 (-3.1%p) / 전국 51.3→47.4"), "자치구 자립도 추이 원문 일치");

    const profile2 = await harness.callTool("get_fiscal_profile", { local_gov: "서구" });
    assert(profile2.isError === true, "서구 다중 매칭은 에러");

    const profile3 = await harness.callTool("get_fiscal_profile", { local_gov: "인천제물포구" });
    assert(!profile3.isError && profile3.text.includes("신설된 구"), "인천제물포구 신설구 안내");
    assert(profile3.text.includes("증감률 미산정"), "제물포구 증감률 미산정 처리");

    const profile4 = await harness.callTool("get_fiscal_profile", { local_gov: "세종본청" });
    assert(!profile4.isError && profile4.text.includes("특·광역시 본청"), "세종 본청 유형 분류");

    const profile5 = await harness.callTool("get_fiscal_profile", { local_gov: "봉화군" });
    assert(profile5.text.includes("이전재원 의존형"), "봉화군 자주도-자립도 격차 표시");

    const profile7 = await harness.callTool("get_fiscal_profile", { local_gov: "서울본청" });
    assert(!profile7.isError && profile7.text.includes("통합재정자립도: 75.5%"), "서울본청 NABO 값 원문 일치");
    assert(profile7.text.includes("재정자립도[결산]:") && !profile7.text.includes("undefined"), "서울본청 결산 줄 출력");

    const profile8 = await harness.callTool("get_fiscal_profile", { local_gov: "인천서구", settlement_year: "2026" });
    assert(profile8.text.includes("조회하지 않음") && profile8.text.includes("인천서해구"), "인천서구 2026 결산 가드");
    const profile10 = await harness.callTool("get_fiscal_profile", { local_gov: "인천서구", settlement_year: "2026년" });
    assert(profile10.isError === true && profile10.text.includes("네 자리 연도"), "비정상 연도 입력 거부");
    const profile9 = await harness.callTool("get_fiscal_profile", { local_gov: "인천서해구" });
    assert(profile9.text.includes("조회하지 않음") && !profile9.text.includes("재정자립도[결산]:"), "서해구 옛 서구 결산 차단");

    const profile6 = await harness.callTool("get_fiscal_profile", { local_gov: "존재하지않는구" });
    assert(profile6.isError === true, "없는 단체는 에러");

    // ── 4. API 호출 테스트 (서버 다운시 에러 메시지 검증) ──
    console.log("\n[4/5] API 호출 테스트 (서버 상태에 따라 PASS/에러 메시지)");

    const apiTests = [
      { name: "get_fiscal_independence", args: { year: "2024", local_gov: "남동구" } },
      { name: "get_budget", args: { year: "2024" } },
      { name: "get_revenue_expense", args: { year: "2024" } },
    ];

    for (const test of apiTests) {
      const result = await harness.callTool(test.name, test.args);
      // API가 살아있으면 데이터, 죽어있으면 에러 메시지 — 둘 다 정상 응답
      const hasResponse = result.text.length > 0;
      assert(hasResponse, `${test.name} 응답 있음 (${result.isError ? "API 에러" : "데이터"})`);
    }

    // ── 5. 도구 스키마 검증 ──
    console.log("\n[5/5] 도구 스키마 검증");
    for (const tool of tools) {
      const schema = tool.inputSchema as { properties?: Record<string, unknown> };
      assert(
        schema.properties !== undefined,
        `${tool.name} 스키마에 properties 존재`
      );
    }

    // ── 결과 ──
    console.log("\n" + "=".repeat(50));
    console.log(`결과: ${passed} PASS / ${failed} FAIL (총 ${passed + failed}건)`);
    console.log("=".repeat(50));

    if (failed > 0) process.exitCode = 1;
  } catch (err) {
    console.error(
      "\n테스트 실행 실패:",
      err instanceof Error ? err.message : err
    );
    process.exitCode = 1;
  } finally {
    await harness.stop();
  }
}

main();
