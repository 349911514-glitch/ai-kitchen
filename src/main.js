import './styles/main.css';
import { SITE } from './config/site.js';
import { DAYS, FAIL_DEX } from './data/days.js';
import { CAPSTONE } from './data/capstone.js';
import { POCKET_PROMPTS } from './data/builder.js';
import { botSvg } from './lib/bot.js';
import { esc, copyText, toast } from './lib/ui.js';
import { loadState, saveState, storageAvailable } from './lib/storage.js';
import { track } from './lib/analytics.js';
import { exportLaunchPoster } from './lib/poster.js';
import { initJargonTooltips } from './lib/jargon.js';
import { homeView, dayView, initDay } from './views/home.js';
import { introView, initIntro } from './views/intro.js';
import {
  capstoneView, initCapstone,
  rescueView, initRescue,
  failsView, initFails,
  builderView, initBuilder,
  glossaryView, initGlossary,
  openBackupModal
} from './views/extra.js';

const RANKS = [
  { n: 0, name: '洗碗工', icon: '🧽' },
  { n: 2, name: '帮厨', icon: '🥕' },
  { n: 4, name: '掌勺', icon: '🍳' },
  { n: 6, name: '主厨', icon: '👨‍🍳' },
  { n: 8, name: '米其林老板', icon: '⭐' }
];

const state = loadState();
if (state.reduceMotion) document.body.classList.add('reduce-motion');

const ctx = {
  state,
  persist() {
    const ok = saveState(state);
    if (!ok) showStorageWarning();
  },
  doneCount() { return Object.keys(state.done).filter((k) => state.done[k]).length; },
  failCount() { return FAIL_DEX.filter((f) => state.fails[f.id]).length; },
  capCount() { return CAPSTONE.steps.filter((s) => state.capstone[s.day]).length; },
  rank() {
    const c = ctx.doneCount();
    let r = RANKS[0];
    RANKS.forEach((x) => { if (c >= x.n) r = x; });
    const next = RANKS.find((x) => x.n > c);
    return { ...r, c, next };
  },
  updateHeader() {
    const r = ctx.rank();
    const chip = document.getElementById('openBackupBtn');
    if (chip) chip.textContent = `${r.icon} ${r.name} · ${r.c}/8 话`;
    const nf = document.getElementById('navFails');
    if (nf) nf.textContent = `💥 彩蛋 ${ctx.failCount()}/${FAIL_DEX.length}`;
  },
  renderMobileBar(opts = { mode: 'default', activeNav: 'home' }) {
    const bar = document.getElementById('mobileBar');
    if (!bar) return;
    if (opts.mode === 'day-paged') {
      const { step = 0, total = 5, onPrev, onNext } = opts;
      bar.innerHTML = `
        <button type="button" class="mob-pg-btn" id="mobPrev" ${step === 0 ? 'disabled' : ''}>← 上页</button>
        <span class="mob-pg-ind">${step + 1}/${total}</span>
        <button type="button" class="mob-pg-btn mob-pg-btn-primary flex-1" id="mobNext" ${step === total - 1 ? 'disabled' : ''}>下一页 →</button>
        <button type="button" class="mob-pg-btn" id="mobPocket" aria-label="常用万能口令">📋 口令</button>`;
      const prev = document.getElementById('mobPrev');
      const next = document.getElementById('mobNext');
      const pkt = document.getElementById('mobPocket');
      if (prev && onPrev) prev.onclick = onPrev;
      if (next && onNext) next.onclick = onNext;
      if (pkt) pkt.onclick = openPocket;
      return;
    }
    const nav = opts.activeNav || 'home';
    bar.innerHTML = `
      <a href="#/" class="mob-tab ${nav === 'home' ? 'mob-tab-on' : ''}"><span class="text-base leading-none">🗺️</span><span>学习</span></a>
      <a href="#/fails" class="mob-tab ${nav === 'fails' ? 'mob-tab-on' : ''}"><span class="text-base leading-none">💥</span><span>彩蛋</span></a>
      <a href="#/capstone" class="mob-tab ${nav === 'capstone' ? 'mob-tab-on' : ''}"><span class="text-base leading-none">🚀</span><span>实战</span></a>
      <a href="#/rescue" class="mob-tab ${nav === 'rescue' ? 'mob-tab-on' : ''}"><span class="text-base leading-none">🚑</span><span>急诊</span></a>
      <button type="button" class="mob-tab" id="mobPocket"><span class="text-base leading-none">📋</span><span>口令</span></button>`;
    const pkt = document.getElementById('mobPocket');
    if (pkt) pkt.onclick = openPocket;
  },
  async downloadLaunchPoster() {
    const r = ctx.rank();
    await exportLaunchPoster({
      rankIcon: r.icon,
      rankName: r.name,
      doneCount: r.c,
      totalDays: DAYS.length,
      failCount: ctx.failCount(),
      totalFails: FAIL_DEX.length,
      capDone: ctx.capCount(),
      capTotal: CAPSTONE.steps.length
    });
    track('poster_launch_download');
    toast('🖼️ 开业小票 PNG 已开始下载！');
  }
};

function showStorageWarning() {
  const b = document.getElementById('storageBanner');
  if (!b) return;
  b.classList.remove('hidden');
  b.innerHTML = `<div class="m-panel p-3 text-xs font-bold flex items-center justify-between gap-2" style="background:#fef9c3;border-color:#facc15">
    <span>⚠️ 当前浏览器限制了本地存储，刷新后会丢失进度。点右上角段位徽章可导出进度码备份！</span>
  </div>`;
}
if (!storageAvailable) showStorageWarning();

/* 初始化顶栏 Logo & 页脚 */
document.getElementById('logoBot').innerHTML = botSvg('happy');
document.getElementById('siteFooter').innerHTML = `<div class="flex flex-wrap items-center justify-between gap-3 pt-4 m-divider">
  <div><b>${esc(SITE.brandName)}</b> · 进度保存在当前浏览器 · 工具说明更新 ${esc(SITE.toolTipsUpdatedAt)} · 迷路时直接问 AI“用大白话告诉我下一步点哪里”</div>
  <div class="flex gap-3">
    <a href="#/intro" class="hover:underline">造食谱 App</a>
    <a href="#/rescue" class="hover:underline">报错急诊</a>
    <a href="#/capstone" class="hover:underline">跟着做实战</a>
    <button id="footerBackupBtn" class="bg-transparent border-0 p-0 cursor-pointer hover:underline text-xs" style="color:inherit">备份进度</button>
  </div>
</div>`;

/* 全局复制 */
document.addEventListener('click', (e) => {
  const cp = e.target.closest('[data-copy]');
  if (cp) { copyText(cp.dataset.copy, () => track('prompt_copy')); }
});

/* 工具箱下拉菜单 */
const toolboxBtn = document.getElementById('toolboxBtn');
const toolboxMenu = document.getElementById('toolboxMenu');
function closeToolbox() {
  toolboxMenu.classList.add('hidden');
  toolboxBtn.setAttribute('aria-expanded', 'false');
}
toolboxBtn.onclick = (e) => {
  e.stopPropagation();
  const willOpen = toolboxMenu.classList.contains('hidden');
  toolboxMenu.classList.toggle('hidden', !willOpen);
  toolboxBtn.setAttribute('aria-expanded', String(willOpen));
};
toolboxMenu.addEventListener('click', (e) => {
  if (e.target.closest('a')) closeToolbox();
});
document.addEventListener('click', (e) => {
  if (!e.target.closest('.toolbox-wrap')) closeToolbox();
});

/* 常用万能口令抽屉 */
const pocketBackdrop = document.getElementById('pocketBackdrop');
function openPocket() {
  closeToolbox();
  document.getElementById('pocketBody').innerHTML = POCKET_PROMPTS.map((p) => `<div class="m-ticket p-3.5 space-y-2">
    <div class="flex items-center justify-between gap-2">
      <span class="font-black text-sm">${esc(p.title)}</span>
      <span class="text-[11px] font-bold px-2 py-0.5 rounded-full" style="background:#fef08a">${esc(p.tag)}</span>
    </div>
    <div class="text-xs m-muted leading-relaxed">“${esc(p.text)}”</div>
    <button class="m-btn2 !py-1 !px-2.5 !text-xs" data-copy="${esc(p.text)}">📋 复制</button>
  </div>`).join('') + `<div class="pt-2"><a href="#/rescue" id="pocketToRescue" class="m-btn w-full !py-2 !text-xs">遇报错了？进报错急诊表 →</a></div>`;
  pocketBackdrop.classList.remove('hidden');
  document.getElementById('pocketToRescue').onclick = () => pocketBackdrop.classList.add('hidden');
  track('pocket_open');
}
document.getElementById('openPocketBtn').onclick = openPocket;
document.getElementById('closePocketBtn').onclick = () => pocketBackdrop.classList.add('hidden');
pocketBackdrop.onclick = (e) => { if (e.target === pocketBackdrop) pocketBackdrop.classList.add('hidden'); };

/* 通用弹窗 */
const modalBackdrop = document.getElementById('modalBackdrop');
const modalCard = document.getElementById('modalCard');
function openModal(html) {
  closeToolbox();
  modalCard.innerHTML = html;
  modalBackdrop.classList.remove('hidden');
  modalBackdrop.classList.add('flex');
}
function closeModal() {
  modalBackdrop.classList.add('hidden');
  modalBackdrop.classList.remove('flex');
}
modalBackdrop.onclick = (e) => { if (e.target === modalBackdrop) closeModal(); };
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    closeToolbox();
    pocketBackdrop.classList.add('hidden');
    document.getElementById('uiMobSheet')?.classList.add('hidden');
  }
});

document.getElementById('openBackupBtn').onclick = () => openBackupModal(ctx, openModal, closeModal, renderRoute);
document.getElementById('footerBackupBtn').onclick = () => openBackupModal(ctx, openModal, closeModal, renderRoute);

/* Hash 路由（支持浏览器前进/后退、直链、刷新保位） */
function parseHash() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, qs] = raw.split('?');
  const params = new URLSearchParams(qs || '');
  return { path: pathPart, params };
}

function renderRoute() {
  ctx.updateHeader();
  closeToolbox();
  document.getElementById('uiMobSheet')?.classList.add('hidden');
  const { path, params } = parseHash();
  const app = document.getElementById('main-content');

  let activeNav = 'home';
  let mobNav = 'home';
  let isDayRoute = false;

  if (path === '/' || path === '') {
    app.innerHTML = homeView(ctx);
    activeNav = 'home';
    mobNav = 'home';
    window.scrollTo(0, 0);
  } else if (path === '/intro') {
    app.innerHTML = introView();
    initIntro(ctx);
    activeNav = 'toolbox';
    mobNav = 'home';
    track('intro_view');
    window.scrollTo(0, 0);
  } else if (path === '/capstone') {
    app.innerHTML = capstoneView(ctx);
    initCapstone(ctx, renderRoute);
    activeNav = 'toolbox';
    mobNav = 'capstone';
    window.scrollTo(0, 0);
  } else if (path === '/rescue') {
    app.innerHTML = rescueView();
    initRescue();
    activeNav = 'toolbox';
    mobNav = 'rescue';
    window.scrollTo(0, 0);
  } else if (path === '/fails') {
    app.innerHTML = failsView(ctx);
    initFails();
    activeNav = 'fails';
    mobNav = 'fails';
    window.scrollTo(0, 0);
  } else if (path === '/builder') {
    app.innerHTML = builderView();
    initBuilder();
    activeNav = 'toolbox';
    mobNav = 'home';
    window.scrollTo(0, 0);
  } else if (path === '/glossary') {
    app.innerHTML = glossaryView();
    initGlossary();
    activeNav = 'toolbox';
    mobNav = 'home';
    window.scrollTo(0, 0);
  } else if (/^\/day\/[0-7]$/.test(path)) {
    isDayRoute = true;
    const id = +path.split('/')[2];
    const d = DAYS[id];
    const actParam = params.has('act') ? +params.get('act') : undefined;
    const stepParam = params.has('step') ? +params.get('step') : undefined;
    app.innerHTML = dayView(d, ctx);
    initDay(d, ctx, actParam, renderRoute, stepParam);
    activeNav = 'home';
    mobNav = 'home';
    track('day_view', { day: id });
    if (typeof actParam === 'number' && !Number.isNaN(actParam)) {
      setTimeout(() => {
        const dr = document.getElementById('drama');
        dr && dr.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo(0, 0);
    }
  } else {
    app.innerHTML = homeView(ctx);
    activeNav = 'home';
    mobNav = 'home';
  }

  if (!isDayRoute) {
    ctx.renderMobileBar({ mode: 'default', activeNav: mobNav });
  }

  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('nav-on', a.dataset.nav === activeNav);
  });
  app.firstElementChild?.classList.add('fade');
}

initJargonTooltips();
window.addEventListener('hashchange', renderRoute);
renderRoute();
