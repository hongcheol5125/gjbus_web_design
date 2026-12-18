
/* ==================================
   s: notice (공지사항 목록 · 상세)
   - 데이터: notice_data.js 의 NOTICES
================================== */

const NT_PAGE_SIZE = 10;
const NT_NEW_DAYS = 3;   // 등록 후 며칠까지 NEW 표시

function ntEscape(str) {
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function ntIsNew(date) {
  const diff = (new Date() - new Date(`${date}T00:00:00`)) / 86400000;
  return diff >= 0 && diff < NT_NEW_DAYS;
}

function ntDate(date) {
  return date.replace(/-/g, '.');
}

function ntParam(name) {
  return new URLSearchParams(location.search).get(name);
}


/* 1. 목록 */
function initNoticeList() {

  const tbody = document.getElementById('ntTbody');
  if (!tbody) return;

  const input = document.getElementById('ntQuery');
  const select = document.getElementById('selectNotice');
  const pager = document.getElementById('ntPagination');

  let page = Number(ntParam('page')) || 1;

  function filtered() {
    const q = input.value.trim().toLowerCase();
    if (!q) return NOTICES;

    const type = select.value;
    return NOTICES.filter(n => {
      const no = String(n.no);
      const title = n.title.toLowerCase();
      const body = n.body.toLowerCase();
      if (type === '번호') return no.includes(q);
      if (type === '글제목') return title.includes(q);
      if (type === '내용') return body.includes(q);
      return no.includes(q) || title.includes(q) || body.includes(q);
    });
  }

  function render() {
    const list = filtered();
    const lastPage = Math.max(1, Math.ceil(list.length / NT_PAGE_SIZE));
    page = Math.min(Math.max(1, page), lastPage);

    const rows = list.slice((page - 1) * NT_PAGE_SIZE, page * NT_PAGE_SIZE);

    tbody.innerHTML = rows.length
      ? rows.map(n => `
          <tr class="${ntIsNew(n.date) ? 'is_new' : ''}" data-no="${n.no}">
            <td>${n.no}</td>
            <td class="ellipsis">
              <span>
                <a href="notice_detail.html?no=${n.no}&page=${page}">${ntEscape(n.title)}</a>
                ${ntIsNew(n.date) ? '<em class="nt_new">N</em>' : ''}
                ${n.files.length ? '<i class="nt_clip" aria-label="첨부파일 있음"></i>' : ''}
              </span>
            </td>
            <td>${ntDate(n.date)}</td>
            <td>${n.views.toLocaleString()}</td>
          </tr>
        `).join('')
      : '<tr class="nt_empty_row"><td colspan="4">검색 결과가 없습니다.</td></tr>';

    // 페이지 번호
    let html = `<li class="pagi_arrow prev${page === 1 ? ' is-disabled' : ''}" data-page="${page - 1}">이전</li>`;
    for (let p = 1; p <= lastPage; p++) {
      html += `<li class="${p === page ? 'is-active' : ''}" data-page="${p}">${p}</li>`;
    }
    html += `<li class="pagi_arrow next${page === lastPage ? ' is-disabled' : ''}" data-page="${page + 1}">다음</li>`;
    pager.innerHTML = html;
  }

  // 행 전체 클릭 → 상세
  tbody.addEventListener('click', e => {
    const tr = e.target.closest('tr[data-no]');
    if (tr && !e.target.closest('a')) {
      location.href = `notice_detail.html?no=${tr.dataset.no}&page=${page}`;
    }
  });

  pager.addEventListener('click', e => {
    const li = e.target.closest('li[data-page]');
    if (!li || li.classList.contains('is-disabled') || li.classList.contains('is-active')) return;
    page = Number(li.dataset.page);
    render();
  });

  input.addEventListener('input', () => {
    page = 1;
    render();
  });

  // 커스텀 셀렉트는 jQuery 로 change 를 보냄
  if (window.jQuery) {
    jQuery(select).on('change', () => {
      page = 1;
      render();
    });
  }

  render();
}


/* 2. 상세 */
function initNoticeDetail() {

  const panel = document.getElementById('ntDetailPanel');
  if (!panel) return;

  const no = Number(ntParam('no')) || NOTICES[0].no;
  const index = NOTICES.findIndex(n => n.no === no);
  const listPage = ntParam('page') || Math.floor(Math.max(index, 0) / NT_PAGE_SIZE) + 1;

  document.getElementById('ntListBtn').addEventListener('click', () => {
    location.href = `notice.html?page=${listPage}`;
  });

  if (index < 0) {
    document.getElementById('ntDetailTitle').textContent = '게시글을 찾을 수 없습니다.';
    document.getElementById('ntDetailBody').textContent = '삭제되었거나 존재하지 않는 공지사항입니다.';
    return;
  }

  const n = NOTICES[index];

  document.title = `${n.title} - 공지사항 | 광주버스운행정보`;
  document.getElementById('ntDetailTitle').innerHTML = `${ntEscape(n.title)}${ntIsNew(n.date) ? ' <em class="nt_new">N</em>' : ''}`;
  document.getElementById('ntDetailMeta').textContent = `${n.date} · 조회 ${n.views.toLocaleString()}`;
  document.getElementById('ntDetailBody').textContent = n.body;

  // 첨부파일
  const fileWrap = document.getElementById('ntDetailFileWrap');
  if (n.files.length) {
    fileWrap.hidden = false;
    document.getElementById('ntDetailFileCount').textContent = n.files.length;
    document.getElementById('ntDetailFileList').innerHTML = n.files.map(name => `
      <a class="nt_detail_fileLink" href="#" data-sample="true" title="샘플 데이터라 내려받기는 연결되지 않아요">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"></path><path d="M7 11l5 5 5-5"></path><path d="M5 20h14"></path></svg>
        <span class="nt_detail_fileName">${ntEscape(name)}</span>
      </a>
    `).join('');
    fileWrap.addEventListener('click', e => {
      if (e.target.closest('[data-sample]')) e.preventDefault();
    });
  }

  // 이전글(더 오래된 글) / 다음글(더 최근 글)
  const newer = NOTICES[index - 1];
  const older = NOTICES[index + 1];
  const navItem = (label, item, cls) => `
    <li class="nt_nav_item ${cls}">
      <span class="nt_nav_label">${label}</span>
      ${item
        ? `<a href="notice_detail.html?no=${item.no}&page=${listPage}" class="nt_nav_title">${ntEscape(item.title)}</a>
           <span class="nt_nav_date">${ntDate(item.date)}</span>`
        : '<span class="nt_nav_none">글이 없습니다.</span>'}
    </li>
  `;
  document.getElementById('ntNav').innerHTML = navItem('다음글', newer, 'is_next') + navItem('이전글', older, 'is_prev');
}


document.addEventListener('DOMContentLoaded', function () {
  if (typeof NOTICES === 'undefined') return;
  initNoticeList();
  initNoticeDetail();
});

/* ==================================
   e: notice
================================== */
