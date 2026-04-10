/**
 * 지방재정365 API 클라이언트
 *
 * 두 가지 엔드포인트 지원:
 * 1. HUB API: https://lofin.mois.go.kr/HUB/{CODE}
 * 2. data.go.kr 프록시: 공공데이터포털 경유
 */

import { getApiKey } from "./api-keys.js";

export interface ApiClientOptions {
  serviceKey?: string;
}

export interface HubApiParams {
  hubCode: string;
  accnut_year?: string;
  sfrnd_code?: string;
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
  private fallbackKey: string;
  private hubBaseUrl = "https://lofin.mois.go.kr/HUB";

  constructor(options: ApiClientOptions = {}) {
    this.fallbackKey = options.serviceKey || "";
  }

  /**
   * HUB API 호출 (API별 개별 인증키 사용)
   */
  async callHubApi(params: HubApiParams): Promise<ApiResponse> {
    const { hubCode, ...queryParams } = params;
    const url = new URL(`${this.hubBaseUrl}/${hubCode}`);

    // API별 개별 인증키 사용, 없으면 fallback
    const apiKey = (() => {
      try { return getApiKey(hubCode); } catch { return this.fallbackKey; }
    })();
    url.searchParams.set("key", apiKey);
    url.searchParams.set("type", "json");
    url.searchParams.set("pIndex", String(queryParams.pIndex || 1));
    url.searchParams.set("pSize", String(queryParams.pSize || 100));

    if (queryParams.accnut_year) {
      url.searchParams.set("accnut_year", String(queryParams.accnut_year));
    }
    if (queryParams.sfrnd_code) {
      url.searchParams.set("sfrnd_code", String(queryParams.sfrnd_code));
    }

    // 추가 파라미터
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined && !["pIndex", "pSize", "accnut_year", "sfrnd_code"].includes(key)) {
        url.searchParams.set(key, String(value));
      }
    }

    const data = await this.fetchWithRetry(url.toString());
    return this.parseHubResponse(data, hubCode);
  }

  /**
   * data.go.kr API 호출 (서비스키 인증)
   */
  async callDataGoKr(endpoint: string, params: Record<string, string | number | undefined> = {}): Promise<unknown> {
    const url = new URL(endpoint);
    url.searchParams.set("serviceKey", this.fallbackKey);
    url.searchParams.set("type", "json");

    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }

    return this.fetchWithRetry(url.toString());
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
   * HUB API 응답 파싱
   */
  private parseHubResponse(data: unknown, hubCode: string): ApiResponse {
    if (!data || typeof data !== "object") {
      return { head: [], row: [] };
    }

    const obj = data as Record<string, unknown>;

    // HUB API 응답 형식: { "CODE": [{ "head": [...], "row": [...] }] }
    const hubData = obj[hubCode];
    if (Array.isArray(hubData) && hubData.length > 0) {
      const first = hubData[0] as Record<string, unknown>;
      return {
        head: first.head as ApiResponse["head"],
        row: first.row as ApiResponse["row"],
      };
    }

    // 에러 응답 확인
    if (obj.RESULT) {
      const result = obj.RESULT as { CODE: string; MESSAGE: string };
      throw new Error(`API 에러 [${result.CODE}]: ${result.MESSAGE}`);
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
