/**
 * 지방재정365 HUB API별 인증키 매핑
 */

export const API_KEYS: Record<string, string> = {
  // 1. 예산서
  LOCGOVBGT: "HACQO1000416020260410055023ZPFMG",
  // 2. 세입세출현황
  RVEXSE: "IZYHP1000416020260410055142WUQWY",
  // 3. 분야별 세출현황
  GGNSE: "NWVNH1000416020260410055228MQCWW",
  // 4. 세부사업별 세출현황
  DTSPTSE: "CSPHS1000416020260410055310FMNFX",
  // 5. 재정자립도(최종)
  JFIED: "UPUHY1000416020260410055351XOIFR",
  // 6. 재정자주도(최종)
  JFAED: "BSAWJ1000416020260410055502PRMBV",
  // 7. 재정공시
  LOCGOVFINDSC: "PSJIN1000416020260410055549ALZNV",
  // 8. 지방보조금
  LOCGOVSBSDY: "XKEFV1000416020260410055655SABAI",
  // 9. 지방교부세 인센티브
  GRNTINCV: "PPQXY1000416020260410055741XPFRA",
  // 10. 계약현황
  LOCGOVCTRT: "TNOND1000416020260410055837NOWQK",
};

export function getApiKey(hubCode: string): string {
  const key = API_KEYS[hubCode];
  if (!key) {
    throw new Error(`HUB 코드 "${hubCode}"에 대한 인증키가 없습니다.`);
  }
  return key;
}
