/**
 * 지방재정365 신 시스템 인증키 관리
 *
 * 신 시스템(www.lofin365.go.kr)은 단일 키 체계.
 * 환경변수 LOFIN365_API_KEY로 관리.
 */

export function getApiKey(): string {
  const key = process.env.LOFIN365_API_KEY;
  if (!key) {
    throw new Error(
      "LOFIN365_API_KEY 환경변수가 설정되지 않았습니다. " +
      "https://www.lofin365.go.kr에서 인증키를 발급받으세요."
    );
  }
  return key;
}
