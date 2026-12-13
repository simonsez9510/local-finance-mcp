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
    assert(tools.length === 13, `도구 ${tools.length}개 등록 (기대: 13)`);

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
      "check_fiscal_crisis_indicators",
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
    const unknownArg = await harness.callTool("search_local_gov", { name: "성남" });
    assert(
      unknownArg.isError && unknownArg.text.includes("알 수 없는 인자: name") && unknownArg.text.includes("query") && !unknownArg.text.startsWith("[NOT_FOUND]"),
      "스키마에 없는 인자는 허용 인자 목록과 함께 거부"
    );
    const unknownArg2 = await harness.callTool("get_fiscal_independence", { year: "2024", region: "성남시" });
    assert(unknownArg2.isError && unknownArg2.text.includes("알 수 없는 인자: region"), "재정 도구도 스키마에 없는 인자 거부");

    const profile1 = await harness.callTool("get_fiscal_profile", { local_gov: "광진구" });
    assert(!profile1.isError, "광진구 프로필 에러 없음");
    assert(profile1.text.includes("통합재정자립도: 23.6%") && profile1.text.includes("통합재정자주도: 45.5%"), "광진구 NABO 값 원문 일치");
    assert(profile1.text.includes("(자치구)"), "광진구 유형 자치구");
    assert(profile1.text.includes("원문 유형 \"자치구\" 평균") && profile1.text.includes("19년 27 ·") && profile1.text.includes("26년 23.9 (-3.1%p) / 전국 51.3→47.4"), "자치구 자립도 추이 원문 일치");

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

    const crisis1 = await harness.callTool("check_fiscal_crisis_indicators", { local_gov: "광진구", year: "2024" });
    assert(!crisis1.isError && crisis1.text.includes("통합재정수지비율[결산]: **-9.57%**"), "광진구 수지비율 실측값");
    assert(crisis1.text.includes("3/6 지표 확인, 3개 확인 불가 — 종합 판정 불가"), "위기 도구 고정 문구");
    assert(!crisis1.text.includes("정상") && !crisis1.text.includes("해당 없음"), "위기 도구 '정상'·'해당 없음' 미사용");
    const crisis2 = await harness.callTool("check_fiscal_crisis_indicators", { local_gov: "광주북구", year: "2024" });
    assert(crisis2.text.includes("지방공기업 부채비율(자본 대비): **2010.44%** → 위기 기준 초과"), "광주북구 공기업부채 위기 기준 초과 표시");
    assert(crisis2.text.includes("공식 지정 여부와는 별개"), "기준 초과 시 지정과 구분 문구");
    const crisis3 = await harness.callTool("check_fiscal_crisis_indicators", { local_gov: "인천제물포구" });
    assert(crisis3.text.includes("신설 구라") && crisis3.text.includes("0/6 지표 확인"), "신설구 데이터 없음 처리");
    assert(crisis2.text.includes("3/6 지표 확인, 3개 확인 불가 — 종합 판정 불가"), "기준 초과 시에도 확인 범위 고정 문구");
    const crisis5 = await harness.callTool("check_fiscal_crisis_indicators", { local_gov: "인천서구", year: "2026" });
    assert(crisis5.text.includes("조회하지 않음") && crisis5.text.includes("0/6 지표 확인"), "인천서구 2026 위기 조회 생략");
    const crisis6 = await harness.callTool("check_fiscal_crisis_indicators", { local_gov: "전남광주통합특별시", year: "2024" });
    assert(crisis6.text.includes("2026.7.1 출범") && crisis6.text.includes("0/6 지표 확인"), "전남광주본청 개편 전 연도 생략");
    const crisis4 = await harness.callTool("check_fiscal_crisis_indicators", { local_gov: "광진구", year: "24" });
    assert(crisis4.isError === true, "위기 도구 비정상 연도 거부");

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

    // ── 4-2. 출력 안내·0건·필드 풀이·인자 검증 ──
    const toolNames = new Set(tools.map((t) => t.name));
    const strayArgs = (toolName: string, text: string): string[] => {
      const props = Object.keys((tools.find((t) => t.name === toolName)?.inputSchema as { properties?: object }).properties ?? {});
      return (text.match(/\b[a-z][a-z_]*(?==)/g) ?? []).filter((w) => !props.includes(w) && !toolNames.has(w));
    };

    const empty = await harness.callTool("get_fiscal_independence", { year: "2030", local_gov: "광진구" });
    assert(empty.isError && empty.text.startsWith("[NOT_FOUND]") && empty.text.includes("단정"), "0건 → isError·[NOT_FOUND]·지어내기 금지");
    assert(/year=/.test(empty.text) && strayArgs("get_fiscal_independence", empty.text).length === 0, `0건 재시도 안내는 이 도구 인자만 (${strayArgs("get_fiscal_independence", empty.text).join(",")})`);

    const indep = await harness.callTool("get_fiscal_independence", { year: 2024, local_gov: "광진구" });
    assert(!indep.isError && indep.text.includes("재정자립도[결산](개편 후)") && indep.text.includes("rate2"), "자립도 필드 풀이(원 필드명 병기)·숫자 연도 허용");
    const auto = await harness.callTool("get_fiscal_autonomy", { year: "2024", local_gov: "광진구" });
    assert(!auto.isError && auto.text.includes("자주재원") && !auto.text.includes("[필드 정의 미확인]"), "자주도 필드 풀이");
    const subsidy = await harness.callTool("get_local_subsidy", { year: "2024", local_gov: "광진구" });
    assert(!subsidy.isError && subsidy.text.includes("[필드 정의 미확인]"), "정의 미확인 허브 경고");

    const badSize = await harness.callTool("get_fiscal_independence", { year: "2024", size: "많이" });
    assert(badSize.isError && badSize.text.includes("size"), "인자 형식 오류는 인자명과 함께 거부");
    const nullGov = await harness.callTool("get_fiscal_independence", { year: "2024", local_gov: null, page: null });
    assert(!nullGov.isError, `null 선택 인자는 생략으로 처리 (${nullGov.text.slice(0, 80)})`);
    const zeroPage = await harness.callTool("get_fiscal_independence", { year: "2024", page: 0 });
    assert(zeroPage.isError && zeroPage.text.includes("page"), "page 0 거부");
    const strSize = await harness.callTool("get_expense_by_project", { year: "2024", exe_ymd: "20241231", local_gov: "광진구", size: "2" });
    assert(!strSize.isError && strSize.text.includes("page=2") && strSize.text.includes("(2건)"), "숫자 문자열 size 허용");
    const overPage = await harness.callTool("get_expense_by_project", { year: "2024", exe_ymd: "20241231", local_gov: "광진구", page: 99999 });
    assert(overPage.isError && overPage.text.startsWith("[NOT_FOUND]") && overPage.text.includes("page=1로") && strayArgs("get_expense_by_project", overPage.text).length === 0, `범위 밖 page는 page=1 재조회부터 안내 (${overPage.text.slice(0, 100)})`);
    assert(!empty.text.includes("page=1로"), "page 1의 0건에는 page 재조회 안내 없음");

    const paged = await harness.callTool("get_expense_by_project", { year: "2024", exe_ymd: "20241231", local_gov: "광진구", size: 2 });
    assert(!paged.isError && paged.text.includes("page=2") && strayArgs("get_expense_by_project", paged.text).length === 0, "다음 페이지 안내");

    const budgetTool = tools.find((t) => t.name === "get_budget");
    const pageProp = (budgetTool?.inputSchema as { properties: Record<string, { default?: unknown }> }).properties.page;
    assert(pageProp?.default === 1, "스키마에 기본값 노출");
    assert(!!budgetTool && budgetTool.description.includes("링크"), "get_budget 설명이 링크 반환을 밝힘");

    const noGov = await harness.callTool("search_local_gov", { query: "없는자치단체이름" });
    assert(noGov.isError && noGov.text.startsWith("[NOT_FOUND]"), "search_local_gov 0건 → [NOT_FOUND]");
    assert(search1.text.includes("local_gov"), "search_local_gov 결과에 다음 호출 안내");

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
