/**
 * 자치단체코드 매핑 (7자리)
 * 출처: 행정표준코드관리시스템 (code.go.kr)
 */

export interface LocalGov {
  code: string;
  name: string;
  type: "시도" | "시군구";
  parent?: string;
}

// 시도 코드
const SIDO: LocalGov[] = [
  { code: "1100000", name: "서울특별시", type: "시도" },
  { code: "2600000", name: "부산광역시", type: "시도" },
  { code: "2700000", name: "대구광역시", type: "시도" },
  { code: "2800000", name: "인천광역시", type: "시도" },
  { code: "2900000", name: "광주광역시", type: "시도" },
  { code: "3000000", name: "대전광역시", type: "시도" },
  { code: "3100000", name: "울산광역시", type: "시도" },
  { code: "3600000", name: "세종특별자치시", type: "시도" },
  { code: "4100000", name: "경기도", type: "시도" },
  { code: "4200000", name: "강원특별자치도", type: "시도" },
  { code: "4300000", name: "충청북도", type: "시도" },
  { code: "4400000", name: "충청남도", type: "시도" },
  { code: "4500000", name: "전북특별자치도", type: "시도" },
  { code: "4600000", name: "전라남도", type: "시도" },
  { code: "4700000", name: "경상북도", type: "시도" },
  { code: "4800000", name: "경상남도", type: "시도" },
  { code: "4900000", name: "제주특별자치도", type: "시도" },
];

// 주요 시군구 코드 (인천 중심 + 주요 도시)
const SIGUNGU: LocalGov[] = [
  // 서울
  { code: "1100000", name: "서울특별시", type: "시군구", parent: "서울특별시" },
  { code: "1111000", name: "종로구", type: "시군구", parent: "서울특별시" },
  { code: "1114000", name: "중구", type: "시군구", parent: "서울특별시" },
  { code: "1117000", name: "용산구", type: "시군구", parent: "서울특별시" },
  { code: "1120000", name: "성동구", type: "시군구", parent: "서울특별시" },
  { code: "1121500", name: "광진구", type: "시군구", parent: "서울특별시" },
  { code: "1123000", name: "동대문구", type: "시군구", parent: "서울특별시" },
  { code: "1126000", name: "중랑구", type: "시군구", parent: "서울특별시" },
  { code: "1129000", name: "성북구", type: "시군구", parent: "서울특별시" },
  { code: "1130500", name: "강북구", type: "시군구", parent: "서울특별시" },
  { code: "1132000", name: "도봉구", type: "시군구", parent: "서울특별시" },
  { code: "1135000", name: "노원구", type: "시군구", parent: "서울특별시" },
  { code: "1138000", name: "은평구", type: "시군구", parent: "서울특별시" },
  { code: "1141000", name: "서대문구", type: "시군구", parent: "서울특별시" },
  { code: "1144000", name: "마포구", type: "시군구", parent: "서울특별시" },
  { code: "1147000", name: "양천구", type: "시군구", parent: "서울특별시" },
  { code: "1150000", name: "강서구", type: "시군구", parent: "서울특별시" },
  { code: "1153000", name: "구로구", type: "시군구", parent: "서울특별시" },
  { code: "1154500", name: "금천구", type: "시군구", parent: "서울특별시" },
  { code: "1156000", name: "영등포구", type: "시군구", parent: "서울특별시" },
  { code: "1159000", name: "동작구", type: "시군구", parent: "서울특별시" },
  { code: "1162000", name: "관악구", type: "시군구", parent: "서울특별시" },
  { code: "1165000", name: "서초구", type: "시군구", parent: "서울특별시" },
  { code: "1168000", name: "강남구", type: "시군구", parent: "서울특별시" },
  { code: "1171000", name: "송파구", type: "시군구", parent: "서울특별시" },
  { code: "1174000", name: "강동구", type: "시군구", parent: "서울특별시" },

  // 인천
  { code: "2811000", name: "중구", type: "시군구", parent: "인천광역시" },
  { code: "2814000", name: "동구", type: "시군구", parent: "인천광역시" },
  { code: "2817700", name: "미추홀구", type: "시군구", parent: "인천광역시" },
  { code: "2818500", name: "연수구", type: "시군구", parent: "인천광역시" },
  { code: "2820000", name: "남동구", type: "시군구", parent: "인천광역시" },
  { code: "2823700", name: "부평구", type: "시군구", parent: "인천광역시" },
  { code: "2824500", name: "계양구", type: "시군구", parent: "인천광역시" },
  { code: "2826000", name: "서구", type: "시군구", parent: "인천광역시" },
  { code: "2871000", name: "강화군", type: "시군구", parent: "인천광역시" },
  { code: "2872000", name: "옹진군", type: "시군구", parent: "인천광역시" },

  // 부산
  { code: "2611000", name: "중구", type: "시군구", parent: "부산광역시" },
  { code: "2614000", name: "서구", type: "시군구", parent: "부산광역시" },
  { code: "2617000", name: "동구", type: "시군구", parent: "부산광역시" },
  { code: "2620000", name: "영도구", type: "시군구", parent: "부산광역시" },
  { code: "2623000", name: "부산진구", type: "시군구", parent: "부산광역시" },
  { code: "2626000", name: "동래구", type: "시군구", parent: "부산광역시" },
  { code: "2629000", name: "남구", type: "시군구", parent: "부산광역시" },
  { code: "2632000", name: "북구", type: "시군구", parent: "부산광역시" },
  { code: "2635000", name: "해운대구", type: "시군구", parent: "부산광역시" },
  { code: "2638000", name: "사하구", type: "시군구", parent: "부산광역시" },
  { code: "2641000", name: "금정구", type: "시군구", parent: "부산광역시" },
  { code: "2644000", name: "강서구", type: "시군구", parent: "부산광역시" },
  { code: "2647000", name: "연제구", type: "시군구", parent: "부산광역시" },
  { code: "2650000", name: "수영구", type: "시군구", parent: "부산광역시" },
  { code: "2653000", name: "사상구", type: "시군구", parent: "부산광역시" },
  { code: "2671000", name: "기장군", type: "시군구", parent: "부산광역시" },

  // 대구
  { code: "2711000", name: "중구", type: "시군구", parent: "대구광역시" },
  { code: "2714000", name: "동구", type: "시군구", parent: "대구광역시" },
  { code: "2717000", name: "서구", type: "시군구", parent: "대구광역시" },
  { code: "2720000", name: "남구", type: "시군구", parent: "대구광역시" },
  { code: "2723000", name: "북구", type: "시군구", parent: "대구광역시" },
  { code: "2726000", name: "수성구", type: "시군구", parent: "대구광역시" },
  { code: "2729000", name: "달서구", type: "시군구", parent: "대구광역시" },
  { code: "2771000", name: "달성군", type: "시군구", parent: "대구광역시" },

  // 광주
  { code: "2911000", name: "동구", type: "시군구", parent: "광주광역시" },
  { code: "2914000", name: "서구", type: "시군구", parent: "광주광역시" },
  { code: "2917000", name: "남구", type: "시군구", parent: "광주광역시" },
  { code: "2920000", name: "북구", type: "시군구", parent: "광주광역시" },
  { code: "2923000", name: "광산구", type: "시군구", parent: "광주광역시" },

  // 대전
  { code: "3011000", name: "동구", type: "시군구", parent: "대전광역시" },
  { code: "3014000", name: "중구", type: "시군구", parent: "대전광역시" },
  { code: "3017000", name: "서구", type: "시군구", parent: "대전광역시" },
  { code: "3020000", name: "유성구", type: "시군구", parent: "대전광역시" },
  { code: "3023000", name: "대덕구", type: "시군구", parent: "대전광역시" },

  // 울산
  { code: "3111000", name: "중구", type: "시군구", parent: "울산광역시" },
  { code: "3114000", name: "남구", type: "시군구", parent: "울산광역시" },
  { code: "3117000", name: "동구", type: "시군구", parent: "울산광역시" },
  { code: "3120000", name: "북구", type: "시군구", parent: "울산광역시" },
  { code: "3171000", name: "울주군", type: "시군구", parent: "울산광역시" },
];

const ALL_CODES = [...SIDO, ...SIGUNGU];

/**
 * 자치단체명으로 코드 검색 (퍼지 매칭)
 */
export function findLocalGovCode(query: string): LocalGov[] {
  const q = query.replace(/\s/g, "");

  // 정확히 일치
  const exact = ALL_CODES.filter(g => g.name === q);
  if (exact.length > 0) return exact;

  // 부분 일치
  const partial = ALL_CODES.filter(g => g.name.includes(q) || q.includes(g.name));
  if (partial.length > 0) return partial;

  // 상위+하위 조합 (예: "인천남동구" → "인천광역시" + "남동구")
  for (const sido of SIDO) {
    const sidoShort = sido.name.replace(/특별시|광역시|특별자치시|특별자치도|도$/g, "");
    if (q.startsWith(sidoShort)) {
      const rest = q.slice(sidoShort.length);
      const match = SIGUNGU.filter(g => g.parent === sido.name && g.name.includes(rest));
      if (match.length > 0) return match;
    }
  }

  return [];
}

/**
 * 코드로 자치단체명 조회
 */
export function getLocalGovName(code: string): string | undefined {
  return ALL_CODES.find(g => g.code === code)?.name;
}

/**
 * 시도 목록 반환
 */
export function getSidoList(): LocalGov[] {
  return SIDO;
}

/**
 * 특정 시도의 시군구 목록 반환
 */
export function getSigunguList(sidoName: string): LocalGov[] {
  return SIGUNGU.filter(g => g.parent === sidoName);
}
