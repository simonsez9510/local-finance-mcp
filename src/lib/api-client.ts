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
export function formatRows(rows: Record<string, unknown>[], title: string): string {
  if (!rows || rows.length === 0) {
    return `[${title}] 조회 결과가 없습니다.`;
  }

  const lines: string[] = [`## ${title} (${rows.length}건)`];

  for (const row of rows) {
    lines.push("---");
    for (const [key, value] of Object.entries(row)) {
      if (value !== null && value !== undefined && value !== "") {
        lines.push(`- **${key}**: ${value}`);
      }
    }
  }

  return lines.join("\n");
}
