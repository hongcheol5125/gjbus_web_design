$(function () {

  /* =================================
     MAIN NEWS SLIDER
  ================================= */

  const $slider = $('.news_slider');
  if (!$slider.length) return;

  const $items = $slider.find('.news_list > li');
  const $current = $slider.find('.news_count .current');
  const total = $items.length;
  let index = 0;
  let timer = null;

  $slider.find('.news_count .total').text('/ ' + total);

  function show(next) {
    index = (next + total) % total;
    $items.removeClass('active').eq(index).addClass('active');
    $current.text(index + 1);
  }

  function autoPlay() {
    clearInterval(timer);
    timer = setInterval(function () {
      show(index + 1);
    }, 5000);
  }

  $slider.find('.news_prev').on('click', function () {
    show(index - 1);
    autoPlay();
  });

  $slider.find('.news_next').on('click', function () {
    show(index + 1);
    autoPlay();
  });

  // 마우스 올리면 자동재생 정지
  $slider.on('mouseenter', function () {
    clearInterval(timer);
  }).on('mouseleave', autoPlay);

  autoPlay();

});
