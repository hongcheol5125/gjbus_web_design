
/* ==================================
   s: stn search
================================== */

/* 1. 정류소 데이터
   형식: 정류소명|정류소번호|방향
   실제 API 연동 전까지 샘플 사용 */
const STOP_DATA = `
시청광주청사|2233|한국은행 방향
시청광주청사|2232|계수 방향
시청역1번출구|2242|시청 방향
시청역2번출구|2241|지적공사 방향
구시청사거리|1709|서방사거리 방향
구시청사거리|4591|중흥1동주민센터 방향
나주시청||나주교육지원청 방향
나주시청||나주문화예술회관 방향
나주시청년센터||고동교차로 방향
나주시청년센터||송월동행정복지센터 방향
광주과학기술원후문||
첨단3지구제일풍경채(광주방향)||
광주종합버스터미널||
양동시장역(북)||
용봉쌍용아파트||
대촌중학교||
풍숙||
`;

const stops = STOP_DATA.trim().split('\n').map(row => {
  const [name, no, dir] = row.split('|');
  return { name, no, dir };
});

/* 내 주변 정류소 (샘플) */
const NEARBY_STOPS = stops.slice(0, 4);


/* 2. 도착 정보 (샘플)
   형식: 노선번호|유형코드|저상여부|현재위치|남은시간(분, '곧'=곧 도착)|남은정류소 */
const ARRIVAL_DATA = `
01|2|0|경신여고|14|8정류소 전
13|3|0|운암도서관|25|14정류소 전
22|2|0|동천동행정복지센터|12|6정류소 전
38|2|1|버들마을|5|2정류소 전
39|2|1|계수|곧|1정류소 전
45|2|1|운천저수지|7|3정류소 전
50|3|1|5.18기념공원|곧|1정류소 전
62|3|0|칠성마을사거리|9|5정류소 전
63|3|0|동천우미린아파트|13|7정류소 전
64|3|0|모아제일아파트|4|2정류소 전
68|3|0|무진중|23|13정류소 전
73|3|0|5.18기념공원|곧|1정류소 전
82|3|0|우편집중국|31|11정류소 전
89|3|0|현대자동차|13|6정류소 전
518|3|0|전남여고|33|16정류소 전
1001|8|0|우산주공1단지|28|10정류소 전
1003|1|1|광천동우체국|9|3정류소 전
`;

const STN_KIND = { 1: '급행', 2: '간선', 3: '지선', 4: '마을', 6: '광역', 8: '직행' };

const arrivals = ARRIVAL_DATA.trim().split('\n').map(row => {
  const [no, kind, low, pos, eta, loc] = row.split('|');
  return { no, kind, low: low === '1', pos, eta, loc };
});


/* 3. 화면 */
document.addEventListener('DOMContentLoaded', function () {

  const $ = id => document.getElementById(id);

  const input = $('stnQuery');
  const clear = $('stnClear');
  const nearbyBtn = $('stnNearbyBtn');
  const listView = $('stnListView');
  const detail = $('stnDetail');

  if (!input) return;

  let current = [];

  // 지도 안내 문구
  function setMapHead(title, sub) {
    $('stnMapTitle').textContent = title;
    $('stnMapSub').textContent = sub;
  }

  // 첫 화면
  function showIdle() {
    $('stnIdle').hidden = false;
    $('stnResultHead').hidden = true;
    $('stnResult').hidden = true;
    setMapHead('정류소 지도', '정류소를 검색하면 위치를 지도에 표시해요.');
  }

  // 목록 그리기
  function showList(list, label) {
    current = list;

    $('stnIdle').hidden = true;
    $('stnResultHead').hidden = false;
    $('stnResult').hidden = false;
    $('stnResultLabel').textContent = label;
    $('stnResultCount').textContent = list.length;
    $('stnEmpty').hidden = list.length > 0;

    $('stnList').innerHTML = list.map((stop, i) => `
      <button type="button" class="stn_item" role="listitem" data-index="${i}">
        <strong class="stn_item_name">${stop.name}</strong>
        <span class="stn_item_dir">${[stop.dir, stop.no].filter(Boolean).join(' · ')}</span>
      </button>
    `).join('');

    setMapHead(`${label} ${list.length}곳`, '목록에 마우스를 올리면 지도에서 위치를 알려줘요.');
  }

  // 검색
  function search(value) {
    input.value = value;
    clear.hidden = !value;
    nearbyBtn.classList.remove('active');
    nearbyBtn.setAttribute('aria-pressed', 'false');

    const q = value.trim();

    if (q.length < 2) {
      showIdle();
      return;
    }

    showList(stops.filter(s => s.name.includes(q) || s.no.includes(q)), '검색 결과');
  }

  // 상세 보기
  function showDetail(stop) {
    listView.hidden = true;
    detail.hidden = false;

    $('stnDetailName').textContent = stop.name;
    $('stnDetailDir').textContent = stop.dir;
    $('stnDetailNo').textContent = stop.no ? `정류소 번호 ${stop.no}` : '';
    $('stnDetailNo').hidden = !stop.no;

    const now = new Date();
    $('stnLiveTime').textContent = `${now.toTimeString().slice(0, 8)} 기준 · ${arrivals.length}대`;

    $('stnArrivals').innerHTML = arrivals.map(bus => `
      <div class="stn_bus">
        <div class="stn_bus_left">
          <div class="stn_bus_head">
            <span class="stn_bus_route">${bus.no}</span>
            <span class="ln_item_type ln_type_k${bus.kind}">${STN_KIND[bus.kind] || ''}</span>
            ${bus.low ? '<span class="ln_item_low" title="저상버스">저상</span>' : ''}
          </div>
          <div class="stn_bus_meta">현재위치 ${bus.pos}</div>
        </div>
        <div class="stn_bus_right">
          ${bus.eta === '곧'
            ? '<div class="stn_bus_soon">곧 도착</div>'
            : `<div class="stn_bus_eta"><b>${bus.eta}</b>분</div>`}
          <div class="stn_bus_loc">${bus.loc}</div>
        </div>
      </div>
    `).join('');

    detail.parentElement.scrollTop = 0;
    setMapHead(stop.name, stop.dir);
  }

  // 이벤트
  input.addEventListener('input', () => search(input.value));

  clear.addEventListener('click', () => {
    search('');
    input.focus();
  });

  document.querySelectorAll('.ln_recent_chip').forEach(chip => {
    chip.addEventListener('click', () => search(chip.textContent.trim()));
  });

  nearbyBtn.addEventListener('click', () => {
    input.value = '';
    clear.hidden = true;
    nearbyBtn.classList.add('active');
    nearbyBtn.setAttribute('aria-pressed', 'true');
    showList(NEARBY_STOPS, '내 주변 정류소');
  });

  $('stnList').addEventListener('click', e => {
    const item = e.target.closest('.stn_item');
    if (item) showDetail(current[item.dataset.index]);
  });

  $('stnDetailBack').addEventListener('click', () => {
    detail.hidden = true;
    listView.hidden = false;
    if (current.length) {
      setMapHead(`${$('stnResultLabel').textContent} ${current.length}곳`, '목록에 마우스를 올리면 지도에서 위치를 알려줘요.');
    }
  });
});

/* ==================================
   e: stn search
================================== */
