import { botSvg } from '../lib/bot.js';
import { track } from '../lib/analytics.js';

const FIVE_STEPS = [
  { n: '1', icon: '💬', title: '把想法说成大白话', desc: '说清楚想做什么、给谁用、哪儿别乱动。不用懂代码。', where: '📱 手机就能学' },
  { n: '2', icon: '⚡', title: 'AI 先做出“能看”的第一版', desc: '让它先搭个最简单的单页小网页，能打开点两下就行。', where: '💻 回家开电脑做' },
  { n: '3', icon: '⭕', title: '哪不对，截图画红圈改', desc: '字太小、颜色丑、按钮歪了？截图画圈 + 说数字一次改对。', where: '📱 手机能练眼光' },
  { n: '4', icon: '🩺', title: '出错先查原因 + 勤存档', desc: '遇到白屏别吼“快修”，把报错给它先找原因；改好立刻存档。', where: '💻 遇到再查急诊' },
  { n: '5', icon: '🎉', title: '放到网上，发链接给朋友', desc: '免费放到托管平台，拿一个谁都能在手机点开的网址！', where: '💻 最后一步上线' }
];

const SIX_TERMS = [
  { term: 'AI 工具', en: 'Antigravity / Codex', meta: '自带厨师的厨房', desc: '它能帮你读文件、写代码、跑命令。你只负责派活和验收。' },
  { term: '提示词', en: 'Prompt', meta: '点菜单', desc: '你发给 AI 的那段中文要求。写越清，端出来的菜越对味。' },
  { term: '前端 / 后端', en: 'Frontend / Backend', meta: '前厅摆盘 / 后厨加工', desc: '看得见点得到的是前端；算账、调 AI 的是后端。很多小工具只有前端！' },
  { term: '本地保存 / 数据库', en: 'localStorage / DB', meta: '小本本 / 冷库账本', desc: '让数据刷新不丢。单人小工具用“浏览器本地小本本”就够了。' },
  { term: 'Git 存档', en: 'Git Commit', meta: '游戏存档点', desc: '每搞定一小步就存一次档；后面改崩了随时一键退回。' },
  { term: '部署上线', en: 'Deploy', meta: '开门营业', desc: '把只在你电脑里能看的网页，搬到网上变成大家都能打开的网址。' }
];

export function introView() {
  return `<div class="space-y-6">
    <section class="m-focus p-5 sm:p-6 flex items-center gap-4 flex-wrap halftone">
      <div class="w-16 h-16 shrink-0 bob">${botSvg('happy')}</div>
      <div class="flex-1 min-w-[200px] space-y-1">
        <span class="nar-cap">🌱 60 秒热身 · 先看懂再开工</span>
        <h1 class="text-2xl font-black">没写过代码？先花 1 分钟看这张地图</h1>
        <p class="text-sm m-muted">手机躺着看完全没问题——<b style="color:var(--ink)">不需要装软件、不需要背英文</b>，先混个脸熟就赢一半！</p>
      </div>
    </section>

    <section class="m-panel p-5 sm:p-6 space-y-4">
      <h2 class="text-lg font-black">① 做一款小产品，其实就这 5 步</h2>
      <div class="space-y-2.5">
        ${FIVE_STEPS.map((s) => `<div class="m-soft p-3.5 flex items-start gap-3">
          <div class="w-8 h-8 rounded-full shrink-0 flex items-center justify-center font-black text-sm" style="background:#fde047;border:2px solid var(--ink)">${s.n}</div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="font-black text-sm sm:text-base">${s.icon} ${s.title}</span>
              <span class="text-[11px] font-bold px-2 py-0.5 rounded-full" style="background:#fff;border:1px solid var(--line)">${s.where}</span>
            </div>
            <div class="text-xs sm:text-sm m-muted mt-0.5">${s.desc}</div>
          </div>
        </div>`).join('')}
      </div>
    </section>

    <section class="chalk p-5 sm:p-6 space-y-4">
      <div class="space-y-1">
        <h2 class="text-lg font-black" style="color:#fde047">② 先和这 6 个高频词混个脸熟</h2>
        <p class="text-xs opacity-80">真的只要这 6 个！剩下二十多个词不用背——后面遇到时点旁边的小黄 <span class="jg-q">?</span> 就能原地看人话。</p>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        ${SIX_TERMS.map((t) => `<div class="p-3.5 rounded-2xl space-y-1" style="background:rgba(255,255,255,.07)">
          <div class="font-black text-sm" style="color:#fff">${t.term} <span class="text-xs font-normal opacity-70">(${t.en})</span></div>
          <div><span class="text-[11px] font-extrabold px-2 py-0.5 rounded-full" style="background:#fde047;color:#2e1f15">${t.meta}</span></div>
          <div class="text-xs opacity-85 pt-0.5">${t.desc}</div>
        </div>`).join('')}
      </div>
    </section>

    <section class="m-panel p-5 text-center space-y-3" style="background:#fffaf0">
      <div class="text-sm font-bold">是不是比想象中简单多了？手机上看完这页，就可以进第 0 话听故事啦 👇</div>
      <div class="flex gap-2.5 justify-center flex-wrap">
        <a href="#/day/0" id="introDoneBtn" class="m-btn">🎉 混脸熟啦，进入第 0 话 →</a>
        <a href="#/" class="m-btn2">先回目录逛逛</a>
      </div>
    </section>
  </div>`;
}

export function initIntro(ctx) {
  const btn = document.getElementById('introDoneBtn');
  if (btn) {
    btn.onclick = () => {
      ctx.state.introDone = true;
      ctx.persist();
      track('intro_complete');
    };
  }
}
