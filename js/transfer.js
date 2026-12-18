
/* ==================================
   s: transfer search
================================== */

/* 1. 정류소 데이터 (샘플)
   형식: 정류소명|방향 */
const TR_STOP_DATA = `
구시청사거리|서방사거리 방향
구시청사거리|중흥1동주민센터 방향
나주시청|나주교육지원청 방향
나주시청|나주문화예술회관 방향
나주시청년센터|고동교차로 방향
나주시청년센터|송월동행정복지센터 방향
시청광주청사|계수 방향
시청광주청사|한국은행 방향
시청역1번출구|시청 방향
시청역2번출구|지적공사 방향
광주역|삼성콜센터 방향
광주역|신안사거리 방향
광주역(남)|NC백화점 방향
광주역(동)|순복음교회 방향
남광주역|양림휴먼시아2차 방향
남광주역|전남대병원/남광주시장 방향
남광주역1번출구|학동시장 방향
서광주역|동산교차로 방향
서광주역종점|
`;

const trStops = TR_STOP_DATA.trim().split('\n').map(row => {
  const [name, dir] = row.split('|');
  return { name, dir: dir || '' };
});


/* 2. 환승 결과 (샘플)
   형식: 첫노선|유형|배차 > 환승노선|유형|배차 > 환승지점 > 소요정류소
   유형: 1 급행, 2 간선, 3 지선, 4 마을, 6 광역, 8 직행 */
const TR_ROUTE_DATA = `
08|2|25~40>64|3|25~30>전남대동문>39
08|2|25~40>98|2|20~28>중흥초교>49
08|2|25~40>98-1|2|20~28>중흥초교>49
08|2|25~40>55|3|20~35>중흥초교>49
08|2|25~40>518|3|35~50>중흥초교>49
08|2|25~40>30|2|16~23>중흥초교>49
08|2|25~40>1187|3|33~39>중흥초교>49
08|2|25~40>49|3|25~35>삼성콜센터>60
08|2|25~40>87|3|20~35>말바우시장(남)>58
08|2|25~40>57|3|12~20>국제고>59
48|3|22~30>55|3|20~35>중흥삼거리역2번출구>78
08|2|25~40>72|3|22~30>송암산단입구>101
08|2|25~40>1003|1|20~30>동부소방서>89
08|2|25~40>228|3|25~40>삼성콜센터>143
`;

const TR_KIND = { 1: '급행', 2: '간선', 3: '지선', 4: '마을', 6: '광역', 8: '직행' };

const trRoutes = TR_ROUTE_DATA.trim().split('\n').map(row => {
  const [first, second, via, count] = row.split('>');
  const toBus = str => {
    const [no, kind, gap] = str.split('|');
    return { no, kind, gap };
  };
  return { first: toBus(first), second: toBus(second), via, count };
});


/* 3. 화면 */
document.addEventListener('DOMContentLoaded', function () {

  const $ = id => document.getElementById(id);

  const form = $('trForm');
  if (!form) return;

  const startInput = $('trStart');
  const endInput = $('trEnd');
  const views = { idle: $('trIdle'), pick: $('trPick'), result: $('trResult') };

  let startList = [];
  let endList = [];
  let picked = { start: null, end: null };

  function showView(name) {
    Object.entries(views).forEach(([key, el]) => { el.hidden = key !== name; });
    $('trIdle').closest('.ln_side').scrollTop = 0;
  }

  function setMapHead(title, sub) {
    $('trMapTitle').textContent = title;
    $('trMapSub').textContent = sub;
  }

  // 정류소 후보 목록
  function renderPick(listEl, list, type) {
    listEl.innerHTML = list.length
      ? list.map((stop, i) => `
          <label class="tr_pick_item">
            <input type="radio" name="tr_${type}" value="${i}">
            <span class="tr_pick_text">
              <strong>${stop.name}</strong>
              ${stop.dir ? `<span>${stop.dir}</span>` : ''}
            </span>
          </label>
        `).join('')
      : '<p class="tr_pick_empty">검색된 정류소가 없습니다.</p>';
  }

  function updateRouteBtn() {
    $('trRouteBtn').disabled = !(picked.start && picked.end);
  }

  // 1단계: 정류소 검색
  form.addEventListener('submit', e => {
    e.preventDefault();

    const s = startInput.value.trim();
    const t = endInput.value.trim();

    if (!s || !t) {
      (!s ? startInput : endInput).focus();
      return;
    }

    startList = trStops.filter(stop => stop.name.includes(s));
    endList = trStops.filter(stop => stop.name.includes(t));
    picked = { start: null, end: null };

    $('trStartCount').textContent = startList.length;
    $('trEndCount').textContent = endList.length;
    renderPick($('trStartList'), startList, 'start');
    renderPick($('trEndList'), endList, 'end');
    updateRouteBtn();

    showView('pick');
    setMapHead('정류소 선택', '출발·도착 정류소를 하나씩 선택해 주세요.');
  });

  // 후보 선택
  $('trStartList').addEventListener('change', e => {
    picked.start = startList[e.target.value];
    updateRouteBtn();
  });
  $('trEndList').addEventListener('change', e => {
    picked.end = endList[e.target.value];
    updateRouteBtn();
  });

  // 2단계: 환승노선 검색
  $('trRouteBtn').addEventListener('click', () => {
    if (!picked.start || !picked.end) return;

    const from = picked.start.name;
    const to = picked.end.name;

    startInput.value = from;
    endInput.value = to;
    $('trResultFrom').textContent = from;
    $('trResultTo').textContent = to;
    $('trResultCount').textContent = trRoutes.length;

    const busTag = bus => `
      <div class="tr_bus">
        <div class="tr_bus_head">
          <span class="tr_bus_no">${bus.no}</span>
          <span class="ln_item_type ln_type_k${bus.kind}">${TR_KIND[bus.kind] || ''}</span>
        </div>
        <span class="tr_bus_gap">배차 ${bus.gap}분</span>
      </div>
    `;

    $('trCards').innerHTML = trRoutes.map(route => `
      <div class="tr_card">
        <div class="tr_card_buses">
          ${busTag(route.first)}
          <span class="tr_card_arrow" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>
          </span>
          ${busTag(route.second)}
        </div>
        <ol class="tr_path">
          <li><i class="tr_dot tr_dot_start"></i>${from}</li>
          <li class="tr_path_via"><i class="tr_dot tr_dot_via"></i>${route.via}<em>환승</em></li>
          <li><i class="tr_dot tr_dot_end"></i>${to}</li>
        </ol>
        <div class="tr_card_foot">
          <span>소요정류소 <b>총 ${route.count}개</b></span>
          <a href="line_search.html" class="tr_card_link">노선보기</a>
        </div>
      </div>
    `).join('');

    showView('result');
    setMapHead(`${from} → ${to}`, `환승노선 ${trRoutes.length}건`);
  });

  // 다시 선택
  $('trBack').addEventListener('click', () => {
    showView('pick');
    setMapHead('정류소 선택', '출발·도착 정류소를 하나씩 선택해 주세요.');
  });

  // 출발·도착 바꾸기
  $('trSwap').addEventListener('click', () => {
    [startInput.value, endInput.value] = [endInput.value, startInput.value];
  });

  // 초기화
  $('trReset').addEventListener('click', () => {
    startInput.value = '';
    endInput.value = '';
    picked = { start: null, end: null };
    showView('idle');
    setMapHead('환승 지도', '출발·도착 정류소를 선택하면 지도에 표시해요.');
    startInput.focus();
  });
});

/* ==================================
   e: transfer search
================================== */
