import { SITE } from '../config/site.js';
import { DAYS, METAPHOR, FAIL_DEX } from '../data/days.js';
import { CAPSTONE } from '../data/capstone.js';
import { botSvg } from '../lib/bot.js';
import { esc, toast } from '../lib/ui.js';
import { track } from '../lib/analytics.js';
import { renderLeadBanner } from './extra.js';
import {
  renderBeforeAfter, renderPlaque, renderGoldfish, renderKitchenMap,
  renderTranslator, renderUI, renderER, renderVault, renderLaunch
} from './practices.js';
import { renderDrama } from './drama.js';
import { annotateJargon } from '../lib/jargon.js';
import { renderLunchDemoHtml, initLunchDemo } from './lunchDemo.js';

const TOOL_GUIDES = {
  antigravity: {
    name: 'Antigravity（反重力）',
    steps: [
      '打开软件后，在左上角或欢迎页找「Open Folder / 打开文件夹」，选中你新建的 lunch-picker。',
      '右侧对话框就是和阿 Gent 聊天的窗口——直接把下面的指令粘贴进去按回车就行。',
      '它写好网页后，如果弹出了预览链接或本地地址，直接点开看；找不到就问它：“怎么在浏览器里打开你刚做的网页？”'
    ]
  },
  codex: {
    name: 'Codex',
    steps: [
      '打开 Codex，选择或切换到你新建的 lunch-picker 文件夹作为工作目录。',
      '在输入框粘贴下面的中文指令并发送，等它创建好文件。',
      '做完后打开文件夹，双击它生成的 HTML 文件就能在浏览器看到成品。'
    ]
  },
  other: {
    name: '其他 AI 编程工具',
    steps: [
      '几乎所有工具都是同一个套路：先选一个干净的新英文文件夹（如 lunch-picker），再把需求贴进聊天框。',
      '按钮位置可能随版本变化，看不懂就直接截图问 AI：“我现在用 XX 工具，请用大白话告诉我下一步点哪里。”'
    ]
  }
};

function renderNannyCard() {
  return `<section class="m-panel p-5 space-y-4" style="background:#fffdf6;border-color:#f59e0b" id="nannyCard">
    <div class="flex items-center justify-between flex-wrap gap-2">
      <h2 class="text-base sm:text-lg font-black">🍼 开工前 3 分钟保姆卡（零基础必看）</h2>
      <span class="text-xs m-muted font-semibold">界面更新于 ${SITE.toolTipsUpdatedAt}</span>
    </div>
    <p class="text-xs sm:text-sm m-muted">💡 还没装电脑软件？去官网下载安装任一款即可（Antigravity / Codex / Cursor / Trae 都有免费额度，跟手机豆包的区别是它们能直接帮你建文件、写网页）。现在用手机浏览时，先不用急着装！</p>
    <p class="text-xs sm:text-sm m-muted">选一下你现在打开的工具，看看第一步怎么开始（<b style="color:var(--ink)">所有英文弹窗不用怕，对照下表放心点</b>）：</p>
    <div class="flex flex-wrap gap-1.5" id="nannyTabs">
      ${Object.entries(TOOL_GUIDES).map(([k, v], i) => `<button type="button" data-tool="${k}" class="m-btn2 !py-1 !px-3 !text-xs ${i === 0 ? 'nav-on' : ''}">${v.name}</button>`).join('')}
    </div>
    <ol id="nannySteps" class="m-soft p-4 space-y-1.5 text-sm list-decimal list-inside"></ol>
    <div class="space-y-2">
      <div class="text-xs font-black">🚦 遇到英文确认弹窗，敢不敢点？</div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
        <div class="p-2.5 rounded-xl" style="background:#f0fdf4;border:1.5px solid #86efac"><b class="m-green">🟢 Accept / Allow</b><div class="m-muted mt-0.5">同意它改文件或继续，通常可以放心点。</div></div>
        <div class="p-2.5 rounded-xl" style="background:#fffbeb;border:1.5px solid #fcd34d"><b class="m-yellow">🟡 Run / Execute</b><div class="m-muted mt-0.5">要跑一条命令：先扫一眼没有 <code>rm / delete</code> 再点。</div></div>
        <div class="p-2.5 rounded-xl" style="background:#eff6ff;border:1.5px solid #93c5fd"><b style="color:#1d4ed8">🔵 Reject / Deny</b><div class="m-muted mt-0.5">不满意或不敢点时选它，退回重来不会坏。</div></div>
        <div class="p-2.5 rounded-xl" style="background:#fef2f2;border:1.5px solid #fca5a5"><b class="m-red">🔴 Delete / Overwrite</b><div class="m-muted mt-0.5">删除或覆盖文件：先确认你没放重要个人资料！</div></div>
      </div>
    </div>
  </section>`;
}

function initNannyCard() {
  const box = document.getElementById('nannySteps');
  if (!box) return;
  function draw(key) {
    box.innerHTML = TOOL_GUIDES[key].steps.map((s) => `<li>${esc(s)}</li>`).join('');
  }
  document.querySelectorAll('#nannyTabs [data-tool]').forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll('#nannyTabs [data-tool]').forEach((x) => x.classList.toggle('nav-on', x === b));
      draw(b.dataset.tool);
    };
  });
  draw('antigravity');
}

const HERO_SFX = {
  0: ['✨ 叮咚!', 'sfx-gold'],
  1: ['啥番茄?', 'sfx-blue'],
  2: ['叮! 出餐', 'sfx-gold'],
  3: ['轰——!!', ''],
  4: ['往左 16px!', ''],
  5: ['警报!!', ''],
  6: ['咔嚓落锁!', 'sfx-gold'],
  7: ['开业大吉!', 'sfx-gold']
};

function isPaged(ctx) {
  const m = ctx.state.readerMode || 'auto';
  return m === 'paged' || (m === 'auto' && window.innerWidth < 640);
}

function renderStrip(d) {
  const artKey = 'day' + d.id;
  const artUrl = SITE.artReady?.[artKey];
  if (artUrl) {
    const [sfxText, sfxCls] = HERO_SFX[d.id] || ['✨ 叮咚!', 'sfx-gold'];
    return `<div class="m-focus strip-bg">
      <div class="mg-panel" style="padding:0">
        <img src="${esc(artUrl)}" alt="${esc(d.title)}" class="w-full block aspect-video object-cover" />
        <span class="nar-cap" style="position:absolute;top:12px;left:12px">第 ${d.id} 话 · ${esc(d.title)}</span>
        <span class="sfx ${sfxCls} text-lg sm:text-3xl" style="position:absolute;bottom:12px;right:14px;transform:rotate(-6deg)">${sfxText}</span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        ${d.strip.slice(0, 3).map((p, i) => `<div class="mg-panel ${p.cls} p-3 flex flex-col justify-between gap-2 min-h-[146px]">
          <div class="flex items-center justify-between gap-1">
            <span class="nar-cap !text-[11px]">${esc(p.cap)}</span>
            <span class="sfx ${p.sfxC || ''} text-sm" style="transform:rotate(${i % 2 ? 6 : -6}deg)">${esc(p.sfx)}</span>
          </div>
          <div class="flex items-center gap-2.5">
            <div class="w-14 h-14 shrink-0">${botSvg(p.mood)}</div>
            <div class="bubble ${p.me ? 'bubble-me' : ''} bubble-tail-l flex-1">${esc(p.say)}</div>
          </div>
          ${p.me ? `<div class="text-right"><span class="inline-block text-xs font-bold px-2 py-0.5 rounded-lg" style="background:#ffedd5;border:1.5px solid var(--ink)">🧑‍💼 ${esc(p.me)}</span></div>` : ''}
        </div>`).join('')}
      </div>
    </div>`;
  }
  const spans = ['sm:col-span-2', 'sm:col-span-1', 'sm:col-span-1', 'sm:col-span-2'];
  return `<div class="m-focus strip-bg">
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
      ${d.strip.map((p, i) => `<div class="mg-panel ${p.cls} ${spans[i] || ''} p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 min-h-[152px]">
        <div class="flex items-center justify-between gap-2">
          <span class="nar-cap">${esc(p.cap)}</span>
          <span class="sfx ${p.sfxC || ''} text-base sm:text-lg" style="transform:rotate(${i % 2 ? 5 : -6}deg)">${esc(p.sfx)}</span>
        </div>
        <div class="flex items-center gap-3 ${p.isMe ? 'flex-row-reverse' : ''}">
          <div class="w-16 h-16 sm:w-[74px] sm:h-[74px] shrink-0">${p.isMe ? '<div class="w-full h-full rounded-full flex items-center justify-center text-4xl" style="background:#fed7aa;border:2.2px solid var(--ink)">🧑‍💼</div>' : botSvg(p.mood)}</div>
          <div class="bubble ${p.isMe ? 'bubble-me bubble-tail-r' : 'bubble-tail-l'} flex-1 text-sm">${esc(p.say)}</div>
        </div>
      </div>`).join('')}
    </div>
  </div>`;
}

export function homeView(ctx) {
  const r = ctx.rank();
  const nextDay = DAYS.find((d) => !ctx.state.done[d.id]);
  const pct = Math.round((r.c / 8) * 100);
  const fc = ctx.failCount();
  const cc = ctx.capCount();
  const needIntro = !ctx.state.introDone && r.c === 0;
  const lr = ctx.state.lastRead;

  return `<div class="space-y-7">
    <section class="m-focus grid lg:grid-cols-[1.15fr_.85fr]" style="background:var(--paper)">
      <div class="relative overflow-hidden">
        <img src="${esc(SITE.artReady.hero)}" alt="AI 后厨主图" class="w-full h-full aspect-video lg:aspect-auto object-cover block" />
        <span class="nar-cap" style="position:absolute;top:14px;left:14px">🍳 免费连载 · 零基础入门</span>
        <span class="sfx sfx-gold text-xl" style="position:absolute;bottom:14px;right:16px;transform:rotate(-5deg)">开火啦!</span>
      </div>
      <div class="p-5 sm:p-8 flex flex-col justify-center space-y-4">
        <div class="text-xs font-extrabold m-accent tracking-wide">用开餐厅的幽默漫画 · 3–7 天上手 AI 开发</div>
        <h1 class="text-2xl sm:text-3xl font-black leading-snug">你不用学做菜，<br>你要学会<span class="m-accent">开一家餐厅</span>。</h1>
        <p class="m-muted text-sm">这是一本零代码图解手册：你不用写代码，也不用背英文。先看 1 分钟<b>《冰箱剩菜救星》漫画</b>看懂全流程，再按 3 个阶段刷完 8 篇短漫画，顺手做出能发微信群的<b>《部门午餐抽签器》</b>！</p>
        <div class="flex flex-wrap gap-2.5 pt-1">
          ${needIntro
            ? `<a class="m-btn" href="#/intro">🍳 1 分钟造个食谱 App</a>
               <a class="m-btn2" href="#/day/0">直接进第 0 话</a>`
            : `<a class="m-btn" href="#/day/${nextDay ? nextDay.id : 0}">${r.c === 0 ? '🚀 翻开第 0 话' : nextDay ? `▶ 继续第 ${nextDay.id} 话 · ${nextDay.title}` : '🎓 全话通关，再翻一遍'}</a>
               <a class="m-btn2" href="#/intro">🍳 看食谱 App 漫画</a>`}
        </div>
        <div class="pt-1 space-y-1.5">
          <div class="flex justify-between text-xs font-bold"><span>${r.icon} ${r.name}</span><span class="m-muted">彩蛋 ${fc}/${FAIL_DEX.length} · 已学 ${r.c}/8 话</span></div>
          <div class="h-2 rounded-full overflow-hidden" style="background:#f3e5cc"><div class="h-full transition-all" style="width:${pct}%;background:var(--orange)"></div></div>
        </div>
      </div>
    </section>

    ${lr && typeof lr.day === 'number' && DAYS[lr.day] && r.c < 8 ? `<a href="#/day/${lr.day}?step=${lr.step || 0}" class="m-panel hover-lift p-3.5 px-4 flex items-center justify-between gap-3 no-underline" style="background:#fffdf6;border-color:#f59e0b;color:inherit">
      <div class="text-xs sm:text-sm font-bold min-w-0 truncate">🔖 上次看到：第 ${lr.day} 话 · ${esc(DAYS[lr.day].title)}${typeof lr.step === 'number' ? `（第 ${lr.step + 1}/5 屏）` : ''}</div>
      <span class="text-xs font-black m-accent shrink-0">继续看 →</span>
    </a>` : ''}

    <section class="m-panel p-4 sm:p-5 space-y-3" style="background:#fffdf6">
      <div class="flex items-baseline justify-between flex-wrap gap-2">
        <h2 class="text-base sm:text-lg font-black">👋 第一次来？10 秒看懂怎么用</h2>
        <span class="text-xs m-muted">手机先看，回家再做</span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs sm:text-sm">
        <div class="m-soft p-3.5 space-y-1">
          <div class="font-black">1️⃣ 手机先看懂</div>
          <div class="text-xs m-muted leading-snug">躺着刷 1 分钟食谱漫画和 8 篇短图文，不需要懂代码、也不用背英文。</div>
        </div>
        <div class="m-soft p-3.5 space-y-1">
          <div class="font-black">2️⃣ 电脑装助手</div>
          <div class="text-xs m-muted leading-snug">跟手机豆包不同，电脑 AI 软件（如 Antigravity / Codex）能直接帮你建文件、写网页。</div>
        </div>
        <div class="m-soft p-3.5 space-y-1">
          <div class="font-black">3️⃣ 照抄做出成品</div>
          <div class="text-xs m-muted leading-snug">回家坐电脑前照抄 8 句话，做出真正的《午餐抽签器》发进微信群！</div>
        </div>
      </div>
    </section>

    <section class="space-y-5">
      <div class="flex items-baseline justify-between flex-wrap gap-2 px-1">
        <h2 class="text-xl font-black">🗺️ 8 课入门路线 · 按 3 个阶段学</h2>
        <span class="text-xs m-muted font-semibold">标 <b class="m-accent">⭐ 核心</b> 的 3 话最值得反复看</span>
      </div>
      ${[
        {
          head: '🟢 第一阶段：先搞明白怎么回事（第 0–2 话）',
          sub: '装好工具、摸清 AI 脾气、看懂网页怎么拼出来的',
          list: DAYS.slice(0, 3),
          cols: 'sm:grid-cols-3',
          bg: '#f0fdf4',
          bd: '#bbf7d0'
        },
        {
          head: '🟠 第二阶段：学会指挥 AI 干活（第 3–5 话 · 最核心）',
          sub: '把话说明白、截图改好看、坏了怎么修',
          list: DAYS.slice(3, 6),
          cols: 'sm:grid-cols-3',
          bg: '#fff7ed',
          bd: '#fed7aa'
        },
        {
          head: '🔵 第三阶段：存好盘并上线发群（第 6–7 话）',
          sub: '防改崩存档 + 保护密码，免费发到公网',
          list: DAYS.slice(6, 8),
          cols: 'sm:grid-cols-2',
          bg: '#eff6ff',
          bd: '#bfdbfe'
        }
      ].map((st) => `<div class="space-y-2.5">
        <div class="px-3.5 py-2 rounded-xl flex items-baseline justify-between flex-wrap gap-1" style="background:${st.bg};border:1.5px solid ${st.bd}">
          <span class="font-black text-sm">${st.head}</span>
          <span class="text-xs m-muted">${st.sub}</span>
        </div>
        <div class="grid grid-cols-1 ${st.cols} gap-3">
          ${st.list.map((d) => {
            const df = FAIL_DEX.filter((f) => f.day === d.id);
            const dfOk = df.filter((f) => ctx.state.fails[f.id]).length;
            return `<a href="#/day/${d.id}" class="m-panel hover-lift p-4 text-left flex flex-col gap-1.5 no-underline" style="color:inherit;background:${ctx.state.done[d.id] ? '#f0fdf4' : 'var(--paper)'}">
              <div class="flex items-center justify-between">
                <span class="text-2xl">${d.emoji}</span>
                ${ctx.state.done[d.id] ? '<span class="text-xs font-black m-green">✓ 已学完</span>' : d.core ? '<span class="text-xs font-black m-accent">⭐ 核心</span>' : `<span class="text-xs m-muted">${d.time}</span>`}
              </div>
              <div class="text-xs m-muted font-semibold mt-1">第 ${d.id} 话 · ${esc(d.comicTag || '')}</div>
              <div class="font-black text-base leading-snug">${esc(d.title)}</div>
              <div class="text-xs m-muted leading-snug">${esc(d.sub)}</div>
              <div class="mt-auto pt-2 text-[11px] m-muted flex justify-between"><span>彩蛋 ${dfOk}/${df.length}</span><span>${ctx.state.capstone[d.id] ? '💻 已做' : '○ 实操'}</span></div>
            </a>`;
          }).join('')}
        </div>
      </div>`).join('')}
    </section>

    <section class="space-y-3">
      <h2 class="text-lg font-black px-1">🧰 卡住了？随时可用的工具箱</h2>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <a href="#/capstone" class="m-panel hover-lift p-4 flex items-center gap-3 no-underline" style="color:inherit">
          <span class="text-3xl">🚀</span>
          <div><div class="font-black text-sm">跟着做：午餐抽签器</div><div class="text-xs m-muted">8 步复制即做，上线发群 (${cc}/8)</div></div>
        </a>
        <a href="#/rescue" class="m-panel hover-lift p-4 flex items-center gap-3 no-underline" style="color:inherit">
          <span class="text-3xl">🚑</span>
          <div><div class="font-black text-sm">报错急诊速查表</div><div class="text-xs m-muted">看不懂红字？贴进来秒变人话口令</div></div>
        </a>
        <a href="#/fails" class="m-panel hover-lift p-4 flex items-center gap-3 no-underline" style="color:inherit">
          <span class="text-3xl">💥</span>
          <div><div class="font-black text-sm">翻车彩蛋墙</div><div class="text-xs m-muted">收集搞笑翻车瞬间 (${fc}/16)</div></div>
        </a>
      </div>
    </section>

    <section class="chalk p-5 sm:p-6 space-y-4">
      <div class="flex items-baseline justify-between flex-wrap gap-2">
        <h2 class="text-lg font-black" style="color:#fde047">📋 顺手对照表：技术词 = 开餐厅大白话</h2>
        <span class="text-xs opacity-75">忘词了回来瞅一眼</span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        ${METAPHOR.map((m) => `<div class="p-3 rounded-xl" style="background:rgba(255,255,255,.06)">
          <div class="text-sm"><b style="color:#fff">${m[0]}</b> <span class="opacity-60">=</span> <b style="color:#fbbf24">${m[1]}</b></div>
          <div class="text-xs opacity-80 mt-0.5">${m[2]}</div>
        </div>`).join('')}
      </div>
    </section>

    ${renderLeadBanner()}
  </div>`;
}

export function dayView(d, ctx) {
  const prev = DAYS[d.id - 1];
  const next = DAYS[d.id + 1];
  const cap = CAPSTONE.steps[d.id];
  const capOk = !!ctx.state.capstone[d.id];
  const df = FAIL_DEX.filter((f) => f.day === d.id);
  const dfOk = df.filter((f) => ctx.state.fails[f.id]).length;
  const paged = isPaged(ctx);
  const fb = ctx.state.feedback[d.id] || '';

  return `<div class="space-y-5 sm:space-y-6" id="dayRoot" data-mode="${paged ? 'paged' : 'scroll'}">
    <div class="flex items-center gap-3 flex-wrap px-1">
      <div class="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0" style="background:#fde047;border:2px solid var(--ink)">${d.emoji}</div>
      <div class="flex-1 min-w-[170px]">
        <div class="text-xs font-bold m-muted">第 ${d.id} 话 · ${esc(d.comicTag || '')} · ${d.time}${d.core ? ' · <span class="m-accent">⭐ 核心</span>' : ''}</div>
        <h1 class="text-xl sm:text-3xl font-black leading-tight">${esc(d.title)}</h1>
        <div class="m-muted text-xs sm:text-sm">${esc(d.sub)}</div>
      </div>
      <div class="flex items-center gap-1.5 flex-wrap">
        <button id="toggleReaderBtn" class="m-btn2 !text-xs !py-1.5 !px-2.5">${paged ? '📜 长图模式' : '📖 翻页阅读'}</button>
        <a href="#/fails" class="hidden sm:inline-flex m-btn2 !text-xs !py-1.5 !px-2.5">💥 ${dfOk}/${df.length}</a>
        ${ctx.state.done[d.id] ? '<span class="stamp stamp-good text-xs">已学完</span>' : ''}
      </div>
    </div>

    ${paged ? `<div class="m-panel p-1.5 flex gap-1 overflow-x-auto whitespace-nowrap no-scrollbar" id="pageTabs">
      ${['① 漫画', '② 讲人话', '③ 玩明白', '④ 测一测', '⑤ 电脑做'].map((t, i) => `<button data-step="${i}" class="nav-btn !py-1 !px-2.5 text-xs ${i === 0 ? 'nav-on' : ''}">${t}</button>`).join('')}
    </div>` : ''}

    <div class="day-sec space-y-4" data-step="0">
      ${d.takeaway ? `<div class="m-soft px-4 py-2.5 text-xs sm:text-sm font-bold flex items-start gap-2" style="background:#fef9c3;border:1.5px solid #eab308"><span>🎯</span><span><b>这 1 话学完你会搞定：</b>${esc(d.takeaway)}</span></div>` : ''}
      ${renderStrip(d)}
      ${d.id === 0 ? `${renderLunchDemoHtml('day0LunchDemo')}<details class="m-panel p-4" style="background:#fffdf6"><summary class="font-black text-sm cursor-pointer">💻 回家坐电脑前准备动手？点这里展开「装软件 + 第 1 步怎么点」保姆卡</summary><div class="pt-3">${renderNannyCard()}</div></details>` : ''}
    </div>

    <div class="day-sec space-y-6" data-step="1">
      <section class="chalk p-5 sm:p-6 space-y-2.5">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <h2 class="text-base sm:text-lg font-black" style="color:#fde047">🧑‍🏫 大白话讲透</h2>
          <span class="text-xs opacity-75">点带 <span class="jg-q">?</span> 的词可原地看人话</span>
        </div>
        <div class="space-y-2 text-[15px] leading-relaxed">${d.plain.map((p) => `<div class="flex gap-2 items-start"><span style="color:#fbbf24">▸</span><div>${annotateJargon(p)}</div></div>`).join('')}</div>
      </section>
      ${renderBeforeAfter(d.id)}
      <section class="space-y-3">
        <h2 class="text-lg font-black px-1">📋 直接照抄发给 AI 的话</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          ${d.skills.map((s, i) => `<div class="m-ticket p-4 space-y-2 flex flex-col">
            <div class="flex items-center justify-between gap-2">
              <span class="font-black text-sm"><span class="m-accent">0${i + 1}</span> · ${esc(s.t)}</span>
              <button class="m-btn2 !py-1 !px-2.5 !text-xs shrink-0" data-copy="${esc(s.e)}">📋 复制</button>
            </div>
            <div class="text-xs m-muted">${annotateJargon(esc(s.d))}</div>
            <div class="m-soft p-3 text-sm mt-auto">“${esc(s.e)}”</div>
          </div>`).join('')}
        </div>
      </section>
    </div>

    <div class="day-sec" data-step="2">
      <section class="m-panel p-5 sm:p-6 space-y-4" id="practice"></section>
    </div>

    <div class="day-sec space-y-5" data-step="3">
      <section class="m-panel p-5 sm:p-6 space-y-4" id="drama"></section>
      <section class="m-soft p-4 flex items-center justify-between gap-3 flex-wrap">
        <div class="text-xs font-bold m-muted">这 1 话讲明白了吗？（匿名反馈帮我改得更好）</div>
        <div class="flex gap-2">
          <button data-fb="up" class="m-btn2 !py-1 !px-3 !text-xs ${fb === 'up' ? 'nav-on' : ''}">👍 讲明白了</button>
          <button data-fb="down" class="m-btn2 !py-1 !px-3 !text-xs ${fb === 'down' ? 'nav-on' : ''}">🤔 还是有点懵</button>
        </div>
      </section>
    </div>

    <div class="day-sec" data-step="4">
      <section class="m-panel p-5 space-y-3" style="background:${capOk ? '#f0fdf4' : '#fffaf0'};border-color:${capOk ? '#86efac' : '#f59e0b'}">
        <div class="flex items-start justify-between gap-2 flex-wrap">
          <div>
            <div class="text-xs font-extrabold m-accent">💻 回家坐电脑前动手 · ${esc(CAPSTONE.title)}（第 ${d.id + 1}/8 步）</div>
            <h2 class="font-black text-base sm:text-lg mt-0.5">${capOk ? '✅ ' : ''}${esc(cap.title)}</h2>
            <div class="text-xs m-muted">${annotateJargon(esc(cap.goal))}</div>
          </div>
          <div class="flex gap-1.5">
            <button class="${capOk ? 'plaque plaque-done' : 'm-btn2'} !py-1.5 !px-3 !text-xs cursor-pointer" id="dayCapBtn">${capOk ? '已完成 ✓' : '标记做完'}</button>
            <a href="#/capstone" class="m-btn2 !py-1.5 !px-2.5 !text-xs">看全部 8 步</a>
          </div>
        </div>
        ${cap.promptNote ? `<div class="text-xs font-semibold px-3 py-2 rounded-xl" style="background:#fef9c3;color:#713f12">💡 ${annotateJargon(esc(cap.promptNote))}</div>` : ''}
        <pre class="m-soft p-3 text-xs sm:text-sm whitespace-pre-wrap m-0" style="font-family:inherit">${esc(cap.prompt)}</pre>
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <button class="m-btn !py-1.5 !px-3.5 !text-xs" data-copy="${esc(cap.prompt)}">📋 ${cap.followUpPrompt ? '复制②-A（先看方案）' : '复制这一步指令'}</button>
          <span class="text-xs font-semibold m-green">验收：${annotateJargon(esc(cap.check))}</span>
        </div>
        ${cap.followUpPrompt ? `<div class="pt-3 m-divider space-y-2">
          <div class="text-xs font-black m-green">${esc(cap.followUpLabel)}</div>
          <pre class="m-soft p-3 text-xs sm:text-sm whitespace-pre-wrap m-0" style="font-family:inherit">${esc(cap.followUpPrompt)}</pre>
          <button class="m-btn2 !py-1.5 !px-3.5 !text-xs" data-copy="${esc(cap.followUpPrompt)}">📋 复制②-B（确认后开炒）</button>
        </div>` : ''}
        <p class="sm:hidden text-[11px] m-muted m-0">📱 手机浏览？点复制发到「微信文件传输助手」，回家坐电脑前贴给 AI。</p>
      </section>
    </div>

    ${paged ? `<div class="hidden sm:flex justify-between gap-2" id="pageNav">
      <button class="m-btn2" id="pgPrev">← 上一页</button>
      <span class="text-xs m-muted self-center font-bold" id="pgInd">1 / 5</span>
      <button class="m-btn" id="pgNext">下一页 →</button>
    </div>` : ''}

    <div class="flex justify-between gap-2 flex-wrap pt-2 m-divider">
      ${prev ? `<a class="m-btn2" href="#/day/${prev.id}">← 第 ${prev.id} 话：${prev.title}</a>` : '<span></span>'}
      ${next ? `<a class="m-btn" href="#/day/${next.id}">第 ${next.id} 话：${next.title} →</a>` : '<a class="m-btn" href="#/">回到连载目录 🎓</a>'}
    </div>

    ${d.id === 7 ? renderLeadBanner() : ''}
  </div>`;
}

export function initDay(d, ctx, startAct, rerender, startStep) {
  if (d.id === 0) {
    initLunchDemo('day0LunchDemo');
    initNannyCard();
  }
  const p = document.getElementById('practice');
  const t = d.practice.type;
  if (t === 'plaque') renderPlaque(p, d, ctx);
  if (t === 'goldfish') renderGoldfish(p, d, ctx);
  if (t === 'kitchenmap') renderKitchenMap(p, ctx);
  if (t === 'translator') renderTranslator(p, ctx);
  if (t === 'ui') renderUI(p);
  if (t === 'er') renderER(p, ctx);
  if (t === 'vault') renderVault(p, d, ctx);
  if (t === 'launch') renderLaunch(p, ctx);
  renderDrama(document.getElementById('drama'), d, ctx, startAct);

  // 主线步骤打勾
  const capBtn = document.getElementById('dayCapBtn');
  if (capBtn) {
    capBtn.onclick = () => {
      ctx.state.capstone[d.id] = !ctx.state.capstone[d.id];
      ctx.persist();
      track('capstone_toggle', { day: d.id, done: !!ctx.state.capstone[d.id] });
      toast(ctx.state.capstone[d.id] ? '✅ 已记录主线进度' : '已取消完成');
      rerender();
    };
  }

  // 反馈按钮
  document.querySelectorAll('[data-fb]').forEach((b) => {
    b.onclick = () => {
      ctx.state.feedback[d.id] = b.dataset.fb;
      ctx.persist();
      track('lesson_feedback', { day: d.id, vote: b.dataset.fb });
      toast(b.dataset.fb === 'up' ? '👍 收到，继续保持！' : '🤔 收到！试试底部/工具箱「报错急诊」或直接把报错发给 AI 讲人话');
      document.querySelectorAll('[data-fb]').forEach((x) => x.classList.toggle('nav-on', x.dataset.fb === b.dataset.fb));
    };
  });

  // 阅读模式切换
  const tg = document.getElementById('toggleReaderBtn');
  if (tg) {
    tg.onclick = () => {
      ctx.state.readerMode = isPaged(ctx) ? 'scroll' : 'paged';
      ctx.persist();
      rerender();
    };
  }

  // 分步翻页阅读逻辑
  if (isPaged(ctx)) {
    let step = typeof startAct === 'number' && !Number.isNaN(startAct)
      ? 3
      : typeof startStep === 'number' && !Number.isNaN(startStep)
        ? startStep
        : 0;
    const secs = [...document.querySelectorAll('.day-sec')];
    const tabs = [...document.querySelectorAll('#pageTabs [data-step]')];
    function showStep(s) {
      step = Math.max(0, Math.min(secs.length - 1, s));
      secs.forEach((el, i) => { el.style.display = i === step ? '' : 'none'; });
      tabs.forEach((el, i) => el.classList.toggle('nav-on', i === step));
      const pgInd = document.getElementById('pgInd');
      const pgPrev = document.getElementById('pgPrev');
      const pgNext = document.getElementById('pgNext');
      if (pgInd) pgInd.textContent = `${step + 1} / ${secs.length}`;
      if (pgPrev) pgPrev.disabled = step === 0;
      if (pgNext) pgNext.disabled = step === secs.length - 1;
      const ms = document.getElementById('uiMobSheet');
      if (ms && step !== 2) ms.classList.add('hidden');
      ctx.state.lastRead = { day: d.id, step, ts: Date.now() };
      ctx.persist();
      ctx.renderMobileBar({
        mode: 'day-paged',
        step,
        total: secs.length,
        onPrev: () => { showStep(step - 1); window.scrollTo(0, 0); },
        onNext: () => { showStep(step + 1); window.scrollTo(0, 0); }
      });
    }
    tabs.forEach((b) => { b.onclick = () => showStep(+b.dataset.step); });
    const pgPrev = document.getElementById('pgPrev');
    const pgNext = document.getElementById('pgNext');
    if (pgPrev) pgPrev.onclick = () => { showStep(step - 1); window.scrollTo(0, 0); };
    if (pgNext) pgNext.onclick = () => { showStep(step + 1); window.scrollTo(0, 0); };
    showStep(step);
  } else {
    ctx.state.lastRead = { day: d.id, step: null, ts: Date.now() };
    ctx.persist();
    ctx.renderMobileBar({ mode: 'default', activeNav: 'home' });
  }
}
