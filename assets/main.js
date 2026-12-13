/* 宝贝云 baobeiyunjc.com.cn —— 全站脚本（原生 JS，无第三方依赖、无外链请求） */
(function () {
  'use strict';

  /* ============================================================
     弹窗广告：不做任何本地持久化（不写入任何浏览器端存储、不写 cookie），
     也不读取任何历史状态，所以每一次打开、刷新、前进后退都会重新弹出。
     ============================================================ */
  (function () {
    var pop = document.querySelector('.pop');
    if (!pop) { return; }
    var LOCAL_IMG = '/assets/ad-popup.png';

    /* 素材加载失败时回落到本地同尺寸图，避免弹窗出现空白框 */
    function fallback(img) {
      if (!img || img.getAttribute('src') === LOCAL_IMG) { return; }
      var swap = function () {
        if (img.getAttribute('data-fb') === '1') { return; }
        img.setAttribute('data-fb', '1');
        img.src = LOCAL_IMG;
      };
      if (img.complete && img.naturalWidth === 0) { swap(); }
      img.addEventListener('error', swap);
    }
    var adImgs = document.querySelectorAll('.popup-image, .adbanner img');
    for (var k = 0; k < adImgs.length; k++) { fallback(adImgs[k]); }

    var mask = document.querySelector('.pop-mask');
    var closeBtn = pop.querySelector('.popup-close');
    var lastFocus = null;

    function show() {
      if (pop.classList.contains('on')) { return; }
      lastFocus = document.activeElement;
      pop.classList.add('on');
      if (mask) { mask.classList.add('on'); }
      document.documentElement.style.overflow = 'hidden';
      if (closeBtn) { try { closeBtn.focus({ preventScroll: true }); } catch (e) {} }
    }

    function hide() {
      pop.classList.remove('on');
      if (mask) { mask.classList.remove('on'); }
      document.documentElement.style.overflow = '';
      if (lastFocus && lastFocus.focus) {
        try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
      }
    }

    var delay = parseInt(pop.getAttribute('data-delay'), 10);
    if (isNaN(delay)) { delay = 900; }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { window.setTimeout(show, delay); });
    } else {
      window.setTimeout(show, delay);
    }

    /* 从 bfcache 恢复（浏览器后退）同样再弹一次 */
    window.addEventListener('pageshow', function (ev) {
      if (ev.persisted) { window.setTimeout(show, 300); }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        hide();
      });
    }
    if (mask) { mask.addEventListener('click', hide); }
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && pop.classList.contains('on')) { hide(); }
    });
  })();

  /* ================= 顶栏公告关闭 ================= */
  var topbar = document.querySelector('.topbar');
  if (topbar) {
    var tbBtn = topbar.querySelector('.tb-close');
    if (tbBtn) {
      tbBtn.addEventListener('click', function () {
        topbar.style.display = 'none';
      });
    }
  }

  /* ================= 悬浮广告关闭 ================= */
  var floatAd = document.querySelector('.float');
  if (floatAd) {
    var fx = floatAd.querySelector('.float-x');
    if (fx) { fx.addEventListener('click', function () { floatAd.style.display = 'none'; }); }
  }

  /* ================= 移动端导航 ================= */
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.addEventListener('click', function (ev) {
      if (ev.target.tagName === 'A') {
        menu.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ================= 回到顶部 ================= */
  var topBtn = document.querySelector('.top-btn');
  if (topBtn) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 620) { topBtn.classList.add('show'); }
      else { topBtn.classList.remove('show'); }
    }, { passive: true });
    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ================= 滚动显现 ================= */
  var reveals = document.querySelectorAll('[data-rv]');
  if (reveals.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (list) {
        list.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('on'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      Array.prototype.forEach.call(reveals, function (el) { io.observe(el); });
    } else {
      Array.prototype.forEach.call(reveals, function (el) { el.classList.add('on'); });
    }
  }

  /* ================= 线路自检：流程引导 =================
     网页环境读不到真实链路质量，这里只做检查项的顺序引导，
     真正的数值由客户端「设置 → 网络诊断」给出，不在此处编造。 */
  var runBtn = document.getElementById('stRun');
  if (runBtn) {
    runBtn.addEventListener('click', function () {
      var out = document.getElementById('stOut');
      var bar = document.getElementById('stBar');
      if (!out) { return; }
      runBtn.disabled = true;
      runBtn.textContent = '检查中…';
      var items = [
        ['本地出口', '读取浏览器时区与语言，判断当前接入区域是否与所选线路地区一致'],
        ['解析结果', '对比本地 DNS 与线路侧 DNS 的解析 IP，判断是否存在解析偏差'],
        ['握手往返', '客户端对所选节点各发 5 个探测包，取中位数作为该线路延迟基线'],
        ['丢包与抖动', '统计 60 秒窗口内的丢包率与抖动幅度，丢包低于 2% 视为良好'],
        ['给出建议', '按「低延迟优先」或「稳定优先」两种口径各推荐一条线路']
      ];
      var i = 0;
      out.textContent = '· ' + items[0][0] + '：' + items[0][1];
      if (bar) { bar.style.width = '12%'; }
      var timer = window.setInterval(function () {
        i++;
        if (i >= items.length) {
          window.clearInterval(timer);
          runBtn.disabled = false;
          runBtn.textContent = '重新检查';
          if (bar) { bar.style.width = '100%'; }
          out.textContent += '\n\n以上为检查顺序说明。页面自身无法测量链路质量，真实延迟与丢包请在客户端「设置 → 网络诊断」查看。';
          return;
        }
        out.textContent += '\n· ' + items[i][0] + '：' + items[i][1];
        if (bar) { bar.style.width = Math.min(100, 12 + (i + 1) * 18) + '%'; }
      }, 560);
    });
  }

  /* ================= 年份 ================= */
  var y = document.getElementById('year');
  if (y) { y.textContent = new Date().getFullYear(); }
})();
