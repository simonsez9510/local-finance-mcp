/**
 * 신 시스템 (lofin365.go.kr) 자치단체 코드 매핑
 *
 * 출처: FNCST API 응답에서 추출 (2026-04-11 기준 243개) + 2026.7.1 개편 코드 5건(WCEGCF·HCFDA 실측, 2026-09-23)
 */

export interface LocalGov {
  code: string;
  name: string;
  region: string;
  note?: string;
}

export const LOCAL_GOVS: LocalGov[] = [
  { code: "1100000", name: "서울본청", region: "서울" },
  { code: "1111000", name: "서울종로구", region: "서울" },
  { code: "1112000", name: "서울중구", region: "서울" },
  { code: "1113000", name: "서울용산구", region: "서울" },
  { code: "1114000", name: "서울성동구", region: "서울" },
  { code: "1115000", name: "서울광진구", region: "서울" },
  { code: "1116000", name: "서울동대문구", region: "서울" },
  { code: "1117000", name: "서울중랑구", region: "서울" },
  { code: "1118000", name: "서울성북구", region: "서울" },
  { code: "1119000", name: "서울강북구", region: "서울" },
  { code: "1120000", name: "서울도봉구", region: "서울" },
  { code: "1121000", name: "서울노원구", region: "서울" },
  { code: "1122000", name: "서울은평구", region: "서울" },
  { code: "1123000", name: "서울서대문구", region: "서울" },
  { code: "1124000", name: "서울마포구", region: "서울" },
  { code: "1125000", name: "서울양천구", region: "서울" },
  { code: "1126000", name: "서울강서구", region: "서울" },
  { code: "1127000", name: "서울구로구", region: "서울" },
  { code: "1128000", name: "서울금천구", region: "서울" },
  { code: "1129000", name: "서울영등포구", region: "서울" },
  { code: "1130000", name: "서울동작구", region: "서울" },
  { code: "1131000", name: "서울관악구", region: "서울" },
  { code: "1132000", name: "서울서초구", region: "서울" },
  { code: "1133000", name: "서울강남구", region: "서울" },
  { code: "1134000", name: "서울송파구", region: "서울" },
  { code: "1135000", name: "서울강동구", region: "서울" },
  { code: "2600000", name: "부산본청", region: "부산" },
  { code: "2611000", name: "부산중구", region: "부산" },
  { code: "2612000", name: "부산서구", region: "부산" },
  { code: "2613000", name: "부산동구", region: "부산" },
  { code: "2614000", name: "부산영도구", region: "부산" },
  { code: "2615000", name: "부산부산진구", region: "부산" },
  { code: "2616000", name: "부산동래구", region: "부산" },
  { code: "2617000", name: "부산남구", region: "부산" },
  { code: "2618000", name: "부산북구", region: "부산" },
  { code: "2619000", name: "부산해운대구", region: "부산" },
  { code: "2620000", name: "부산사하구", region: "부산" },
  { code: "2621000", name: "부산금정구", region: "부산" },
  { code: "2622000", name: "부산강서구", region: "부산" },
  { code: "2623000", name: "부산연제구", region: "부산" },
  { code: "2624000", name: "부산수영구", region: "부산" },
  { code: "2625000", name: "부산사상구", region: "부산" },
  { code: "2671000", name: "부산기장군", region: "부산" },
  { code: "2700000", name: "대구본청", region: "대구" },
  { code: "2711000", name: "대구중구", region: "대구" },
  { code: "2712000", name: "대구동구", region: "대구" },
  { code: "2713000", name: "대구서구", region: "대구" },
  { code: "2714000", name: "대구남구", region: "대구" },
  { code: "2715000", name: "대구북구", region: "대구" },
  { code: "2716000", name: "대구수성구", region: "대구" },
  { code: "2717000", name: "대구달서구", region: "대구" },
  { code: "2771000", name: "대구달성군", region: "대구" },
  { code: "2772000", name: "대구군위군", region: "대구" },
  { code: "2800000", name: "인천본청", region: "인천" },
  { code: "2811000", name: "인천중구", region: "인천", note: "2026.7.1 폐지 — 내륙은 인천제물포구, 섬지역은 인천영종구. 이후 이 코드 데이터 없음" },
  { code: "2812000", name: "인천동구", region: "인천", note: "2026.7.1 폐지 — 인천제물포구로 통합. 이후 이 코드 데이터 없음" },
  { code: "2813000", name: "인천미추홀구", region: "인천" },
  { code: "2814000", name: "인천연수구", region: "인천" },
  { code: "2815000", name: "인천남동구", region: "인천" },
  { code: "2816000", name: "인천부평구", region: "인천" },
  { code: "2817000", name: "인천계양구", region: "인천" },
  { code: "2818000", name: "인천서구", region: "인천", note: "2026.7.1부터 이 코드는 인천서해구(검단구 분리). 7.1 전후 데이터가 같은 코드로 이어짐" },
  { code: "2818000", name: "인천서해구", region: "인천", note: "2026.7.1 신설(옛 인천서구 코드 승계, 검단구 분리)" },
  { code: "2811500", name: "인천영종구", region: "인천", note: "2026.7.1 신설(옛 인천중구 섬지역)" },
  { code: "2812500", name: "인천제물포구", region: "인천", note: "2026.7.1 신설(옛 인천중구 내륙 + 인천동구)" },
  { code: "2818500", name: "인천검단구", region: "인천", note: "2026.7.1 신설(옛 인천서구에서 분리)" },
  { code: "2871000", name: "인천강화군", region: "인천" },
  { code: "2872000", name: "인천옹진군", region: "인천" },
  { code: "2900000", name: "광주본청", region: "광주", note: "2026.7.1 전남광주통합특별시 출범 — 이후 본청 데이터는 전남광주본청(6100000)" },
  { code: "2911000", name: "광주동구", region: "광주" },
  { code: "2912000", name: "광주서구", region: "광주" },
  { code: "2913000", name: "광주남구", region: "광주" },
  { code: "2914000", name: "광주북구", region: "광주" },
  { code: "2915000", name: "광주광산구", region: "광주" },
  { code: "3000000", name: "대전본청", region: "대전" },
  { code: "3011000", name: "대전동구", region: "대전" },
  { code: "3012000", name: "대전중구", region: "대전" },
  { code: "3013000", name: "대전서구", region: "대전" },
  { code: "3014000", name: "대전유성구", region: "대전" },
  { code: "3015000", name: "대전대덕구", region: "대전" },
  { code: "3100000", name: "울산본청", region: "울산" },
  { code: "3111000", name: "울산중구", region: "울산" },
  { code: "3112000", name: "울산남구", region: "울산" },
  { code: "3113000", name: "울산동구", region: "울산" },
  { code: "3114000", name: "울산북구", region: "울산" },
  { code: "3171000", name: "울산울주군", region: "울산" },
  { code: "3200000", name: "세종본청", region: "세종" },
  { code: "4100000", name: "경기본청", region: "경기" },
  { code: "4111000", name: "경기수원시", region: "경기" },
  { code: "4112000", name: "경기성남시", region: "경기" },
  { code: "4120000", name: "경기고양시", region: "경기" },
  { code: "4129000", name: "경기용인시", region: "경기" },
  { code: "4115000", name: "경기부천시", region: "경기" },
  { code: "4119000", name: "경기안산시", region: "경기" },
  { code: "4114000", name: "경기안양시", region: "경기" },
  { code: "4123000", name: "경기남양주시", region: "경기" },
  { code: "4134000", name: "경기화성시", region: "경기" },
  { code: "4117000", name: "경기평택시", region: "경기" },
  { code: "4113000", name: "경기의정부시", region: "경기" },
  { code: "4125000", name: "경기시흥시", region: "경기" },
  { code: "4130000", name: "경기파주시", region: "경기" },
  { code: "4116000", name: "경기광명시", region: "경기" },
  { code: "4133000", name: "경기김포시", region: "경기" },
  { code: "4126000", name: "경기군포시", region: "경기" },
  { code: "4135000", name: "경기광주시", region: "경기" },
  { code: "4131000", name: "경기이천시", region: "경기" },
  { code: "4136000", name: "경기양주시", region: "경기" },
  { code: "4124000", name: "경기오산시", region: "경기" },
  { code: "4122000", name: "경기구리시", region: "경기" },
  { code: "4132000", name: "경기안성시", region: "경기" },
  { code: "4137000", name: "경기포천시", region: "경기" },
  { code: "4127000", name: "경기의왕시", region: "경기" },
  { code: "4128000", name: "경기하남시", region: "경기" },
  { code: "4138000", name: "경기여주시", region: "경기" },
  { code: "4118000", name: "경기동두천시", region: "경기" },
  { code: "4121000", name: "경기과천시", region: "경기" },
  { code: "4178000", name: "경기양평군", region: "경기" },
  { code: "4177000", name: "경기가평군", region: "경기" },
  { code: "4175000", name: "경기연천군", region: "경기" },
  { code: "4200000", name: "강원본청", region: "강원" },
  { code: "4211000", name: "강원춘천시", region: "강원" },
  { code: "4212000", name: "강원원주시", region: "강원" },
  { code: "4213000", name: "강원강릉시", region: "강원" },
  { code: "4214000", name: "강원동해시", region: "강원" },
  { code: "4215000", name: "강원태백시", region: "강원" },
  { code: "4216000", name: "강원속초시", region: "강원" },
  { code: "4217000", name: "강원삼척시", region: "강원" },
  { code: "4271000", name: "강원홍천군", region: "강원" },
  { code: "4272000", name: "강원횡성군", region: "강원" },
  { code: "4273000", name: "강원영월군", region: "강원" },
  { code: "4274000", name: "강원평창군", region: "강원" },
  { code: "4275000", name: "강원정선군", region: "강원" },
  { code: "4276000", name: "강원철원군", region: "강원" },
  { code: "4277000", name: "강원화천군", region: "강원" },
  { code: "4278000", name: "강원양구군", region: "강원" },
  { code: "4279000", name: "강원인제군", region: "강원" },
  { code: "4280000", name: "강원고성군", region: "강원" },
  { code: "4281000", name: "강원양양군", region: "강원" },
  { code: "4300000", name: "충북본청", region: "충북" },
  { code: "4314000", name: "충북청주시", region: "충북" },
  { code: "4312000", name: "충북충주시", region: "충북" },
  { code: "4313000", name: "충북제천시", region: "충북" },
  { code: "4372000", name: "충북보은군", region: "충북" },
  { code: "4373000", name: "충북옥천군", region: "충북" },
  { code: "4374000", name: "충북영동군", region: "충북" },
  { code: "4379000", name: "충북증평군", region: "충북" },
  { code: "4375000", name: "충북진천군", region: "충북" },
  { code: "4376000", name: "충북괴산군", region: "충북" },
  { code: "4377000", name: "충북음성군", region: "충북" },
  { code: "4378000", name: "충북단양군", region: "충북" },
  { code: "4400000", name: "충남본청", region: "충남" },
  { code: "4411000", name: "충남천안시", region: "충남" },
  { code: "4412000", name: "충남공주시", region: "충남" },
  { code: "4413000", name: "충남보령시", region: "충남" },
  { code: "4414000", name: "충남아산시", region: "충남" },
  { code: "4415000", name: "충남서산시", region: "충남" },
  { code: "4416000", name: "충남논산시", region: "충남" },
  { code: "4417000", name: "충남계룡시", region: "충남" },
  { code: "4418000", name: "충남당진시", region: "충남" },
  { code: "4471000", name: "충남금산군", region: "충남" },
  { code: "4473000", name: "충남부여군", region: "충남" },
  { code: "4474000", name: "충남서천군", region: "충남" },
  { code: "4475000", name: "충남청양군", region: "충남" },
  { code: "4476000", name: "충남홍성군", region: "충남" },
  { code: "4477000", name: "충남예산군", region: "충남" },
  { code: "4478000", name: "충남태안군", region: "충남" },
  { code: "4500000", name: "전북본청", region: "전북" },
  { code: "4511000", name: "전북전주시", region: "전북" },
  { code: "4512000", name: "전북군산시", region: "전북" },
  { code: "4513000", name: "전북익산시", region: "전북" },
  { code: "4514000", name: "전북정읍시", region: "전북" },
  { code: "4515000", name: "전북남원시", region: "전북" },
  { code: "4516000", name: "전북김제시", region: "전북" },
  { code: "4571000", name: "전북완주군", region: "전북" },
  { code: "4572000", name: "전북진안군", region: "전북" },
  { code: "4573000", name: "전북무주군", region: "전북" },
  { code: "4574000", name: "전북장수군", region: "전북" },
  { code: "4575000", name: "전북임실군", region: "전북" },
  { code: "4576000", name: "전북순창군", region: "전북" },
  { code: "4577000", name: "전북고창군", region: "전북" },
  { code: "4578000", name: "전북부안군", region: "전북" },
  { code: "4600000", name: "전남본청", region: "전남", note: "2026.7.1 전남광주통합특별시 출범 — 이후 본청 데이터는 전남광주본청(6100000)" },
  { code: "6100000", name: "전남광주본청", region: "전남광주", note: "2026.7.1 출범(전남광주통합특별시). 하위 시군구 코드는 기존 광주·전남 코드 유지" },
  { code: "4611000", name: "전남목포시", region: "전남" },
  { code: "4612000", name: "전남여수시", region: "전남" },
  { code: "4613000", name: "전남순천시", region: "전남" },
  { code: "4614000", name: "전남나주시", region: "전남" },
  { code: "4615000", name: "전남광양시", region: "전남" },
  { code: "4671000", name: "전남담양군", region: "전남" },
  { code: "4672000", name: "전남곡성군", region: "전남" },
  { code: "4673000", name: "전남구례군", region: "전남" },
  { code: "4674000", name: "전남고흥군", region: "전남" },
  { code: "4675000", name: "전남보성군", region: "전남" },
  { code: "4676000", name: "전남화순군", region: "전남" },
  { code: "4677000", name: "전남장흥군", region: "전남" },
  { code: "4678000", name: "전남강진군", region: "전남" },
  { code: "4679000", name: "전남해남군", region: "전남" },
  { code: "4680000", name: "전남영암군", region: "전남" },
  { code: "4681000", name: "전남무안군", region: "전남" },
  { code: "4682000", name: "전남함평군", region: "전남" },
  { code: "4683000", name: "전남영광군", region: "전남" },
  { code: "4684000", name: "전남장성군", region: "전남" },
  { code: "4685000", name: "전남완도군", region: "전남" },
  { code: "4686000", name: "전남진도군", region: "전남" },
  { code: "4687000", name: "전남신안군", region: "전남" },
  { code: "4700000", name: "경북본청", region: "경북" },
  { code: "4711000", name: "경북포항시", region: "경북" },
  { code: "4712000", name: "경북경주시", region: "경북" },
  { code: "4713000", name: "경북김천시", region: "경북" },
  { code: "4714000", name: "경북안동시", region: "경북" },
  { code: "4715000", name: "경북구미시", region: "경북" },
  { code: "4716000", name: "경북영주시", region: "경북" },
  { code: "4717000", name: "경북영천시", region: "경북" },
  { code: "4718000", name: "경북상주시", region: "경북" },
  { code: "4719000", name: "경북문경시", region: "경북" },
  { code: "4720000", name: "경북경산시", region: "경북" },
  { code: "4772000", name: "경북의성군", region: "경북" },
  { code: "4773000", name: "경북청송군", region: "경북" },
  { code: "4774000", name: "경북영양군", region: "경북" },
  { code: "4775000", name: "경북영덕군", region: "경북" },
  { code: "4776000", name: "경북청도군", region: "경북" },
  { code: "4777000", name: "경북고령군", region: "경북" },
  { code: "4778000", name: "경북성주군", region: "경북" },
  { code: "4779000", name: "경북칠곡군", region: "경북" },
  { code: "4780000", name: "경북예천군", region: "경북" },
  { code: "4781000", name: "경북봉화군", region: "경북" },
  { code: "4782000", name: "경북울진군", region: "경북" },
  { code: "4783000", name: "경북울릉군", region: "경북" },
  { code: "4800000", name: "경남본청", region: "경남" },
  { code: "4811000", name: "경남창원시", region: "경남" },
  { code: "4813000", name: "경남진주시", region: "경남" },
  { code: "4815000", name: "경남통영시", region: "경남" },
  { code: "4816000", name: "경남사천시", region: "경남" },
  { code: "4817000", name: "경남김해시", region: "경남" },
  { code: "4818000", name: "경남밀양시", region: "경남" },
  { code: "4819000", name: "경남거제시", region: "경남" },
  { code: "4820000", name: "경남양산시", region: "경남" },
  { code: "4871000", name: "경남의령군", region: "경남" },
  { code: "4872000", name: "경남함안군", region: "경남" },
  { code: "4873000", name: "경남창녕군", region: "경남" },
  { code: "4874000", name: "경남고성군", region: "경남" },
  { code: "4875000", name: "경남남해군", region: "경남" },
  { code: "4876000", name: "경남하동군", region: "경남" },
  { code: "4877000", name: "경남산청군", region: "경남" },
  { code: "4878000", name: "경남함양군", region: "경남" },
  { code: "4879000", name: "경남거창군", region: "경남" },
  { code: "4880000", name: "경남합천군", region: "경남" },
  { code: "4900000", name: "제주본청", region: "제주" },
];

/**
 * 자치단체명으로 코드 조회 (부분 일치)
 *
 * 검색 우선순위:
 * 1. 정확한 name 일치 (예: '서울종로구')
 * 2. region + name 부분 일치 (예: '인천 남동구', '인천남동구', '남동구')
 */
export function findLocalGovCode(query: string): LocalGov[] {
  // 공백 제거 + 시도 접미사 제거
  const normalized = query
    .replace(/\s+/g, "")
    .replace(/통합특별시|특별시|광역시|특별자치시|특별자치도/g, "")
    .replace(/도$/, "");

  // 1. 정확 일치 (예: "인천서구" → 인천서구)
  const exact = LOCAL_GOVS.filter((g) => g.name === normalized);
  if (exact.length > 0) return exact;

  // 2. endsWith 매칭 (예: "서구" → 인천서구, 부산서구, 대구서구)
  // includes 대신 endsWith를 써서 "서울강서구"가 "서구"에 매칭되는 문제 방지
  const endMatch = LOCAL_GOVS.filter((g) => g.name.endsWith(normalized));
  if (endMatch.length === 1) return endMatch;
  if (endMatch.length > 1) {
    // 여러 결과면 region으로 좁히기 시도
    // normalized에서 region 추출 (예: "인천서구" → region="인천")
    for (const gov of endMatch) {
      if (gov.region && normalized.startsWith(gov.region)) {
        return [gov];
      }
    }
    return endMatch; // 여전히 여러 개면 전부 반환 (AI가 선택)
  }

  // 3. name이 query를 포함 (fallback)
  const contains = LOCAL_GOVS.filter((g) => g.name.includes(normalized));
  if (contains.length > 0) return contains;

  // 4. region(시도) + name 조합 매칭
  for (const gov of LOCAL_GOVS) {
    if (!gov.region) continue;
    const combined = gov.region + gov.name.replace(gov.region, "");
    if (combined === normalized) return [gov];
  }

  return [];
}

/**
 * 자치단체 코드 단일 반환 (다중 매칭 시 에러 발생)
 *
 * 도구 핸들러에서 사용: const code = resolveLocalGov("서구");
 * 여러 매칭이면 에러 메시지에 후보 목록 포함 → AI가 정확한 이름으로 재시도
 */
export function resolveLocalGov(query: string): { code: string; name: string } {
  const matches = findLocalGovCode(query);

  if (matches.length === 0) {
    throw new Error(`"${query}"에 해당하는 자치단체를 찾을 수 없습니다. search_local_gov 도구로 정확한 명칭을 먼저 확인하세요.`);
  }

  if (matches.length === 1) {
    return { code: matches[0].code, name: matches[0].name };
  }

  // 여러 매칭: 후보 목록을 에러 메시지에 포함
  const candidates = matches
    .slice(0, 10)
    .map((m) => `${m.name}(${m.region || ""})`)
    .join(", ");
  throw new Error(
    `"${query}"에 해당하는 자치단체가 ${matches.length}건 있습니다: ${candidates}. ` +
    `정확한 명칭(예: "인천서구")을 입력하세요.`
  );
}
