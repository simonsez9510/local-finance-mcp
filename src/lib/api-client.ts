/**
 * 지방재정365 API 클라이언트 (신 시스템)
 *
 * 신 도메인: https://www.lofin365.go.kr/lf/hub/{CODE}
 * 마이그레이션 일자: 2026-04-11 (구 lofin.mois.go.kr 시스템 종료)
 */

import { getApiKey } from "./api-keys.js";

export interface ApiClientOptions {
  serviceKey?: string;
}

export interface HubApiParams {
  hubCode: string;
  fyr?: string;
  laf_cd?: string;
  pIndex?: number;
  pSize?: number;
  [key: string]: string | number | undefined;
}

export interface ApiResponse {
  head?: Array<{
    list_total_count?: number;
    RESULT?: { CODE: string; MESSAGE: string };
  }>;
  row?: Record<string, unknown>[];
}

const MAX_RETRIES = 3;
const TIMEOUT_MS = 30000;
const MAX_RESPONSE_LENGTH = 50000; // 50KB

export class FinanceApiClient {
  private apiKey: string;
  private hubBaseUrl = "https://www.lofin365.go.kr/lf/hub";

  constructor(options: ApiClientOptions = {}) {
    this.apiKey = options.serviceKey || getApiKey();
  }

  /**
   * HUB API 호출 (신 시스템 - 단일 인증키)
   */
  async callHubApi(params: HubApiParams): Promise<ApiResponse> {
    const { hubCode, ...queryParams } = params;
    const url = new URL(`${this.hubBaseUrl}/${hubCode}`);

    // 신 시스템: 대문자 Key, Type
    url.searchParams.set("Key", this.apiKey);
    url.searchParams.set("Type", "json");
    url.searchParams.set("pIndex", String(queryParams.pIndex || 1));
    url.searchParams.set("pSize", String(queryParams.pSize || 100));

    // 데이터셋별 파라미터 (fyr, laf_cd, exe_ymd, smz_ctrt_ymd 등)
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined && !["pIndex", "pSize"].includes(key)) {
        url.searchParams.set(key, String(value));
      }
    }

    const data = await this.fetchWithRetry(url.toString());
    return this.parseHubResponse(data, hubCode);
  }

  /**
   * 재시도 로직이 포함된 fetch
   */
  private async fetchWithRetry(url: string, retries = MAX_RETRIES): Promise<unknown> {
    let lastError: Error | null = null;

    for (let i = 0; i < retries; i++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

        const response = await fetch(url, {
          signal: controller.signal,
          headers: { "Accept": "application/json" },
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const text = await response.text();

        // HTML 에러 페이지 감지
        if (text.trim().startsWith("<!") || text.trim().startsWith("<html")) {
          throw new Error("API가 HTML 에러 페이지를 반환했습니다. 인증키 또는 엔드포인트를 확인하세요.");
        }

        try {
          return JSON.parse(text);
        } catch {
          // JSON 파싱 실패시 XML일 수 있음
          return { raw: text };
        }
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        if (i < retries - 1) {
          await new Promise(r => setTimeout(r, 1000 * (i + 1)));
        }
      }
    }

    throw lastError || new Error("API 호출 실패");
  }

  /**
   * HUB API 응답 파싱 (신 시스템)
   *
   * 응답 형식: { "HUBCODE": [{ "head": [...] }, { "row": [...] }] }
   * 에러: { "RESULT": [{ "CODE": "ERROR-300", "MESSAGE": "..." }] }
   */
  private parseHubResponse(data: unknown, hubCode: string): ApiResponse {
    if (!data || typeof data !== "object") {
      return { head: [], row: [] };
    }

    const obj = data as Record<string, unknown>;

    // 에러/정보 응답 (top-level RESULT)
    if (obj.RESULT) {
      const resultArr = obj.RESULT as Array<{ CODE: string; MESSAGE: string }>;
      const result = Array.isArray(resultArr) ? resultArr[0] : (resultArr as { CODE: string; MESSAGE: string });
      if (result?.CODE && result.CODE !== "INFO-000") {
        if (result.CODE === "INFO-200") {
          return { head: [], row: [] };
        }
        throw new Error(`API 에러 [${result.CODE}]: ${result.MESSAGE}`);
      }
    }

    // 신 시스템 응답 형식: { "HUBCODE": [{head: [...]}, {row: [...]}] }
    const hubData = obj[hubCode];
    if (Array.isArray(hubData) && hubData.length > 0) {
      let head: ApiResponse["head"] = [];
      let row: ApiResponse["row"] = [];
      for (const item of hubData) {
        const itemObj = item as Record<string, unknown>;
        if (itemObj.head) head = itemObj.head as ApiResponse["head"];
        if (itemObj.row) row = itemObj.row as ApiResponse["row"];
      }
      return { head, row };
    }

    return { head: [], row: [] };
  }
}

/**
 * 응답을 50KB 이하로 자르기
 */
export function truncateResponse(text: string): string {
  if (text.length <= MAX_RESPONSE_LENGTH) return text;
  return text.slice(0, MAX_RESPONSE_LENGTH) + "\n\n... (결과가 50KB를 초과하여 잘렸습니다)";
}

/**
 * 행 데이터를 보기 좋은 텍스트로 변환
 */
export function formatRows(rows: Record<string, unknown>[], title: string, labels: Record<string, string> = {}): string {
  if (!rows || rows.length === 0) {
    return `[${title}] 조회 결과가 없습니다.`;
  }

  const lines: string[] = [`## ${title} (${rows.length}건)`];

  for (const row of rows) {
    lines.push("---");
    for (const [key, value] of Object.entries(row)) {
      if (value !== null && value !== undefined && value !== "") {
        lines.push(labels[key] ? `- **${labels[key]}** (${key}): ${value}` : `- **${key}**: ${value}`);
      }
    }
  }

  return lines.join("\n");
}

// @allow 지방재정365 공식 명세(retvDtstDtsApi.do)로 확인한 필드만 둔다 — 근거 intent/2026-09-23-fiscal-profile.md 21줄
const FIELD_LABELS: Record<string, Record<string, string>> = {
  FNCST: {
    rate1: "재정자립도[결산](개편 전)",
    rate2: "재정자립도[결산](개편 후)",
    pfa_amt1: "자체수입(개편 전)",
    pfa_amt2: "세입결산규모",
    pfa_amt3: "자체수입(개편 후)",
  },
  FDOST: {
    rate1: "재정자주도[결산](개편 전)",
    rate2: "재정자주도[결산](개편 후)",
    pfa_amt2: "자주재원",
    pfa_amt3: "세입결산규모",
    pfa_amt4: "자체수입(개편 후)",
  },
};
const UNVERIFIED_FIELDS = new Set(["HCFDA", "QWGJK", "UCMZQA", "LLBSI", "WCEGCF"]);
const UNVERIFIED_NOTE =
  "[필드 정의 미확인] 이 데이터셋의 금액·비율 필드 정의는 공식 명세로 확인되지 않았다. 필드명만 보고 의미를 추측해 답하지 말고, 인용할 때는 원 필드명과 값을 그대로 적을 것.";

export interface RowsResultInput {
  hubCode: string;
  title: string;
  rows: Record<string, unknown>[];
  total: number;
  page: number;
  size: number;
  retry: string;
}

export function notFound(message: string) {
  return { content: [{ type: "text" as const, text: `[NOT_FOUND] ${message}` }], isError: true };
}

export function rowsResult(input: RowsResultInput) {
  const { hubCode, title, rows, total, page, size, retry } = input;
  if (rows.length === 0) {
    const pageFirst = page > 1 ? `page=${page}가 마지막 페이지를 넘었을 수 있으니 먼저 page=1로 다시 조회하고, 그래도 0건이면 ` : "";
    return notFound(`${title}: 0건. 자료가 없다고 단정하거나 기억으로 숫자를 만들지 말 것. 다음 시도: ${pageFirst}${retry}`);
  }
  const parts: string[] = [];
  if (UNVERIFIED_FIELDS.has(hubCode)) parts.push(UNVERIFIED_NOTE);
  const received = (page - 1) * size + rows.length;
  if (total > received) parts.push(`다음 페이지: 같은 인자에 page=${page + 1} (전체 ${total}건 중 ${received}건까지 받음)`);
  parts.push(formatRows(rows, title, FIELD_LABELS[hubCode]));
  return { content: [{ type: "text" as const, text: truncateResponse(parts.join("\n\n")) }] };
}
