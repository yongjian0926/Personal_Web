/* ============================================================
   街机游戏页共享脚本 arcade.js
   提供：主题切换（与全站共用 yw_calc_theme）、语言切换、提示条
   各游戏页只需定义 window.GAME_I18N 与 window.GAME_ONLANG
   ============================================================ */
(function () {
  'use strict';

  var THEME_SUN = '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path>';
  var THEME_MOON = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"></path>';

  function siteTheme() {
    var saved = null;
    try { saved = localStorage.getItem('yw_calc_theme'); } catch (e) { /* 忽略 */ }
    if (saved === 'light' || saved === 'dark') return saved;
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
  }

  function applyTheme(mode) {
    document.documentElement.classList.toggle('light', mode === 'light');
    var icon = document.getElementById('themeIcon');
    if (icon) icon.innerHTML = (mode === 'light') ? THEME_MOON : THEME_SUN;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', mode === 'light' ? '#f7f6f3' : '#0b0b0b');
    // canvas 棋盘按主题绘制，初始化时须回调重绘，否则浅色模式下首帧仍是深色
    if (typeof window.onThemeChange === 'function') window.onThemeChange(mode);
  }

  window.toggleTheme = function () {
    var next = document.documentElement.classList.contains('light') ? 'dark' : 'light';
    try { localStorage.setItem('yw_calc_theme', next); } catch (e) { /* 忽略 */ }
    applyTheme(next);
    if (typeof window.onThemeChange === 'function') window.onThemeChange(next);
  };

  /* ---------- 语言 ---------- */
  window.currentLang = 'en';

  window.applyLang = function (lang) {
    window.currentLang = lang || window.currentLang;
    document.documentElement.setAttribute('lang', window.currentLang === 'zh' ? 'zh' : 'en');
    var dict = window.GAME_I18N || {};
    var t = dict[window.currentLang] || {};
    /* 结果页顶栏常驻后，语言按钮在结算页也可点。结果浮层里的
       ovTitle/ovText/ovBtn 复用开局浮层的 data-i18n 键，若照常翻译会被
       重置成 "Ready? / Start"。结算文案由各游戏终局逻辑生成，这里跳过，
       保证切换语言不会破坏结果页内容。 */
    var resultOv = document.querySelector('#overlay.game-result');

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      if (resultOv && resultOv.contains(el)) return;
      var key = el.getAttribute('data-i18n');
      if (t[key] !== undefined) el.textContent = t[key];
    });
    document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      if (resultOv && resultOv.contains(el)) return;
      var key = el.getAttribute('data-i18n-title');
      if (t[key] !== undefined) el.setAttribute('title', t[key]);
    });

    var langBtn = document.getElementById('langBtn');
    if (langBtn) langBtn.textContent = window.currentLang === 'en' ? '中' : 'EN';

    var pageTitle = document.getElementById('gameTitle');
    if (pageTitle && t.title) {
      var base = document.getElementById('gameBaseTitle');
      if (base) base.textContent = t.title;
      document.title = t.title + ' | Yongjian Wang';
    }

    if (typeof window.onLangChange === 'function') window.onLangChange(window.currentLang);
    /* 结果页文案在终局时按当时语言生成，切换语言后要按新语言重建 */
    if (typeof window.refreshResultScreen === 'function') window.refreshResultScreen();
  };

  window.toggleLanguage = function () {
    window.applyLang(window.currentLang === 'en' ? 'zh' : 'en');
  };

  /* ---------- 提示条 ---------- */
  var toastTimer = null;
  window.showToast = function (msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2000);
  };

  /* ---------- 统一结果页 ---------- */
  var RESULT_I18N = {
    en: {
      gameOver:'Game over', score:'Score', final:'Final result',
      you:'You', computer:'Computer', draw:'Draw',
      youWin:'You win', computerWins:'Computer wins', restart:'Restart'
    },
    zh: {
      gameOver:'游戏结束', score:'得分', final:'最终结果',
      you:'你', computer:'电脑', draw:'平局',
      youWin:'你获胜', computerWins:'电脑获胜', restart:'重新开始'
    }
  };
  window.RESULT_I18N = RESULT_I18N;

  /* 结果页当前使用的「按当前语言重建 opts」回调，由各游戏终局时提供。
     切换语言时用它在共享层静默重绘结果页。 */
  var resultRenderer = null;

  function resultText() {
    return RESULT_I18N[window.currentLang] || RESULT_I18N.en;
  }

  window.clearGameResultUI = function () {
    var ov = document.getElementById('overlay');
    resultRenderer = null;
    if (!ov) return;
    /* 逐个调用：老版本 Safari 的 DOMTokenList.add/remove 不支持多参数 */
    ov.classList.remove('game-result');
    ov.classList.remove('open');
    ov.classList.remove('result-enter');
    document.body.classList.remove('result-open');
    Array.prototype.forEach.call(ov.querySelectorAll('.result-extra, .result, .best'), function (n) {
      if (n.parentNode) n.parentNode.removeChild(n);
    });
    var text = ov.querySelector('#ovText');
    if (text) text.style.display = '';
    Array.prototype.forEach.call(ov.children, function (c) {
      c.style.transitionDelay = '';
      c.style.animationDelay = '';
      c.style.opacity = '';
      c.style.transform = '';
    });
  };

  window.showResultScreen = function (opts) {
    var ov = document.getElementById('overlay');
    if (!ov) return;
    opts = opts || {};
    var silent = !!opts.silent;
    var renderer = (typeof opts.render === 'function') ? opts.render : null;
    window.clearGameResultUI();
    resultRenderer = renderer;
    var tr = resultText();
    var title = opts.title || tr.gameOver;
    var primary = opts.primary || '';
    var scores = opts.scores || [];
    var visual = opts.visual || null;
    var final = opts.final || '';
    var detail = opts.detail || '';
    var restart = opts.restart || tr.restart;
    var h3 = ov.querySelector('#ovTitle') || ov.querySelector('h3');
    var text = ov.querySelector('#ovText') || ov.querySelector('p');
    var btn = ov.querySelector('#ovBtn') || ov.querySelector('button');

    if (h3) h3.textContent = title;
    if (text) {
      text.textContent = primary;
      text.style.display = primary ? '' : 'none';
    }
    if (btn) btn.textContent = restart;

    /* 自定义结果图（如五子棋最后连成五子的棋盘图）：排在得分卡片之前 */
    if (visual && btn) {
      var vwrap = document.createElement('div');
      vwrap.className = 'result-visual result-extra';
      vwrap.appendChild(visual);
      ov.insertBefore(vwrap, btn);
    }

    if (scores.length && btn) {
      var wrap = document.createElement('div');
      wrap.className = 'result-scores result-extra';
      scores.forEach(function (s) {
        var card = document.createElement('div');
        card.className = 'result-score';
        var label = document.createElement('span');
        label.textContent = s.label || '';
        var value = document.createElement('strong');
        value.textContent = String(s.value == null ? 0 : s.value);
        var cap = document.createElement('small');
        cap.textContent = s.scoreLabel || tr.score;
        card.appendChild(label); card.appendChild(value); card.appendChild(cap);
        wrap.appendChild(card);
      });
      ov.insertBefore(wrap, btn);
    }
    if (final && btn) {
      var fp = document.createElement('p');
      fp.className = 'result-final result-extra';
      fp.textContent = tr.final + ': ' + final;
      ov.insertBefore(fp, btn);
    }
    if (detail && btn) {
      var dp = document.createElement('p');
      dp.className = 'result-detail result-extra';
      dp.textContent = detail;
      ov.insertBefore(dp, btn);
    }

    ov.hidden = false;
    ov.style.display = 'flex';
    /* 强制重排：先提交"无入场类"的落定态，再加动画类。
       保证每次终局（包括重开后再次结束）都会重新播放过渡，
       也让跳一跳旧版浮层残留的内联 delay 被 clearGameResultUI 清干净后生效。 */
    void ov.offsetWidth;
    ov.classList.add('game-result');
    ov.classList.add('open');
    if (!silent) ov.classList.add('result-enter');
    document.body.classList.add('result-open');
  };

  /* 语言切换时按新语言静默重绘结果页：不重播入场动画，只替换文案。
     各游戏终局传入 opts.render（返回当前语言下的完整 opts）。 */
  window.refreshResultScreen = function () {
    var ov = document.getElementById('overlay');
    if (!ov || ov.hidden || !ov.classList.contains('game-result')) return;
    if (typeof resultRenderer !== 'function') return;
    var next;
    try { next = resultRenderer(); } catch (e) { return; }
    if (!next || typeof next !== 'object') return;
    next.render = resultRenderer;
    next.silent = true;
    window.showResultScreen(next);
  };

  /* ---------- 初始化 ---------- */
  function init() {
    applyTheme(siteTheme());
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', function (e) {
        var saved = null;
        try { saved = localStorage.getItem('yw_calc_theme'); } catch (err) { /* 忽略 */ }
        if (saved !== 'light' && saved !== 'dark') {
          applyTheme(e.matches ? 'light' : 'dark');
          if (typeof window.onThemeChange === 'function') window.onThemeChange(e.matches ? 'light' : 'dark');
        }
      });
    }
    window.applyLang('en');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();