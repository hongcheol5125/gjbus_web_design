
/* ==================================
   s: bus time (운행시간표)
   - 노선 목록은 line_search.js 의 lines, LINE_KIND 를 함께 사용
================================== */

/* 1. 시간표 데이터 (샘플)
   노선번호: [기점 출발 시각들, 종점 출발 시각들]
   시각 뒤 L = 저상버스, R = 비고 있음
   실제 API 연동 전까지 01번만 샘플 사용 */
const TIMETABLE = {
  '01': [
    '05:40 06:00 06:20 06:37 06:54 07:11 07:28 07:45 08:02 08:24 08:46 09:11 09:36 09:58 10:20 10:41 11:02 11:23 11:43 12:03 12:23 12:44 13:05 13:26 13:47 14:08 14:29 14:50 15:10 15:30 15:50 16:10 16:30 16:50 17:10 17:30 17:50 18:11 18:32 18:53 19:14 19:36 19:59 20:22 20:45 21:08 21:31 21:53 22:15',
    '05:40 06:05 06:25 06:45 07:03 07:22 07:41 07:58 08:22 08:46 09:10 09:30 09:50 10:10 10:30 10:50 11:10 11:30 11:50 12:10 12:30 12:50 13:10 13:30 13:50 14:11 14:32 14:53 15:14 15:36 15:58 16:20 16:42 17:04 17:26 17:47 18:08 18:29 18:50 19:11 19:32 19:53 20:14 20:35 20:56 21:17 21:38 21:59 22:20'
  ]
};

const WEEK = ['일', '월', '화', '수', '목', '금', '토'];


/* 2. 도우미 */
function parseTimes(str) {
  return str.trim().split(/\s+/).map(t => {
    const [hh, mm] = t.slice(0, 5).split(':').map(Number);
    return { min: hh * 60 + mm, hh, mm, low: t.includes('L'), note: t.includes('R') };
  });
}

function pad(n) {
  return String(n).padStart(2, '0');
}

function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function dateText(d) {
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEK[d.getDay()]})`;
}

function splitEnds(desc) {
  const parts = desc.split(/\s*[↔→]\s*/);
  return [parts[0] || '기점', parts[1] || '종점'];
}

// 기점/종점 시간표 통계
function getStats(times) {
  if (!times.length) return null;
  const gaps = times.slice(1).map((t, i) => t.min - times[i].min);
  const first = times[0];
  const last = times[times.length - 1];
  return {
    first: `${pad(first.hh)}:${pad(first.mm)}`,
    last: `${pad(last.hh)}:${pad(last.mm)}`,
    gap: gaps.length ? `${Math.min(...gaps)}~${Math.max(...gaps)}분` : '-',
    count: `${times.length}회`
  };
}


/* 3. 화면 */
document.addEventListener('DOMContentLoaded', function () {

  const $ = id => document.getElementById(id);

  const input = $('ttQuery');
  if (!input || typeof lines === 'undefined') return;

  const today = new Date();
  const state = {
    line: null,
    dir: 0,
    compare: false,
    date: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
    calMonth: null,
    calPick: null
  };


  /* 노선 검색 */
  function renderResults() {
    const q = input.value.trim();
    $('ttClear').hidden = !q;

    if (!q) {
      $('ttResults').hidden = true;
      return;
    }

    const list = lines.filter(l => l.no.includes(q)).slice(0, 30);

    $('ttResults').innerHTML = list.length
      ? list.map(l => `
          <button type="button" class="tt_result" data-no="${l.no}">
            <span class="tt_result_head">
              <strong>${l.no}</strong>
              <span class="ln_item_type ln_type_k${l.kind}">${LINE_KIND[l.kind] || ''}</span>
            </span>
            <span class="tt_result_desc">${l.desc || '&nbsp;'}</span>
          </button>
        `).join('')
      : '<p class="tt_results_empty">검색된 노선이 없습니다.</p>';

    $('ttResults').hidden = false;
  }

  function selectLine(no) {
    const line = lines.find(l => l.no === no);
    if (!line) return;

    state.line = line;
    state.dir = 0;

    input.value = '';
    $('ttClear').hidden = true;
    $('ttResults').hidden = true;

    const data = TIMETABLE[line.no];
    const s = data ? getStats(parseTimes(data[0])) : null;

    $('ttRoute').hidden = false;
    $('ttRouteNo').textContent = line.no;
    $('ttRouteType').textContent = LINE_KIND[line.kind] || '';
    $('ttRouteType').className = `ln_item_type ln_type_k${line.kind}`;
    $('ttRouteDesc').textContent = [line.desc, s && `${s.first}~${s.last}`, s && `배차 ${s.gap}`].filter(Boolean).join(' · ');

    renderTable();
  }


  /* 시간표 */
  function hourBlocks(times, isToday, nextMin) {
    const nowMin = today.getHours() * 60 + today.getMinutes();
    const byHour = {};
    times.forEach(t => { (byHour[t.hh] = byHour[t.hh] || []).push(t); });

    return Object.keys(byHour).map(Number).sort((a, b) => a - b).map(hh => {
      const mins = byHour[hh];
      const hourPast = isToday && mins.every(t => t.min < nowMin);
      const hourNow = isToday && mins.some(t => t.min === nextMin);

      return `
        <div class="tt_hour${hourPast ? ' is_past' : ''}${hourNow ? ' is_now' : ''}">
          <div class="tt_hour_label"><b>${hh}</b>시 <span>${mins.length}대</span></div>
          <div class="tt_mins">
            ${mins.map(t => {
              const cls = ['tt_min'];
              if (isToday && t.min < nowMin) cls.push('is_past');
              if (t.min === nextMin) cls.push('is_next');
              if (t.low) cls.push('is_low');
              if (t.note) cls.push('is_note');
              return `<span class="${cls.join(' ')}">${pad(t.mm)}</span>`;
            }).join('')}
          </div>
        </div>
      `;
    }).join('');
  }

  function statsHtml(s) {
    return [['첫차', s.first], ['막차', s.last], ['배차간격', s.gap], ['총 운행 횟수', s.count]]
      .map(([k, v]) => `<div class="tt_stat"><span>${k}</span><strong>${v}</strong></div>`).join('');
  }

  function renderTable() {
    const line = state.line;
    if (!line) return;

    const ends = splitEnds(line.desc);
    const data = TIMETABLE[line.no];
    const isToday = sameDay(state.date, today);
    const nowMin = today.getHours() * 60 + today.getMinutes();

    $('ttEmpty').hidden = true;
    $('ttView').hidden = false;

    // 방향 탭
    document.querySelectorAll('.tt_dir').forEach(btn => {
      const d = Number(btn.dataset.dir);
      btn.textContent = `${ends[d]} 출발`;
      btn.classList.toggle('active', d === state.dir);
      btn.setAttribute('aria-selected', d === state.dir ? 'true' : 'false');
    });

    $('ttSummaryTitle').textContent = `${line.no} · ${ends[0]} → ${ends[1]}`;

    // 데이터 없는 노선
    if (!data) {
      $('ttSummarySub').textContent = dateText(state.date);
      $('ttNext').hidden = true;
      $('ttStats').innerHTML = '';
      $('ttStats').hidden = true;
      $('ttTables').innerHTML = `
        <div class="tt_empty tt_empty_small">
          <strong class="tt_empty_title">시간표 정보가 없어요</strong>
          <p class="tt_empty_desc">이 노선은 아직 시간표 데이터가 준비되지 않았어요.</p>
        </div>`;
      return;
    }

    const dirTimes = data.map(parseTimes);
    const curTimes = dirTimes[state.dir];

    // 다음 출발 (오늘일 때만)
    const nextOf = times => {
      const n = isToday ? times.find(t => t.min >= nowMin) : null;
      return n ? n.min : null;
    };
    const nextMin = nextOf(curTimes);

    if (nextMin !== null) {
      const h = Math.floor(nextMin / 60);
      const m = nextMin % 60;
      const left = nextMin - nowMin;
      $('ttNext').hidden = false;
      $('ttNextTime').innerHTML = `${h < 12 ? '오전' : '오후'} ${pad(h > 12 ? h - 12 : h)}:${pad(m)} <em>${left === 0 ? '곧 출발' : `${left}분 후`}</em>`;
    } else {
      $('ttNext').hidden = true;
    }

    // 나란히 보기
    if (state.compare) {
      $('ttSummarySub').textContent = `${dateText(state.date)} · 상·하행 나란히 보기`;
      $('ttStats').hidden = true;
      $('ttTables').innerHTML = `
        <div class="tt_compare">
          ${dirTimes.map((times, d) => `
            <div class="tt_col">
              <div class="tt_col_head"><span>${d === 0 ? '기점' : '종점'} 출발</span><strong>${ends[d]}</strong></div>
              <div class="tt_stats tt_stats_small">${statsHtml(getStats(times))}</div>
              <div class="tt_hours tt_hours_one">${hourBlocks(times, isToday, nextOf(times))}</div>
            </div>
          `).join('')}
        </div>`;
      return;
    }

    $('ttSummarySub').textContent = `${dateText(state.date)} · ${curTimes.length}회 운행`;
    $('ttStats').hidden = false;
    $('ttStats').innerHTML = statsHtml(getStats(curTimes));
    $('ttTables').innerHTML = `<div class="tt_hours">${hourBlocks(curTimes, isToday, nextMin)}</div>`;
  }


  /* 날짜 */
  function setDate(d) {
    state.date = d;
    $('ttDateLabel').textContent = dateText(d);
    renderTable();
  }

  function renderCal() {
    const m = state.calMonth;
    const y = m.getFullYear();
    const mo = m.getMonth();
    const startDay = new Date(y, mo, 1).getDay();
    const lastDate = new Date(y, mo + 1, 0).getDate();

    $('ttCalMonth').textContent = `${y}년 ${mo + 1}월`;

    let html = '<span></span>'.repeat(startDay);
    for (let d = 1; d <= lastDate; d++) {
      const day = new Date(y, mo, d);
      const cls = ['tt_cal_day'];
      if (day.getDay() === 0) cls.push('is_sun');
      if (day.getDay() === 6) cls.push('is_sat');
      if (sameDay(day, today)) cls.push('is_today');
      if (sameDay(day, state.calPick)) cls.push('is_pick');
      html += `<button type="button" class="${cls.join(' ')}" data-day="${d}">${d}</button>`;
    }
    $('ttCalDays').innerHTML = html;
  }

  function toggleCal(open) {
    $('ttCal').hidden = !open;
    $('ttDateBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
    $('ttDateBtn').classList.toggle('active', open);
    if (open) {
      state.calPick = new Date(state.date);
      state.calMonth = new Date(state.date.getFullYear(), state.date.getMonth(), 1);
      renderCal();
    }
  }


  /* 이벤트 */
  input.addEventListener('input', renderResults);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const first = $('ttResults').querySelector('.tt_result');
      if (first) selectLine(first.dataset.no);
    }
  });

  $('ttClear').addEventListener('click', () => {
    input.value = '';
    renderResults();
    input.focus();
  });

  $('ttResults').addEventListener('click', e => {
    const btn = e.target.closest('.tt_result');
    if (btn) selectLine(btn.dataset.no);
  });

  document.querySelectorAll('.tt_dir').forEach(btn => {
    btn.addEventListener('click', () => {
      state.dir = Number(btn.dataset.dir);
      state.compare = false;
      $('ttCompareBtn').classList.remove('active');
      $('ttCompareBtn').setAttribute('aria-pressed', 'false');
      renderTable();
    });
  });

  $('ttCompareBtn').addEventListener('click', () => {
    state.compare = !state.compare;
    $('ttCompareBtn').classList.toggle('active', state.compare);
    $('ttCompareBtn').setAttribute('aria-pressed', state.compare ? 'true' : 'false');
    renderTable();
  });

  $('ttDateBtn').addEventListener('click', e => {
    e.stopPropagation();
    toggleCal($('ttCal').hidden);
  });

  $('ttCal').addEventListener('click', e => e.stopPropagation());

  $('ttCalPrev').addEventListener('click', () => {
    state.calMonth.setMonth(state.calMonth.getMonth() - 1);
    renderCal();
  });
  $('ttCalNext').addEventListener('click', () => {
    state.calMonth.setMonth(state.calMonth.getMonth() + 1);
    renderCal();
  });

  $('ttCalDays').addEventListener('click', e => {
    const btn = e.target.closest('.tt_cal_day');
    if (!btn) return;
    state.calPick = new Date(state.calMonth.getFullYear(), state.calMonth.getMonth(), Number(btn.dataset.day));
    renderCal();
  });

  $('ttCalToday').addEventListener('click', () => {
    state.calPick = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    state.calMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    renderCal();
  });

  $('ttCalOk').addEventListener('click', () => {
    setDate(state.calPick);
    toggleCal(false);
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('.tt_search')) $('ttResults').hidden = true;
    toggleCal(false);
  });

  // 키보드 ← → 로 하루씩 이동 (입력 중일 때 제외)
  document.addEventListener('keydown', e => {
    if (e.target.matches('input, textarea')) return;
    if (e.key === 'Escape') toggleCal(false);
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const d = new Date(state.date);
    d.setDate(d.getDate() + (e.key === 'ArrowLeft' ? -1 : 1));
    setDate(d);
  });

  $('ttDateLabel').textContent = dateText(state.date);
});

/* ==================================
   e: bus time
================================== */
