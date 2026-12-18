$(function () {

  /* =================================
     HEADER LOAD
  ================================= */

  $('#header').load('header.html', function (response, status, xhr) {

    if (status === 'error') {
      console.error('헤더 로드 실패:', xhr.status, xhr.statusText);
      return;
    }

    setGnbActive();
    initHeaderMenu();

  });


  /* =================================
     GNB 현재 페이지 표시
  ================================= */

  function setGnbActive() {

    // 현재 파일명 (예: notice.html)
    let page = location.pathname.split('/').pop() || 'index.html';

    // 메뉴에 직접 없는 상세 페이지 → 소속 메뉴 페이지로 연결
    const alias = {
      'notice_detail.html': 'notice.html',
      'guide_site.html': 'guide_bus.html',
      'guide_map.html': 'guide_bus.html'
    };
    page = alias[page] || page;

    $('.gnb > ul > li').removeClass('on');

    $('.gnb .lnb a').each(function () {
      if ($(this).attr('href') === page) {
        $(this).closest('.gnb > ul > li').addClass('on');
        return false;
      }
    });

  }


  /* =================================
     FOOTER LOAD
  ================================= */

  $('#footer').load('footer.html', function (response, status, xhr) {

    if (status === 'error') {
      console.error('푸터 로드 실패:', xhr.status, xhr.statusText);
      return;
    }

    initCustomSelect();

  });

  /* =================================
     QUICK MENU LOAD
  ================================= */
  $('#quick').load('quick_menu.html', function (response, status, xhr) {

    if (status === 'error') {
      console.error('퀵 메뉴 로드 실패:', xhr.status, xhr.statusText);
      return;
    }

    initQuickMenu();

  });


  /* =================================
     HEADER MENU CONTROL
  ================================= */

  function initHeaderMenu() {

    const $header = $('.header');

    /* == PC GNB == */

    const $gnb = $('.gnb');
    const $pcLnb = $('.gnb .lnb');
    const $pcDim = $('.gnb_dim');

    // PC 메뉴 열기
    $gnb.on('mouseenter', function () {

      if (window.innerWidth <= 900) return;

      $header.addClass('active');
      $pcDim.addClass('active');
      $pcLnb.addClass('active');

    });

    // PC 메뉴 닫기
    $header.on('mouseleave', function () {

      if (window.innerWidth <= 900) return;

      $header.removeClass('active');
      $pcDim.removeClass('active');
      $pcLnb.removeClass('active');

    });


    // 모바일 GNB

    const $mMenu = $('.m_menu');
    const $mGnb = $('.m_gnb');
    const $mDim = $('.m_gnb_dim');

    // 모바일 메뉴 열기
    function openMenu() {

      $mMenu.addClass('active').attr('aria-expanded', 'true');
      $mGnb.addClass('active');
      $mDim.addClass('active');

      $('body').css('overflow', 'hidden');

    }

    // 모바일 메뉴 닫기
    function closeMenu() {

      $mMenu.removeClass('active').attr('aria-expanded', 'false');
      $mGnb.removeClass('active');
      $mDim.removeClass('active');

      // 아코디언 전체 초기화
      $('.m_gnb_list > li')
        .removeClass('active')
        .children('.m_gnb_depth2')
        .stop(true, true)
        .slideUp(0);

      $('body').css('overflow', '');

    }

    // 햄버거 버튼 클릭
    $mMenu.on('click', function (e) {

      e.preventDefault();

      if ($mGnb.hasClass('active')) {
        closeMenu();
      } else {
        openMenu();
      }

    });

    // 닫기 버튼 클릭
    $('.m_gnb_close').on('click', function () {
      closeMenu();
    });

    // 딤 영역 클릭
    $mDim.on('click', function () {
      closeMenu();
    });


    // 모바일 아코디언

    $('.m_gnb_depth1').on('click', function () {

      const $item = $(this).closest('li');
      const $sub = $item.children('.m_gnb_depth2');

      if ($item.hasClass('active')) {

        // 현재 메뉴 닫기
        $item.removeClass('active');
        $sub.stop(true, true).slideUp(300);

      } else {

        // 다른 메뉴 닫기
        $item
          .addClass('active')
          .siblings()
          .removeClass('active')
          .children('.m_gnb_depth2')
          .stop(true, true)
          .slideUp(300);

        // 현재 메뉴 열기
        $sub.stop(true, true).slideDown(300);

      }

    });


    // ESC KEY

    $(document).on('keydown.headerMenu', function (e) {

      if (e.key === 'Escape') {
        closeMenu();
      }

    });


    // RESPONSIVE

    $(window).on('resize.headerMenu', function () {

      if (window.innerWidth > 900) {

        // 모바일 메뉴 초기화
        closeMenu();

      } else {

        // PC 메뉴 초기화
        $header.removeClass('active');
        $pcDim.removeClass('active');
        $pcLnb.removeClass('active');

      }

    });

  }


  /* =================================
     CUSTOM SELECT
  ================================= */

  function initCustomSelect() {

    // 커스텀 셀렉트 생성
    $('.custom_select').each(function () {

      // 이미 생성된 경우 중복 방지
      if ($(this).next('.custom_select').length) return;

      const $select = $(this);

      const classes = $select.attr('class');
      const placeholder = $select.attr('placeholder') || '선택';

      let template = '<div class="' + classes + '">';
      template += '<span class="custom_select_trigger">' + placeholder + '</span>';
      template += '<div class="custom_options">';

      $select.find('option').each(function () {

        const value = $(this).val();
        const text = $(this).html();

        template += '<span class="custom_option" data-value="' + value + '">';
        template += text;
        template += '</span>';

      });

      template += '</div></div>';

      $select.wrap('<div class="custom_select_wrapper"></div>');
      $select.hide();
      $select.after(template);

    });


    // 셀렉트 열기 / 닫기
    $(document)
      .off('click.customSelect', '.custom_select_trigger')
      .on('click.customSelect', '.custom_select_trigger', function (e) {

        e.stopPropagation();

        const $select = $(this).closest('.custom_select');

        // 다른 셀렉트 닫기
        $('.custom_select').not($select).removeClass('opened');

        // 현재 셀렉트 토글
        $select.toggleClass('opened');

      });


    // 옵션 선택
    $(document)
      .off('click.customSelect', '.custom_option')
      .on('click.customSelect', '.custom_option', function (e) {

        e.stopPropagation();

        const $option = $(this);
        const $wrapper = $option.closest('.custom_select_wrapper');
        const $select = $wrapper.find('select');

        const value = $option.attr('data-value');
        const text = $option.text();

        // 원본 select 값 변경
        $select.val(value).trigger('change');

        // 선택된 옵션 표시
        $option
          .addClass('selection')
          .siblings()
          .removeClass('selection');

        // 선택된 텍스트 표시
        $wrapper.find('.custom_select_trigger').text(text);

        // 옵션 닫기
        $wrapper.find('.custom_select').removeClass('opened');

      });


    // 외부 영역 클릭 시 닫기
    $(document)
      .off('click.customSelectOutside')
      .on('click.customSelectOutside', function () {

        $('.custom_select').removeClass('opened');

      });

  }

  function initQuickMenu() {
    // quick menu
    const $quickMenu = $('.quick_menu');
    const $quickTop = $('.quick_top');

    // 스크롤 위치에 따라 퀵메뉴 노출
    $(window).on('scroll', function () {

      if ($(this).scrollTop() > 300) {
        $quickMenu.addClass('active');
      } else {
        $quickMenu.removeClass('active');
      }

    });

    // 페이지 최상단 이동
    $quickTop.on('click', function () {

      $('html, body').stop().animate({
        scrollTop: 0
      }, 500);

    });
  }

  // 서브페이지 비주얼영역 스크롤효과
  $(function () {
    const $visual = $('.visual_wrap');

    if (!$visual.length) return;

    const visualTop = $visual.offset().top;
    const visualHeight = $visual.outerHeight();

    $(window).on('scroll', function () {
      const scrollTop = $(this).scrollTop();

      // 비주얼 영역에서 스크롤한 거리
      const progress = Math.max(
        0,
        Math.min(1, scrollTop / (visualTop + visualHeight))
      );

      // 최대 1.2배 확대
      const scale = 1 + (progress * 0.2);

      $visual[0].style.setProperty('--visual-scale', scale);
    });
  });


  // 탭메뉴
  $(function () {

    $('.tab_title > div').on('click', function () {

      const $this = $(this);
      const index = $this.index();

      // 탭 활성화
      $this.addClass('active').siblings().removeClass('active');

      // 콘텐츠 전환
      $('.tab_contents_area > .tab_contents')
        .removeClass('on')
        .eq(index)
        .addClass('on');

    });

  });

  // 아코디언
  $(function () {

    $('.faq_question').on('click', function () {

      const $item = $(this).closest('.faq_item');
      const $answer = $item.find('.faq_answer');

      // 이미 열린 항목을 클릭한 경우
      if ($item.hasClass('active')) {
        $item.removeClass('active');
        $answer.stop().slideUp(300);
        return;
      }

      // 다른 항목 닫기
      $('.faq_item').removeClass('active');
      $('.faq_answer').stop().slideUp(300);

      // 클릭한 항목 열기
      $item.addClass('active');
      $answer.stop().slideDown(300);

    });

  });



});