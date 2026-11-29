/* ============================================================
   site-nav.js — 全站悬浮篇目导航
   由 20 篇讲解共享，请与 HTML 一起发布（scripts/publish-site.sh 会同步）。

   · 底部居中「‹ 篇目 ›」胶囊，不遮挡各篇右下角的回到顶部按钮
   · 「篇目」打开全部 20 篇的分组速选面板，当前篇高亮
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
    listHTML += '<section class="stage"><h3>' + esc(stage.name) + '</h3><div class="items">';
    stage.items.forEach(function (it) {
      n++;
      var on = it[0] === current;
      listHTML += '<a class="item' + (on ? ' on' : '') + '" href="' + esc(it[0]) + '"' +
        (on ? ' aria-current="page"' : '') + '>' +
        '<span class="n">' + pad(n) + '</span><span class="t">' + esc(it[1]) + '</span></a>';
    });
    listHTML += '</div></section>';
  });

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
    '.bar{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:2147483000;' +
      'display:flex;align-items:stretch;overflow:hidden;' +
      'background:rgba(17,27,38,.94);border:1px solid rgba(255,255,255,.14);border-radius:999px;' +
      'box-shadow:0 10px 30px -12px rgba(10,16,24,.55),inset 0 1px 0 rgba(255,255,255,.06);' +
      '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
      'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;' +
      'font-size:13px;line-height:1;color:#eef1f3}' +
    '.bar a,.bar button{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;' +
      'justify-content:center;gap:7px;padding:9px 12px;color:#dfe6ee;text-decoration:none;' +
      'transition:background .16s,color .16s}' +
    '.bar .arrow{font-size:16px;padding:9px 11px}' +
    '.bar .menu{padding:9px 14px;font-weight:500;letter-spacing:.02em;' +
      'border-left:1px solid rgba(255,255,255,.1);border-right:1px solid rgba(255,255,255,.1)}' +
    '.bar a:hover,.bar button:hover{background:rgba(255,255,255,.09);color:#fff}' +
    '.bar a:focus-visible,.bar button:focus-visible{outline:2px solid #6f9bff;outline-offset:-2px}' +
    '.bar .off{opacity:.26;pointer-events:none}' +
    '.bar .icon{font-size:13px;opacity:.85}' +
    '.scrim{position:fixed;inset:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;' +
      'padding:20px;background:rgba(8,13,20,.55);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);' +
      'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif}' +
    '.panel{width:min(760px,100%);max-height:min(78vh,720px);display:flex;flex-direction:column;overflow:hidden;' +
      'background:#111b26;border:1px solid rgba(255,255,255,.13);border-radius:12px;' +
      'box-shadow:0 30px 80px -30px #000;color:#dfe6ee}' +
    '.phead{display:flex;align-items:flex-start;gap:14px;padding:18px 22px;border-bottom:1px solid rgba(255,255,255,.1)}' +
    '.eyebrow{font-family:"SFMono-Regular",Consolas,Menlo,monospace;font-size:10px;letter-spacing:.16em;' +
      'text-transform:uppercase;color:#8fa3b6}' +
    '.phead h2{margin:5px 0 0;font-size:16px;font-weight:600;color:#fff;letter-spacing:.01em;font-family:inherit}' +
    '.home{margin-left:auto;flex:none;font-size:12px;color:#9fb4c7;text-decoration:none;' +
      'padding:6px 11px;border:1px solid rgba(255,255,255,.15);border-radius:999px;transition:border-color .16s,color .16s}' +
    '.home:hover{color:#fff;border-color:rgba(255,255,255,.4)}' +
    '.x{all:unset;flex:none;cursor:pointer;width:30px;height:30px;display:inline-flex;align-items:center;' +
      'justify-content:center;border-radius:6px;color:#9fb4c7;font-size:20px;line-height:1}' +
    '.x:hover{background:rgba(255,255,255,.08);color:#fff}' +
    '.x:focus-visible,.home:focus-visible,.item:focus-visible{outline:2px solid #6f9bff;outline-offset:-2px}' +
    '.plist{overflow:auto;padding:8px 22px 20px;overscroll-behavior:contain}' +
    '.stage{padding:13px 0 4px}' +
    '.stage h3{margin:0 0 7px;font-family:"SFMono-Regular",Consolas,Menlo,monospace;font-size:10px;' +
      'font-weight:500;letter-spacing:.13em;text-transform:uppercase;color:#7f93a6}' +
    '.items{display:grid;grid-template-columns:1fr 1fr;gap:2px}' +
    '.item{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:6px;' +
      'color:#c9d4df;text-decoration:none;font-size:13.5px;line-height:1.45;transition:background .14s,color .14s}' +
    '.item:hover{background:rgba(255,255,255,.07);color:#fff}' +
    '.item .n{font-family:"SFMono-Regular",Consolas,Menlo,monospace;font-size:10.5px;color:#6f8296;min-width:18px}' +
    '.item.on{background:rgba(111,155,255,.15);color:#fff}' +
    '.item.on .n{color:#6f9bff}' +
    '.item.on .t::after{content:" · 当前";font-size:10px;color:#6f9bff;letter-spacing:.04em}' +
    '@media(max-width:640px){' +
      '.bar{bottom:14px}' +
      '.bar a,.bar button{padding:8px 11px}' +
      '.scrim{padding:0;align-items:flex-end}' +
      '.panel{max-height:84vh;border-radius:14px 14px 0 0;border-bottom:0}' +
      '.plist{padding:6px 16px 16px}' +
      '.items{grid-template-columns:1fr}' +
    '}' +
    '@media print{.bar,.scrim{display:none!important}}' +
    '@media(prefers-reduced-motion:reduce){*{transition:none!important}}' +
    '</style>' +

    '<nav class="bar" aria-label="篇目导航">' +
      (prev
        ? '<a class="arrow" href="' + esc(prev.file) + '" aria-label="上一篇：' + esc(prev.label) + '" title="上一篇：' + esc(prev.label) + '">‹</a>'
        : '<span class="arrow off" aria-hidden="true">‹</span>') +
      '<button class="menu" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="__nav_panel">' +
        '<span class="icon" aria-hidden="true">☰</span><span>篇目</span></button>' +
      (next
        ? '<a class="arrow" href="' + esc(next.file) + '" aria-label="下一篇：' + esc(next.label) + '" title="下一篇：' + esc(next.label) + '">›</a>'
        : '<span class="arrow off" aria-hidden="true">›</span>') +
    '</nav>' +

    '<div class="scrim" hidden>' +
      '<div class="panel" role="dialog" aria-modal="true" aria-labelledby="__nav_title" id="__nav_panel">' +
        '<div class="phead">' +
          '<div><div class="eyebrow">篇目 · 20 篇</div><h2 id="__nav_title">AI 白盒笔记</h2></div>' +
          '<a class="home" href="index.html">首页 ↗</a>' +
          '<button class="x" type="button" aria-label="关闭篇目">×</button>' +
        '</div>' +
        '<div class="plist">' + listHTML + '</div>' +
      '</div>' +
    '</div>';

  var bar = root.querySelector('.bar');
  var menuBtn = root.querySelector('.menu');
  var scrim = root.querySelector('.scrim');
  var panel = root.querySelector('.panel');
  var closeBtn = root.querySelector('.x');
  var lastFocus = null;

  function open() {
    lastFocus = document.activeElement;
    scrim.hidden = false;
    menuBtn.setAttribute('aria-expanded', 'true');
    if (document.body) document.body.style.overflow = 'hidden';
    var on = panel.querySelector('.item.on');
    (on || closeBtn).focus();
  }

  function close() {
    scrim.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    if (document.body) document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  menuBtn.addEventListener('click', function () {
    if (scrim.hidden) open(); else close();
  });
  closeBtn.addEventListener('click', close);
  scrim.addEventListener('click', function (e) {
    if (e.target === scrim) close();
  });
  root.addEventListener('keydown', function (e) {
    if (scrim.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    var f = panel.querySelectorAll('a[href],button');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  bar.setAttribute('data-ready', '');
})();
