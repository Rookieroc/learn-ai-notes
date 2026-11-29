/* ============================================================
   site-nav.js — 全站左侧篇目抽屉
   由 20 篇讲解共享，请与 HTML 一起发布（scripts/publish-site.sh 会同步）。

   · 收起：左边缘竖排「篇目」标签，不遮挡正文与右下角回到顶部
   · 展开：点击标签，或按住向右拖出；宽屏抽屉、窄屏占 88vw
   · 收起：点遮罩、按 Esc，或按住抽屉右缘向左拖回
   · 抽屉内含上一篇 / 下一篇与 20 篇分组目录，当前篇高亮
   · 样式封装在 Shadow DOM 里，不会与各篇自定义主题互相污染
   ============================================================ */
(function () {
  'use strict';

  var STAGES = [
    { name: '统计学习与特征底座', items: [
      ['linear-logistic-reg.html', '线性 / 逻辑回归'],
      ['unsupervised-clustering-pca.html', '无监督学习'],
      ['gbdt-lightgbm.html', 'GBDT / LightGBM'],
      ['ltr-lambdamart.html', '排序学习 / LambdaMART'],
      ['eval-metrics-stats.html', '评测统计学']
    ]},
    { name: '深度学习核心引擎', items: [
      ['backprop-autograd.html', '反向传播 / Autograd'],
      ['training-stability-opt.html', '训练稳定化 / 优化器']
    ]},
    { name: 'NLP 与 Transformer 脊柱', items: [
      ['tokenizer-embedding.html', '分词与词表征'],
      ['attention-transformer.html', 'Attention / Transformer'],
      ['llm-arch-decoding.html', 'LLM 架构 / 解码']
    ]},
    { name: 'LLM 训练、对齐与系统工程', items: [
      ['scaling-data-curation.html', 'Scaling / 数据提纯'],
      ['retrieval-bm25-hnsw.html', '检索 / 向量索引'],
      ['sft-lora.html', 'SFT / LoRA / QLoRA'],
      ['rlhf-dpo-grpo.html', 'RLHF / DPO / GRPO'],
      ['rl-foundations-mdp-ppo.html', 'MDP / PPO'],
      ['llm-efficiency-systems.html', '推理效率系统工程']
    ]},
    { name: '多模态与评测', items: [
      ['vit-vlm.html', 'ViT / VLM'],
      ['clip-metaclip.html', 'CLIP / MetaCLIP'],
      ['diffusion-flow-matching.html', 'Diffusion / Flow Matching'],
      ['llm-as-judge.html', 'LLM-as-a-Judge']
    ]}
  ];

  var path = decodeURIComponent(location.pathname || '');
  var current = (path.split('/').pop() || 'index.html').toLowerCase();
  if (!current || current === 'index.html') return;

  var pages = [];
  STAGES.forEach(function (stage) {
    stage.items.forEach(function (it) {
      pages.push({ file: it[0], label: it[1] });
    });
  });

  var at = -1;
  for (var i = 0; i < pages.length; i++) {
    if (pages[i].file === current) { at = i; break; }
  }
  if (at < 0) return;

  var prev = at > 0 ? pages[at - 1] : null;
  var next = at < pages.length - 1 ? pages[at + 1] : null;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  var listHTML = '';
  var n = 0;
  STAGES.forEach(function (stage) {
    listHTML += '<section class="stage"><h3>' + esc(stage.name) + '</h3>';
    stage.items.forEach(function (it) {
      n++;
      var on = it[0] === current;
      listHTML += '<a class="item' + (on ? ' on' : '') + '" href="' + esc(it[0]) + '"' +
        (on ? ' aria-current="page"' : '') + '>' +
        '<span class="n">' + pad(n) + '</span><span class="t">' + esc(it[1]) + '</span></a>';
    });
    listHTML += '</section>';
  });

  function pagerLink(p, dir) {
    if (!p) {
      return '<span class="pg none" aria-disabled="true"><span class="k">' +
        (dir === 'prev' ? '上一篇' : '下一篇') + '</span><span class="t">已是' +
        (dir === 'prev' ? '第一篇' : '最后一篇') + '</span></span>';
    }
    return '<a class="pg' + (dir === 'next' ? ' next' : '') + '" href="' + esc(p.file) + '">' +
      '<span class="k">' + (dir === 'prev' ? '‹ 上一篇' : '下一篇 ›') + '</span>' +
      '<span class="t">' + esc(p.label) + '</span></a>';
  }

  var host = document.createElement('div');
  host.setAttribute('data-site-nav', '');
  if (!host.attachShadow) return;
  document.body.appendChild(host);
  var root = host.attachShadow({ mode: 'open' });

  root.innerHTML =
    '<style>' +
    ':host{all:initial}' +
    '*,*::before,*::after{box-sizing:border-box}' +
    '[hidden]{display:none!important}' +

    /* 收起状态的左边缘竖标签 */
    '.handle{all:unset;position:fixed;left:0;top:50%;transform:translateY(-50%);z-index:2147483003;' +
      'width:32px;padding:12px 0;display:flex;flex-direction:column;align-items:center;gap:9px;' +
      'background:rgba(17,27,38,.93);border:1px solid rgba(255,255,255,.15);border-left:0;' +
      'border-radius:0 10px 10px 0;color:#dfe6ee;cursor:pointer;touch-action:none;' +
      'box-shadow:0 8px 26px -12px rgba(10,16,24,.65);' +
      '-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);' +
      'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;' +
      'transition:background .16s,opacity .18s,transform .22s}' +
    '.handle:hover{background:rgba(24,36,50,.98)}' +
    '.handle:focus-visible{outline:2px solid #6f9bff;outline-offset:-2px}' +
    '.handle .i{font-size:13px;line-height:1;opacity:.9}' +
    '.handle .v{writing-mode:vertical-rl;font-size:11px;letter-spacing:.2em;color:#9fb4c7}' +
    '.handle[aria-expanded="true"]{opacity:0;pointer-events:none;transform:translate(-44px,-50%)}' +

    /* 抽屉 */
    '.drawer{position:fixed;left:0;top:0;bottom:0;z-index:2147483002;width:min(360px,88vw);' +
      'display:flex;flex-direction:column;background:#111b26;color:#dfe6ee;' +
      'border-right:1px solid rgba(255,255,255,.12);box-shadow:24px 0 60px -30px rgba(0,0,0,.75);' +
      'transform:translateX(-100%);visibility:hidden;' +
      'transition:transform .3s cubic-bezier(.22,.61,.36,1),visibility 0s linear .3s;' +
      'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif}' +
    '.drawer.open,.drawer.dragging{visibility:visible;transition:transform .3s cubic-bezier(.22,.61,.36,1),visibility 0s}' +
    '.drawer.dragging{transition:none}' +
    '.drawer.open{transform:none}' +
    '.resize{position:absolute;top:0;right:-5px;bottom:0;width:14px;cursor:col-resize;touch-action:none}' +
    '.resize::after{content:"";position:absolute;top:50%;right:6px;width:3px;height:44px;margin-top:-22px;' +
      'border-radius:2px;background:rgba(255,255,255,.16);transition:background .16s}' +
    '.resize:hover::after{background:rgba(111,155,255,.7)}' +

    '.dhead{display:flex;align-items:flex-start;gap:10px;padding:22px 20px 16px;' +
      'border-bottom:1px solid rgba(255,255,255,.1)}' +
    '.eyebrow{font-family:"SFMono-Regular",Consolas,Menlo,monospace;font-size:10px;letter-spacing:.16em;' +
      'text-transform:uppercase;color:#8fa3b6}' +
    '.dhead h2{margin:5px 0 0;font-size:16px;font-weight:600;color:#fff;letter-spacing:.01em;font-family:inherit}' +
    '.home{margin-left:auto;flex:none;font-size:12px;color:#9fb4c7;text-decoration:none;' +
      'padding:6px 11px;border:1px solid rgba(255,255,255,.15);border-radius:999px;' +
      'transition:border-color .16s,color .16s}' +
    '.home:hover{color:#fff;border-color:rgba(255,255,255,.4)}' +
    '.x{all:unset;flex:none;cursor:pointer;width:30px;height:30px;display:inline-flex;align-items:center;' +
      'justify-content:center;border-radius:6px;color:#9fb4c7;font-size:20px;line-height:1}' +
    '.x:hover{background:rgba(255,255,255,.08);color:#fff}' +
    '.x:focus-visible,.home:focus-visible,.item:focus-visible,.pg:focus-visible{outline:2px solid #6f9bff;outline-offset:-2px}' +

    /* 上一篇 / 下一篇 */
    '.pager{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:14px 20px;' +
      'border-bottom:1px solid rgba(255,255,255,.1)}' +
    '.pg{display:flex;flex-direction:column;gap:5px;min-width:0;padding:9px 11px;' +
      'border:1px solid rgba(255,255,255,.12);border-radius:7px;text-decoration:none;color:#dfe6ee;' +
      'transition:background .16s,border-color .16s}' +
    '.pg:hover{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.28)}' +
    '.pg.next{align-items:flex-end;text-align:right}' +
    '.pg .k{font-family:"SFMono-Regular",Consolas,Menlo,monospace;font-size:10px;letter-spacing:.08em;' +
      'color:#7f93a6;text-transform:uppercase}' +
    '.pg .t{max-width:100%;font-size:12.5px;line-height:1.4;color:#e8eef5;' +
      'white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.pg.none{opacity:.35;cursor:default;border-style:dashed}' +

    /* 目录列表 */
    '.dlist{flex:1;min-height:0;overflow:auto;padding:6px 14px 24px;overscroll-behavior:contain}' +
    '.stage{padding:12px 0 2px}' +
    '.stage h3{margin:0 0 6px;padding:0 8px;font-family:"SFMono-Regular",Consolas,Menlo,monospace;' +
      'font-size:10px;font-weight:500;letter-spacing:.13em;text-transform:uppercase;color:#7f93a6}' +
    '.item{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:6px;' +
      'color:#c9d4df;text-decoration:none;font-size:13.5px;line-height:1.45;' +
      'transition:background .14s,color .14s}' +
    '.item:hover{background:rgba(255,255,255,.07);color:#fff}' +
    '.item .n{font-family:"SFMono-Regular",Consolas,Menlo,monospace;font-size:10.5px;color:#6f8296;min-width:18px}' +
    '.item.on{background:rgba(111,155,255,.15);color:#fff}' +
    '.item.on .n{color:#6f9bff}' +
    '.item.on .t::after{content:" · 当前";font-size:10px;color:#6f9bff;letter-spacing:.04em}' +

    '.scrim{position:fixed;inset:0;z-index:2147483001;background:rgba(8,13,20,.5);' +
      '-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);opacity:0;pointer-events:none;' +
      'transition:opacity .22s}' +
    '.scrim.on{opacity:1;pointer-events:auto}' +

    '@media(max-width:640px){.drawer{width:88vw}' +
      '.handle{left:-6px;width:26px;padding:10px 0;border-radius:0 8px 8px 0}}' +
    '@media print{.handle,.drawer,.scrim{display:none!important}}' +
    '@media(prefers-reduced-motion:reduce){.drawer,.scrim,.handle{transition:none!important}}' +
    '</style>' +

    '<button class="handle" type="button" aria-label="打开篇目" aria-haspopup="dialog" ' +
      'aria-expanded="false" aria-controls="__nav_drawer">' +
      '<span class="i" aria-hidden="true">☰</span><span class="v">篇目</span></button>' +

    '<aside class="drawer" id="__nav_drawer" role="dialog" aria-modal="true" aria-label="篇目导航" inert>' +
      '<div class="dhead">' +
        '<div><div class="eyebrow">篇目 · 20 篇</div><h2>AI 白盒笔记</h2></div>' +
        '<a class="home" href="index.html">首页 ↗</a>' +
        '<button class="x" type="button" aria-label="关闭篇目">×</button>' +
      '</div>' +
      '<div class="pager">' + pagerLink(prev, 'prev') + pagerLink(next, 'next') + '</div>' +
      '<div class="dlist">' + listHTML + '</div>' +
      '<span class="resize" aria-hidden="true"></span>' +
    '</aside>' +

    '<div class="scrim"></div>';

  var handle = root.querySelector('.handle');
  var drawer = root.querySelector('.drawer');
  var scrim = root.querySelector('.scrim');
  var closeBtn = root.querySelector('.x');
  var strip = root.querySelector('.resize');

  var isOpen = false;
  var lastFocus = null;
  var suppressClick = false;
  var drag = null;
  var savedOverflow = null;

  function drawerWidth() {
    var w = drawer.getBoundingClientRect().width;
    return w || Math.min(360, window.innerWidth * 0.88);
  }

  function lockScroll(on) {
    if (on) {
      savedOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    } else if (savedOverflow !== null) {
      document.body.style.overflow = savedOverflow;
      savedOverflow = null;
    }
  }

  function setOpen(open) {
    var was = isOpen;
    isOpen = open;
    drawer.classList.toggle('open', open);
    if (open) drawer.removeAttribute('inert');
    else drawer.setAttribute('inert', '');
    handle.setAttribute('aria-expanded', open ? 'true' : 'false');
    handle.setAttribute('aria-label', open ? '关闭篇目' : '打开篇目');
    scrim.classList.toggle('on', open);
    lockScroll(open);
    if (open && !was) {
      lastFocus = document.activeElement;
      window.setTimeout(function () {
        var on = drawer.querySelector('.item.on');
        try { (on || closeBtn).focus({ preventScroll: true }); } catch (e) { (on || closeBtn).focus(); }
      }, 80);
    } else if (!open && was && lastFocus && lastFocus.focus) {
      try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function finishDrag(openAfter) {
    drawer.classList.remove('dragging');
    drawer.classList.toggle('open', openAfter);
    drawer.style.transform = '';
    scrim.style.opacity = '';
    setOpen(openAfter);
  }

  /* --- 点击 / 键盘 --- */
  handle.addEventListener('click', function () {
    if (suppressClick) { suppressClick = false; return; }
    setOpen(!isOpen);
  });
  closeBtn.addEventListener('click', function () { setOpen(false); });
  scrim.addEventListener('click', function () { setOpen(false); });
  root.addEventListener('keydown', function (e) {
    if (!isOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false); return; }
    if (e.key !== 'Tab') return;
    var f = drawer.querySelectorAll('a[href],button');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* --- 拖动打开：从左边缘标签向右拉 --- */
  handle.addEventListener('pointerdown', function (e) {
    if (e.button != null && e.button !== 0) return;
    drag = { mode: 'open', x: e.clientX, moved: 0, w: drawerWidth() };
    if (handle.setPointerCapture) handle.setPointerCapture(e.pointerId);
    drawer.classList.add('dragging');
    e.preventDefault();
  });
  handle.addEventListener('pointermove', function (e) {
    if (!drag || drag.mode !== 'open') return;
    var dx = Math.max(0, e.clientX - drag.x);
    drag.moved = Math.max(drag.moved, dx);
    if (dx < 3) return;
    drawer.style.transform = 'translateX(' + (dx - drag.w) + 'px)';
    scrim.classList.add('on');
    scrim.style.opacity = Math.min(1, dx / (drag.w * 0.9)).toFixed(3);
    e.preventDefault();
  });
  handle.addEventListener('pointerup', function (e) {
    if (!drag || drag.mode !== 'open') return;
    var dx = Math.max(0, e.clientX - drag.x);
    var moved = drag.moved;
    var w = drag.w;
    drag = null;
    if (moved < 6) {
      suppressClick = true;
      window.setTimeout(function () { suppressClick = false; }, 80);
      drawer.classList.remove('dragging');
      drawer.style.transform = '';
      scrim.style.opacity = '';
      setOpen(!isOpen);
      return;
    }
    /* 指针捕获下浏览器会在 pointerup 后补发 click，必须吞掉，否则会立刻反向切换 */
    suppressClick = true;
    window.setTimeout(function () { suppressClick = false; }, 80);
    finishDrag(dx > Math.min(90, w * 0.3));
  });
  handle.addEventListener('pointercancel', function () {
    if (!drag || drag.mode !== 'open') return;
    drag = null;
    drawer.classList.remove('dragging');
    drawer.style.transform = '';
    scrim.style.opacity = '';
    setOpen(false);
  });

  /* --- 拖动收起：按住抽屉右缘向左拉 --- */
  strip.addEventListener('pointerdown', function (e) {
    if (!isOpen || (e.button != null && e.button !== 0)) return;
    drag = { mode: 'close', x: e.clientX, moved: 0, w: drawerWidth() };
    if (strip.setPointerCapture) strip.setPointerCapture(e.pointerId);
    drawer.classList.add('dragging');
    e.preventDefault();
  });
  strip.addEventListener('pointermove', function (e) {
    if (!drag || drag.mode !== 'close') return;
    var dx = Math.min(0, e.clientX - drag.x);
    dx = Math.max(-drag.w, dx);
    drag.moved = Math.max(drag.moved, Math.abs(dx));
    drawer.style.transform = 'translateX(' + dx + 'px)';
    scrim.classList.add('on');
    scrim.style.opacity = Math.max(0, 1 + dx / drag.w).toFixed(3);
    e.preventDefault();
  });
  strip.addEventListener('pointerup', function (e) {
    if (!drag || drag.mode !== 'close') return;
    var dx = Math.min(0, e.clientX - drag.x);
    var w = drag.w;
    drag = null;
    finishDrag(-dx <= Math.min(80, w * 0.28));
  });
  strip.addEventListener('pointercancel', function () {
    if (!drag || drag.mode !== 'close') return;
    drag = null;
    finishDrag(true);
  });

  host.setAttribute('data-ready', '');
})();
