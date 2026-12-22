// 像素档案 —— 交互脚本
(function () {
  'use strict';

  // 年份
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // 滚动出现
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  // 数字滚动
  function countUp(el) {
    var target = parseInt(el.dataset.count, 10) || 0;
    var cur = 0;
    var step = Math.max(1, Math.ceil(target / 28));
    var timer = setInterval(function () {
      cur += step;
      if (cur >= target) { cur = target; clearInterval(timer); }
      el.textContent = cur;
    }, 40);
  }
  var nums = document.querySelectorAll('.stat__num');
  if ('IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { countUp(e.target); io2.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    nums.forEach(function (n) { io2.observe(n); });
  } else {
    nums.forEach(countUp);
  }

  // 平滑锚点（兼容不支持 scroll-behavior 的浏览器）
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      var id = a.getAttribute('href');
      var target = id && id.length > 1 ? document.querySelector(id) : null;
      if (target) {
        ev.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
})();
