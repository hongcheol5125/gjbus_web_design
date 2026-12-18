
/* ==================================
   s: line search
================================== */

/* 1. 노선 데이터
   형식: 노선번호|유형코드|저상여부(1/0)|기점↔종점
   유형코드: 1 급행, 2 간선, 3 지선, 4 마을, 6 광역, 8 직행
   실제 API 연동 전까지 샘플 사용 */
const LINE_DATA = `
01|2|1|세하동 ↔ 무등산국립공원(증심사)
03|2|1|첨단공영차고지 ↔ 조선대해오름관
급행03|1|1|첨단공영차고지 ↔ 조선대해오름관
05|2|1|첨단공영차고지 ↔ 덕남마을 입구
급행05|1|1|첨단공영차고지 ↔ 덕남마을 입구
06|2|1|장등동 ↔ 하칠석.고싸움전수관
급행06|1|1|장등동 ↔ 매월동(동)
07|2|1|송암공단(세영운수) → 송원대
08|2|1|송암공단(세영운수) → 송원대
09|2|1|첨단공영차고지 ↔ 무등산국립공원(증심사)
10|3|0|첨단공영차고지 ↔ 진곡산단
10-1|3|0|첨단공영차고지 ↔ 송산유원지(종점)
11|2|1|세하동 ↔ 월남동
12|2|1|하남고등학교 ↔ 월남동
13|3|0|송암공단(을로운수) → 송암산단입구
14|3|1|호남대학교 ↔ 비엔날레전시관
15|2|1|월남동 ↔ 태령
16|2|1|국립광주과학관 ↔ 매월동(동)
17|2|1|장등동 ↔ 서광주역종점
18|2|1|하남고등학교 ↔ 장등동
19|2|1|장등동 ↔ 평동3산단종점
20|3|0|첨단삼성전자 ↔ 월드컵경기장
20-1|3|1|첨단삼성전자 ↔ 월드컵경기장
22|2|1|첨단삼성전자 ↔ 덕남마을 입구
23|2|1|국립광주과학관 ↔ 장등동
24|2|1|호남대학교 ↔ 살레시오고/교통문화연수원
25|2|1|월남동 ↔ 남부대시립국제수영장
26|2|1|매월동(북) ↔ 용전
27|2|1|첨단공영차고지 ↔ 조선대해오름관
28|2|1|매월동(동) ↔ 살레시오고/교통문화연수원
29|2|0|도산동 ↔ 살레시오고/교통문화연수원
30|2|1|국립광주과학관 ↔ 조선대해오름관
31|3|0|송암공단(을로운수) → 송원대
33|2|0|도산동 ↔ 살레시오고/교통문화연수원
34|2|1|국립광주과학관 ↔ 무등산국립공원(증심사)
35|3|1|장등동 ↔ 용산지구모아엘가에듀파크
36|2|1|장등동 ↔ 서광주역종점
37|2|1|송산유원지(종점) ↔ 월남동
38|2|1|송산유원지(종점) ↔ 살레시오고/교통문화연수원
39|2|1|서광주역 → 서광주역종점
40|3|1|첨단공영차고지 ↔ 도산동
41|3|1|세하동 ↔ 광주여대.유니버시아드체육관
43|3|0|첨단공영차고지 ↔ 대한적십자사
45|2|1|평동3산단종점 ↔ 조선대해오름관
46|2|1|앰코코리아 ↔ 서광주역종점
47|2|1|장등동 ↔ 덕남마을 입구
47-1|2|1|장등동 ↔ 덕남마을 입구
48|3|1|첨단공영차고지 ↔ 천교
49|3|0|첨단공영차고지 ↔ 천교
50|3|1|월남동 ↔ 덕흥동
51|2|1|첨단공영차고지 ↔ 용산지구모아엘가에듀파크
53|3|0|장등동 ↔ 광주종합버스터미널
53-1|3|0|장등동 ↔ 광주종합버스터미널
54|2|1|대한적십자사 ↔ 무등산국립공원(증심사)
55|3|0|장등동 ↔ 덕남마을 입구
56|3|0|무등산국립공원(증심사) ↔ 천교
57|3|0|살레시오고/교통문화연수원 ↔ 양동시장역(천변)
58|2|1|주남 → 월남동
59|3|0|송암공단(세영운수) → 송암산단입구
60|3|0|효령노인복지타운 ↔ 광주종합버스터미널
61|3|0|하칠석.고싸움전수관 ↔ 선교지구종점
62|3|0|세하동 ↔ 도산동
63|3|0|승촌 ↔ 대한적십자사
64|3|0|송암공단(을로운수) → 송암산단입구
66|3|1|내남 ↔ 이동
68|3|1|송암공단(을로운수) → 송원대
69|3|0|승촌 ↔ 양동시장역(천변)
70|3|0|승촌 ↔ 백운우체국
70-1|3|0|승촌 ↔ 양동시장역(천변)
71(봉학방면)|3|0|매월동(북) ↔ 불암
71(서창방면)|3|0|매월동(북) ↔ 불암
72|3|0|송암공단(세영운수) → 송암산단입구
73|3|1|평동3산단종점 ↔ 도동
74|3|0|송암공단(을로운수) → 송암산단입구
75|3|0|평동3산단종점 ↔ 노대
76|3|0|송암공단(세영운수) → 송원대
77|3|0|도동 ↔ 천교
78|3|0|세하동 ↔ 용산지구모아엘가에듀파크
79(봉선경유.풍암순환)|3|0|송암공단(세영운수) → 송원대
79(풍암경유.봉선순환)|3|0|송암공단(세영운수) → 송원대
80|2|1|송암공단(세영운수) → 송원대
81|3|0|장등마을 ↔ 양동시장역(천변)
82|3|0|국립광주과학관 ↔ 서광주역종점
84|3|0|송강정종점 ↔ 양동시장역(천변)
85|3|0|효령노인복지타운(종점) → 효령노인복지타운
87|3|0|청풍수련장 ↔ 양동시장역(천변)
88|3|0|장등동 ↔ 양동시장역(천변)
89|3|0|오룡 ↔ 양동시장역(천변)
90|3|0|평동3산단종점 ↔ 원사호마을
91|3|0|첨단공영차고지 ↔ 오룡
92|3|0|도산동 ↔ 동림마을
92(왕동경유.동림순환)|3|0|도산동 ↔ 도산지구대
93|3|0|요기동 → 요기동종점
93-1|3|0|요기동 → 요기동종점
94|3|1|첨단공영차고지 ↔ 도산동
95|3|0|세하동 ↔ 봉정마을
96|3|0|도산동 ↔ 빛그린근린공원
96-1|3|0|도산동 ↔ 빛그린근린공원
97|3|0|도산동 ↔ 빛그린근린공원
97(빛그린산단출근)|3|0|광주종합버스터미널 → 수성
98|2|1|도산동 ↔ 무등산국립공원(증심사)
98-1|2|1|도산동 ↔ 무등산국립공원(증심사)
170|3|0|무등산국립공원(증심사) ↔ 도래마을
177|3|0|도곡온천단지 ↔ 천교
184|3|0|장등동 ↔ 수북
187|3|1|장등동 ↔ 금곡마을
192|3|0|첨단삼성전자 ↔ 장성마산
193|3|0|첨단삼성전자 ↔ 남면사무소
196|3|0|진곡산단 ↔ 정렬사
196(출근)|3|1|운남삼성아파트 → 진곡산단
196-1|3|0|진곡산단 ↔ 정렬사
196-1(출근)|3|1|운남삼성아파트 → 진곡산단
196-2|3|0|진곡산단 ↔ 정렬사
197|3|0|도산동 ↔ 삼서면사무소
228|3|0|동림삼익아파트(북) ↔ 도웅리1구
419|3|1|살레시오고/교통문화연수원 ↔ 충장로5가입구
518|3|0|효령노인복지타운 → 효령노인복지타운(종점)
마을700|4|0|평동우체국(동) ↔ 건국지구대
마을715|4|0|대촌한일베라체 ↔ 예술의거리입구
마을720|4|0|응암공원 ↔ 시립하남도서관
마을760|4|0|양동시장역(천변) ↔ 풍암SK뷰
마을777(주말운행)|4|0|우치공원 ↔ 전남대용봉탑
마을777(평일운행)|4|0|살레시오고 ↔ 전남대용봉탑
마을788|4|0|남부대시립국제수영장 ↔ 시화문화마을문화관
1001|8|0|장등동 ↔ 한국에너지공과대학교
1001(출근)|8|0|공항역6번출구 → 한국에너지공과대학교
1002|8|0|첨단공영차고지 ↔ 한국에너지공과대학교
1003|1|1|세하동 ↔ 화순전남대병원의과대학
1187|3|0|덕흥동 ↔ 무등산국립공원(원효사)
담양1-1|6|0|대인광장(동) → 외동
담양1-2|6|0|대인광장(동) → 창평훈련장
담양2-1|6|0|
담양2-2|6|0|광주종합버스터미널 → 장단마을
담양2-3|6|0|
담양2-4|6|0|
담양2-5|6|0|광주종합버스터미널 → 장단마을
담양3-1|6|0|
담양3-2|6|0|
담양4-1|6|0|대인광장(동) → 담양터미널
담양4-2|6|0|
담양4-3|6|0|대인광장(동) → 담양터미널
담양4-8|6|0|대인광장(동) → 담양터미널
담양5-1|6|0|대인광장(동) → 담양터미널
담양5-2|6|0|
담양5-4|6|0|
담양5-5|6|0|
담양6-1|6|0|
담양6-2|6|0|대인광장(동) → 산정
담양7-1|6|0|대인광장(동) → 시목
담양7-2|6|0|
담양8-1|6|0|
나주160|6|0|석기네 ↔ 문흥종점
나주161|6|0|석기네 ↔ 공항
화순200|6|0|
화순200-1|6|0|
화순216|6|0|
화순217|6|0|
화순217-1|6|0|
화순218|6|0|
화순218-1|6|0|
담양311|6|0|
담양311-1|6|0|
담양311-2|6|0|
담양311-3|6|0|
담양311-4|6|0|
화순318|6|0|
화순318-1|6|0|
담양322|6|0|
담양322-1|6|0|
담양322-2|6|0|
함평500|6|0|
나주600|6|0|나주터미널 ↔ 송정파출소(북)
나주601|6|0|나주터미널 ↔ 송정파출소(북)
나주602|6|0|나주터미널 ↔ 평동역(동)
나주997|6|0|영산포터미널 ↔ 전남대동문
나주998|6|0|영산포터미널 ↔ 전남대동문
나주999|6|0|영산포터미널 ↔ 전남대동문
화순1111|6|0|광주종합버스터미널 → 대리교통광장(서)
`;

const LINE_KIND = {
  1: '급행',
  2: '간선',
  3: '지선',
  4: '마을',
  6: '광역',
  8: '직행'
};

const lines = LINE_DATA.trim().split('\n').map(row => {
  const [no, kind, low, desc] = row.split('|');
  return { no, kind, low: low === '1', desc: desc || '' };
});


/* 2. 상태 */
const lnState = {
  query: '',
  kind: ''
};


/* 3. 목록 그리기 */
function renderLineList() {

  const list = document.getElementById('lnList');
  const count = document.getElementById('lnListCount');
  const label = document.getElementById('lnListLabel');

  if (!list) return;

  const q = lnState.query.trim().toLowerCase();

  // data-mark="false" 이면 체크 표시(□) 없이 그림 (bus_location)
  const showMark = list.dataset.mark !== 'false';

  // data-low="true" 이면 저상버스 노선만 (line_search_low)
  const lowOnly = list.dataset.low === 'true';
  const allLabel = lowOnly ? '저상버스 노선' : '전체 노선';

  const result = lines.filter(line => {
    if (lowOnly && !line.low) return false;
    if (lnState.kind && line.kind !== lnState.kind) return false;
    if (!q) return true;
    return line.no.toLowerCase().includes(q) || line.desc.toLowerCase().includes(q);
  });

  list.innerHTML = result.length
    ? result.map(line => `
        <button type="button" class="ln_item">
          <span class="ln_item_head">
            ${showMark ? '<span class="ln_item_mark" aria-hidden="true"></span>' : ''}
            <span class="ln_item_no">${line.no}</span>
            <span class="ln_item_type ln_type_k${line.kind}">${LINE_KIND[line.kind] || ''}</span>
            ${line.low ? '<span class="ln_item_low" title="저상버스 운행 노선">저상</span>' : ''}
          </span>
          <span class="ln_item_desc">${line.desc}</span>
        </button>
      `).join('')
    : '<p class="ln_empty">검색 결과가 없습니다.</p>';

  count.textContent = result.length;
  label.textContent = q ? '검색 결과' : allLabel;
}


/* 4. 이벤트 */
document.addEventListener('DOMContentLoaded', function () {

  const input = document.getElementById('lnQuery');
  const clear = document.getElementById('lnClear');
  const filterBtn = document.getElementById('lnFilterBtn');
  const filterMenu = document.getElementById('lnFilterMenu');
  const filterLabel = document.getElementById('lnFilterLabel');

  if (!input) return;

  // 검색어 입력
  function setQuery(value) {
    input.value = value;
    lnState.query = value;
    clear.hidden = !value;
    renderLineList();
  }

  input.addEventListener('input', () => setQuery(input.value));

  // 검색어 지우기
  clear.addEventListener('click', () => {
    setQuery('');
    input.focus();
  });

  // 최근 검색 칩
  document.querySelectorAll('.ln_recent_chip').forEach(chip => {
    chip.addEventListener('click', () => setQuery(chip.textContent.trim()));
  });

  // 유형 필터 열기/닫기
  function toggleMenu(open) {
    filterMenu.hidden = !open;
    filterBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    filterBtn.classList.toggle('active', open);
  }

  filterBtn.addEventListener('click', e => {
    e.stopPropagation();
    toggleMenu(filterMenu.hidden);
  });

  // 유형 선택
  filterMenu.querySelectorAll('.ln_filter_opt').forEach(opt => {
    opt.addEventListener('click', () => {
      filterMenu.querySelectorAll('.ln_filter_opt').forEach(o => o.setAttribute('aria-selected', 'false'));
      opt.setAttribute('aria-selected', 'true');
      lnState.kind = opt.dataset.kind;
      filterLabel.textContent = opt.textContent.trim();
      toggleMenu(false);
      renderLineList();
    });
  });

  // 바깥 클릭 / ESC 시 닫기
  document.addEventListener('click', e => {
    if (!e.target.closest('.ln_filter')) toggleMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') toggleMenu(false);
  });

  renderLineList();
});

/* ==================================
   e: line search
================================== */
