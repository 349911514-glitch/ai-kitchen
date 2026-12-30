import { botSvg } from '../lib/bot.js';
import { esc, confettiBurst, toast } from '../lib/ui.js';
import { track } from '../lib/analytics.js';

const INGREDIENTS = [
  { id: 'egg', label: '🥚 鸡蛋' },
  { id: 'tomato', label: '🍅 番茄' },
  { id: 'cabbage', label: '🥬 白菜' },
  { id: 'potato', label: '🥔 土豆' },
  { id: 'noodle', label: '🍜 面条' },
  { id: 'beef', label: '🥩 牛肉' }
];

const RECIPES = [
  {
    id: 'tomato-egg',
    name: '番茄炒蛋盖面',
    time: '10 分钟',
    needs: ['tomato', 'egg', 'noodle'],
    steps: '番茄切块炒出汁 → 倒入蛋液划散 → 盖在煮好的面条上，开炫！'
  },
  {
    id: 'beef-noodle',
    name: '番茄牛肉暖胃面',
    time: '15 分钟',
    needs: ['tomato', 'beef', 'noodle'],
    steps: '番茄炒出红汤 → 下牛肉片变色 → 加开水煮面 4 分钟出锅。'
  },
  {
    id: 'egg-noodle',
    name: '白菜鸡蛋炒面',
    time: '12 分钟',
    needs: ['egg', 'cabbage', 'noodle'],
    steps: '煎散鸡蛋盛出 → 白菜大火断生 → 倒面条和蛋拌匀淋一圈生抽。'
  },
  {
    id: 'potato-beef',
    name: '酱香土豆焖牛肉',
    time: '18 分钟',
    needs: ['potato', 'beef'],
    steps: '牛肉煎变色 → 扔土豆块加两勺生抽一碗水 → 小火咕嘟到绵软。'
  },
  {
    id: 'tomato-egg-plain',
    name: '灵魂番茄炒蛋',
    time: '8 分钟',
    needs: ['tomato', 'egg'],
    steps: '蛋液炒嫩盛出 → 番茄炒沙放点糖 → 蛋回锅裹汁，配啥都香！'
  },
  {
    id: 'cabbage',
    name: '脆爽醋溜白菜',
    time: '7 分钟',
    needs: ['cabbage'],
    steps: '热锅爆香蒜片 → 白菜帮子先下锅大火猛炒 → 出锅前沿锅边淋一圈醋。'
  },
  {
    id: 'potato',
    name: '酸辣爽脆土豆丝',
    time: '10 分钟',
    needs: ['potato'],
    steps: '土豆切丝冲掉淀粉 → 大火爆炒 2 分钟 → 盐和白醋一泼立马清脆！'
  },
  {
    id: 'egg-cake',
    name: '万能快手蛋饼',
    time: '6 分钟',
    needs: ['egg'],
    steps: '两颗蛋打匀加点盐 → 平底锅小火摊成金黄圆饼，卷啥都好吃。'
  },
  {
    id: 'mystery',
    name: '冰箱大乱炖急救锅',
    time: '12 分钟',
    needs: [],
    steps: '把勾中的菜全切块丢进锅 → 加半锅水 + 盐 + 生抽 → 煮熟就是晚饭！'
  }
];

function pickRecipe(pickedIds, avoidId) {
  if (!pickedIds.length) {
    return {
      id: 'empty',
      name: '空气拌白开水',
      time: '0 分钟',
      needs: [],
      steps: '冰箱空空如也！快在上面随便勾两样食材再点按钮～'
    };
  }
  const candidates = [];
  for (const r of RECIPES) {
    if (!r.needs.length) continue;
    const matched = r.needs.filter((k) => pickedIds.includes(k)).length;
    if (matched <= 0) continue;
    const missing = r.needs.length - matched;
    const rankScore = (missing === 0 ? 100 : 0) + matched * 10 - missing * 2;
    candidates.push({ r, rankScore });
  }
  if (!candidates.length) return RECIPES[RECIPES.length - 1];
  const pool = candidates.length > 1 ? candidates.filter((x) => x.r.id !== avoidId) : candidates;
  pool.sort((a, b) => b.rankScore - a.rankScore);
  const bestScore = pool[0].rankScore;
  const top = pool.filter((x) => x.rankScore === bestScore).map((x) => x.r);
  return top[Math.floor(Math.random() * top.length)] || pool[0].r;
}

const PROMPTS = {
  s1: `我想做一个网页版小工具，叫《冰箱剩菜救星》。\n\n用途：我勾选冰箱里有的菜，点按钮就随机推荐 1 个 15 分钟内能做完的菜谱和 3 步简易做法。\n\n要求：先做最简单的单页网页，中文界面，手机也能看；先别写代码，给我看一下你的计划。`,
  s2: `计划没问题，开始做吧！\n先做最简单的能跑版本就行，做完告诉我双击哪个文件打开看。`,
  s3: `请参考截图红圈，帮我改 3 个地方：\n1. 「推荐一个」改成橘黄色圆角大按钮（高度 48px，手指好点、白字加粗）；\n2. 食材标签选中后变成浅橘色带勾；\n3. 每道菜加一个「❤️ 收藏」按钮，把收藏记在浏览器本地，关掉网页再打开不丢。\n其余逻辑别乱动。`,
  s4: `我点了「❤️ 收藏」按钮没反应，浏览器里看到这句报错：\n「Uncaught TypeError: Cannot read properties of undefined」\n\n先别急着改代码！用大白话告诉我这是啥意思、哪儿写错了；确认修好后再帮我存个档（Git 提交）。`,
  s5: `这个《冰箱剩菜救星》我自己用着挺顺手，想发到网上让朋友手机也能点开。\n请用大白话一步一步教我免费发到 Cloudflare Pages，每一步告诉我点哪个按钮。`
};

const QUICK_TERMS = [
  { step: '第 1 步', term: '提示词 (Prompt)', meta: '点菜单', desc: '你刚才发给 AI 的那段中文要求。' },
  { step: '第 2 步', term: '前端网页 (Frontend)', meta: '前厅摆盘', desc: '看得见、能点的按钮和菜谱页面。很多小工具只有前端！' },
  { step: '第 3 步', term: '本地保存 (localStorage)', meta: '浏览器小本本', desc: '让「❤️ 收藏」关掉网页再打开还在，不用花钱买服务器。' },
  { step: '第 4 步', term: '报错急诊', meta: '先诊断再动刀', desc: '坏了别吼“快修”，把现象和红字给 AI，先查原因再动手。' },
  { step: '第 4 步', term: 'Git 存档', meta: '游戏存盘点', desc: '修好就存一次档，后面改崩了随时一键退回。' },
  { step: '第 5 步', term: '部署上线 (Deploy)', meta: '开门营业', desc: '把只有你电脑能看的网页，搬成谁都能在手机点开的网址。' }
];

function renderChatPair({ userLabel = '🧑‍💼 你发给 AI 的话', userText, copyPrompt, botMood = 'happy', botName = '阿 Gent', botText, tone = '' }) {
  return `<div class="space-y-2.5">
    <div class="space-y-1.5">
      <div class="flex items-end gap-2.5 justify-end">
        <div class="min-w-0 max-w-[90%] sm:max-w-[82%] space-y-1">
          <div class="text-[11px] font-bold m-muted text-right">${userLabel}</div>
          <div class="bubble bubble-me bubble-tail-r text-xs sm:text-sm whitespace-pre-wrap break-words">${esc(userText)}</div>
        </div>
        <div class="w-10 h-10 rounded-full shrink-0 flex items-center justify-center text-xl" style="background:#fed7aa;border:2px solid var(--ink)">🧑‍💼</div>
      </div>
      ${copyPrompt ? `<div class="text-right pr-12"><button type="button" class="m-btn2 !py-1 !px-2.5 !text-[11.5px]" data-copy="${esc(copyPrompt)}">📋 复制这句话</button></div>` : ''}
    </div>
    <div class="flex items-end gap-2.5">
      <div class="w-11 h-11 shrink-0">${botSvg(botMood)}</div>
      <div class="min-w-0 max-w-[90%] sm:max-w-[82%] space-y-1">
        <div class="text-[11px] font-bold m-muted">${botName}</div>
        <div class="bubble bubble-tail-l text-xs sm:text-sm whitespace-pre-wrap break-words ${tone}">${esc(botText)}</div>
      </div>
    </div>
  </div>`;
}

function renderRedCircleMock() {
  return `<div class="rounded-xl p-3 space-y-2 relative" style="background:#f3f4f6;border:1.5px solid #9ca3af;font-family:serif">
    <div class="text-[11px] text-gray-500">📸 你截图随手画了个红圈发给 AI：</div>
    <div class="text-sm font-bold text-gray-800">冰箱剩菜救星</div>
    <div class="text-xs text-gray-600 flex gap-2 flex-wrap">
      <span>[✓] 鸡蛋</span><span>[✓] 番茄</span><span>[ ] 白菜</span>
    </div>
    <div class="pt-1 flex items-center gap-2 flex-wrap">
      <div class="relative inline-block">
        <span class="inline-block px-2 py-0.5 text-xs text-gray-800" style="background:#e5e7eb;border:1px solid #6b7280">推荐一个</span>
        <svg viewBox="0 0 110 42" class="absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] pointer-events-none" aria-hidden="true">
          <ellipse cx="55" cy="21" rx="50" ry="16" fill="none" stroke="#dc2626" stroke-width="3.2" stroke-dasharray="180 6" transform="rotate(-3 55 21)"/>
        </svg>
      </div>
      <span class="text-xs font-black px-2 py-0.5 rounded-lg" style="background:#fee2e2;color:#b91c1c;font-family:sans-serif">← 太丑了！改大橘色圆角，加收藏</span>
    </div>
  </div>`;
}

function renderWechatGroup() {
  return `<div class="rounded-2xl overflow-hidden max-w-sm mx-auto" style="background:#ededed;border:2px solid var(--ink);box-shadow:4px 4px 0 var(--ink)">
    <div class="px-3.5 py-2 flex items-center justify-between text-xs font-black" style="background:#f7f7f7;border-bottom:1px solid #dcdcdc">
      <span>👨‍👩‍👧 相亲相爱一家人 (6)</span><span class="opacity-50">···</span>
    </div>
    <div class="p-3 space-y-2.5 text-xs">
      <div class="flex items-start gap-2 justify-end">
        <div class="rounded-xl p-2.5 space-y-1.5 max-w-[82%]" style="background:#fff;border:1px solid #e5e5e5">
          <div class="font-black text-[12.5px]">🍳 冰箱剩菜救星</div>
          <div class="text-[11px] text-gray-500">点一下冰箱里有的菜，10 分钟解决晚饭</div>
          <div class="text-[10.5px] font-bold pt-1" style="color:#ea580c;border-top:1px dashed #eee">https://my-fridge.pages.dev</div>
        </div>
        <div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style="background:#fed7aa">🧑‍💼</div>
      </div>
      <div class="flex items-start gap-2">
        <div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style="background:#fde68a">👩</div>
        <div class="rounded-xl px-2.5 py-1.5 font-bold" style="background:#fff">哟！儿子你啥时候会做软件了？今晚就炒番茄炒蛋！</div>
      </div>
      <div class="flex items-start gap-2">
        <div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style="background:#bfdbfe">👨</div>
        <div class="rounded-xl px-2.5 py-1.5 font-bold" style="background:#fff">牛啊！链接我收藏了，下班路上就点开看 👍</div>
      </div>
    </div>
  </div>`;
}

export function introView() {
  return `<div class="space-y-6">
    <!-- 封面横幅 -->
    <section class="m-focus p-5 sm:p-6 flex items-center gap-4 flex-wrap halftone">
      <div class="w-16 h-16 shrink-0 bob">${botSvg('proud')}</div>
      <div class="flex-1 min-w-[200px] space-y-1.5">
        <span class="nar-cap">🎬 1 分钟漫画剧场 · 看完就开窍</span>
        <h1 class="text-2xl sm:text-3xl font-black leading-tight">从一条灵感，手把手造出<br><span class="m-accent">《冰箱剩菜救星》</span>食谱 App</h1>
        <p class="text-sm m-muted">别背概念了！直接看一个零基础小白，怎么<b style="color:var(--ink)">从第一句发给 AI 的话</b>开始，一路改丑、修报错、发到公网给家人点开。</p>
      </div>
    </section>

    <!-- 章节快速跳转 -->
    <nav class="m-panel p-1.5 flex gap-1.5 overflow-x-auto whitespace-nowrap no-scrollbar" aria-label="步骤跳转">
      ${[
        ['intro-s0', '0 灵感'],
        ['intro-s1', '1 第一句话'],
        ['intro-s2', '2 能跑第一版'],
        ['intro-s3', '3 改好看(可玩)'],
        ['intro-s4', '4 修报错+存档'],
        ['intro-s5', '5 发到公网']
      ].map(([id, label], i) => `<button type="button" data-jump="${id}" class="nav-btn !py-1.5 !px-3 text-xs shrink-0 ${i === 0 ? 'nav-on' : ''}">${label}</button>`).join('')}
    </nav>

    <!-- 第 0 步：灵光一闪 -->
    <section id="intro-s0" class="m-focus strip-bg scroll-mt-20">
      <div class="mg-panel halftone p-4 sm:p-5 space-y-4">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <span class="nar-cap">第 0 步 · 灵光一闪（连电脑都不用开）</span>
          <span class="sfx sfx-gold text-base sm:text-xl" style="transform:rotate(-5deg)">咕噜噜~</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-[1.1fr_.9fr] gap-3.5 items-center">
          <div class="flex items-center gap-3">
            <div class="w-16 h-16 rounded-full shrink-0 flex items-center justify-center text-4xl" style="background:#fed7aa;border:2.2px solid var(--ink)">🧑‍💼</div>
            <div class="bubble bubble-me bubble-tail-l text-xs sm:text-sm">晚上 8 点开冰箱：半颗番茄、两颗鸡蛋、一把白菜……<br><b>又是“今天吃啥”的世纪难题！</b></div>
          </div>
          <div class="m-panel p-3.5 text-center space-y-1" style="background:#fef9c3;border-color:#eab308">
            <div class="text-2xl">💡</div>
            <div class="font-black text-sm">点子诞生！</div>
            <div class="text-xs m-muted">做个小工具：勾选冰箱里有的菜，点一下就推荐 15 分钟快手菜谱！</div>
          </div>
        </div>
        <div class="text-xs font-bold px-3 py-2 rounded-xl" style="background:#fff;border:1.5px dashed #d9c6ad">
          🧑‍🏫 大白话：好工具不用改变世界，<b>先解决你自己每天烦的小事</b>。不用学画图纸，心里有一句话就够开工！
        </div>
      </div>
    </section>

    <!-- 第 1 步：发给 AI 的第一句话 -->
    <section id="intro-s1" class="m-focus strip-bg scroll-mt-20">
      <div class="mg-panel halftone-blue p-4 sm:p-5 space-y-4">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <span class="nar-cap">第 1 步 · 打开 AI，发出「第一句话」</span>
          <span class="sfx sfx-blue text-base sm:text-xl" style="transform:rotate(4deg)">开聊!</span>
        </div>
        <div class="rounded-2xl p-3.5 space-y-2.5" style="background:#fff;border:1.8px solid #93c5fd">
          <div class="text-xs sm:text-sm font-black" style="color:#1e3a8a">📺 先搞懂：电脑上的 AI 编程软件，跟手机聊豆包有什么区别？</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div class="rounded-xl p-3 space-y-1" style="background:#f8fafc;border:1.5px solid #cbd5e1">
              <div class="font-black">💬 手机聊豆包 / ChatGPT</div>
              <div class="m-muted leading-snug">只回你一大段看不懂的英文代码，你也不知道贴到电脑哪儿。</div>
            </div>
            <div class="rounded-xl p-3 space-y-2" style="background:#eff6ff;border:1.5px solid #60a5fa">
              <div class="font-black" style="color:#1d4ed8">🛠️ 电脑装 AI 编程软件（Antigravity / Codex / Cursor）</div>
              <div class="grid grid-cols-2 gap-1.5 text-[11px]">
                <div class="rounded-lg p-2" style="background:#fff;border:1px dashed #93c5fd">
                  <div class="font-bold">📁 你的空文件夹</div>
                  <div class="font-mono text-[10.5px] m-accent">my-fridge</div>
                  <div class="m-muted leading-tight mt-0.5">空的，等着 AI 帮你建文件</div>
                </div>
                <div class="rounded-lg p-2" style="background:#fff;border:1px dashed #93c5fd">
                  <div class="font-bold">💬 像微信的聊天框</div>
                  <div class="m-muted leading-tight mt-0.5">你打中文提要求，AI 直接在左边建文件、写网页！</div>
                </div>
              </div>
            </div>
          </div>
          <div class="text-[11.5px] m-muted font-semibold">📱 现在用手机先看懂全程就行；真正动手时再回家坐电脑前装一个软件（都有免费额度）。</div>
        </div>
        <p class="text-xs sm:text-sm font-bold" style="color:#1e3a8a">不用背英文代码——像发微信一样说清楚 3 件事：<b>叫啥、干啥用、先给我看计划</b>。</p>
        ${renderChatPair({
          userText: PROMPTS.s1,
          copyPrompt: PROMPTS.s1,
          botMood: 'happy',
          botText: '收到老板！食谱计划做好了：\n① 顶部放 6 个食材勾选框\n② 点按钮从 9 道快手菜里配 1 道 + 3 步做法\n③ 手机竖屏也能看\n\n老板觉得行，说声「开炒」我就动手！'
        })}
        <div class="text-xs font-bold px-3 py-2 rounded-xl" style="background:#fff;border:1.5px dashed #93c5fd">
          💡 <b>关键小套路</b>：结尾加一句「先别写代码，给我看计划」——就像让厨师先报菜名，不怕一上来炒出你不吃的！
        </div>
      </div>
    </section>

    <!-- 第 2 步：做出能点两下的第一版 -->
    <section id="intro-s2" class="m-focus strip-bg scroll-mt-20">
      <div class="mg-panel halftone p-4 sm:p-5 space-y-4">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <span class="nar-cap">第 2 步 · 叮！先做出「能点两下」的素颜版</span>
          <span class="sfx sfx-gold text-base sm:text-xl" style="transform:rotate(-4deg)">哐当哐当!</span>
        </div>
        ${renderChatPair({
          userText: PROMPTS.s2,
          copyPrompt: PROMPTS.s2,
          botMood: 'proud',
          botText: '出锅啦！我在你的文件夹里新建了一个叫 index.html 的网页文件，双击它就能打开。\n长这样——能跑，就是……有点像食堂公告栏👇'
        })}
        <div class="rounded-xl p-3 space-y-1.5 text-xs" style="background:#fff;border:1.5px solid var(--line)">
          <div class="flex items-center gap-2 flex-wrap font-bold">
            <span class="px-2 py-0.5 rounded-lg" style="background:#f5ece0">📁 桌面 / my-fridge</span>
            <span class="m-muted">→</span>
            <span class="px-2 py-0.5 rounded-lg" style="background:#fef08a;border:1.5px solid var(--ink)">🌐 index.html</span>
          </div>
          <div class="m-muted leading-snug">这就是 AI 刚帮你建好的网页文件！不用看里面的英文代码，鼠标双击它，浏览器就会弹出下面这个画面 👇</div>
        </div>
        <div class="max-w-[330px] mx-auto space-y-1.5">
          <div class="flex items-center justify-between text-[11px] font-bold m-muted px-1">
            <span>👇 点着试玩（v0.1 素颜刚出锅）</span>
            <span class="stamp stamp-meh !text-[10px] !py-0 !px-1.5">能用但丑</span>
          </div>
          <div id="recipeV1Box"></div>
        </div>
      </div>
    </section>

    <!-- 第 3 步：截图画红圈改好看 -->
    <section id="intro-s3" class="m-focus strip-bg scroll-mt-20">
      <div class="mg-panel halftone p-4 sm:p-5 space-y-4">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <span class="nar-cap">第 3 步 · 截图画红圈，把素颜改漂亮</span>
          <span class="sfx text-base sm:text-xl" style="transform:rotate(-5deg)">变身!</span>
        </div>
        <p class="text-xs sm:text-sm m-muted">千万别光说“帮我弄高级点”！<b>截个图画红圈 + 说颜色/大小 + 加一个小功能（❤️ 收藏）</b>，AI 一次就能改到位：</p>
        ${renderRedCircleMock()}
        ${renderChatPair({
          userText: PROMPTS.s3,
          copyPrompt: PROMPTS.s3,
          botMood: 'proud',
          botText: '改好啦！大橘色圆角按钮 + 浅橘选中态 + 刷新不丢的「❤️ 收藏」全部就位！\n点下面开关对比一下整容前后👇'
        })}
        <div class="max-w-[340px] mx-auto space-y-2.5 pt-1">
          <div class="flex items-center justify-center gap-1.5 p-1 rounded-xl" style="background:#efe0c4">
            <button type="button" id="cmpV1Btn" class="flex-1 py-1.5 rounded-lg text-xs font-bold border-0 cursor-pointer" style="background:transparent;color:var(--muted)">😑 素颜 v0.1</button>
            <button type="button" id="cmpV2Btn" class="flex-1 py-1.5 rounded-lg text-xs font-black border-0 cursor-pointer" style="background:var(--ink);color:#fff">✨ 精修 v0.2</button>
          </div>
          <div id="recipeCompareBox"></div>
        </div>
      </div>
    </section>

    <!-- 第 4 步：修报错 + 存档 -->
    <section id="intro-s4" class="m-focus strip-bg scroll-mt-20">
      <div class="mg-panel halftone-red p-4 sm:p-5 space-y-4">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <span class="nar-cap">第 4 步 · 坏了？别吼，先急诊再存档</span>
          <span class="sfx text-base sm:text-xl" style="transform:rotate(5deg)">轰——!!</span>
        </div>
        <div class="rounded-xl p-3 space-y-1 text-xs leading-relaxed" style="background:#fff;border:1.5px solid #fca5a5">
          <div class="font-black m-red">❓ 按钮点不动了，我去哪儿找报错？</div>
          <div>① <b>最简单</b>：直接截一张出问题的图，告诉 AI「我点了收藏没反应，帮我查查原因」；</div>
          <div>② 如果屏幕上（或按 F12 打开的监控屏里）跳出一行英文红字，<b>不用自己看懂</b>，整段复制贴给 AI 就行！</div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div class="rounded-xl p-3 space-y-1" style="background:#fee2e2;border:1.8px solid #dc2626">
            <div class="text-xs font-black m-red">❌ 小白踩坑吼法</div>
            <div class="text-xs sm:text-sm font-bold">“收藏点不动了！快修好！”</div>
            <div class="text-[11px] m-muted">阿 Gent 没看到报错，只能瞎猜，越改越乱！</div>
          </div>
          <div class="rounded-xl p-3 space-y-1" style="background:#f0fdf4;border:1.8px solid #15803d">
            <div class="text-xs font-black m-green">✅ 老手淡定问法</div>
            <div class="text-xs sm:text-sm font-bold">贴报错 + 说清“点啥没反应” + “先别改代码”</div>
            <div class="text-[11px] m-muted">3 秒定位病因，改好立刻存盘不怕崩！</div>
          </div>
        </div>
        ${renderChatPair({
          userText: PROMPTS.s4,
          copyPrompt: PROMPTS.s4,
          botMood: 'happy',
          botText: '抓到了！是我把收藏本名字少打了一个字母 “s”。\n已修好并帮你「存了个档」（以后就算改炸了，说一声“退回上一版”就满血复活）！'
        })}
        <div class="text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-2" style="background:#fff;border:1.5px dashed #fca5a5">
          <span class="text-base">💾</span>
          <span>每搞定一个小功能就喊 AI：<b>「帮我存个档」</b>（专业名 Git 提交，就像写 Word 文档时按 Ctrl+S 另存一个「好用版」，以后改坏了一句话退回刚才！）</span>
        </div>
      </div>
    </section>

    <!-- 第 5 步：发到公网 -->
    <section id="intro-s5" class="m-focus strip-bg scroll-mt-20">
      <div class="mg-panel halftone p-4 sm:p-5 space-y-4">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <span class="nar-cap">第 5 步 · 开门营业！发到公网手机点开</span>
          <span class="sfx sfx-gold text-base sm:text-xl" style="transform:rotate(-5deg)">开业大吉!</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div class="rounded-xl p-3 space-y-1" style="background:#fff;border:1.5px solid var(--line)">
            <div class="font-black text-xs sm:text-sm">💻 现在：只在你电脑硬盘</div>
            <div class="text-[11.5px] m-muted leading-snug">双击能看，但文件在你自己电脑里，发微信给朋友打不开</div>
          </div>
          <div class="rounded-xl p-3 space-y-1" style="background:#fff7ed;border:1.5px solid #fdba74">
            <div class="font-black text-xs sm:text-sm">☁️ 传到免费托管平台</div>
            <div class="text-[11.5px] m-muted leading-snug">比如 Cloudflare Pages，像把照片传进云相册，把文件夹拖上去就免费放网上</div>
          </div>
          <div class="rounded-xl p-3 space-y-1" style="background:#f0fdf4;border:1.5px solid #86efac">
            <div class="font-black text-xs sm:text-sm">🌍 拿到专属网址</div>
            <div class="text-[11.5px] m-muted leading-snug">生成 https://... 链接，发进微信群，爸妈手机点一下就能打开！</div>
          </div>
        </div>
        <p class="text-xs sm:text-sm m-muted">不用自己研究按钮在哪，直接把下面这句话发给 AI，它会一步一步带你在免费平台上点完：</p>
        ${renderChatPair({
          userText: PROMPTS.s5,
          copyPrompt: PROMPTS.s5,
          botMood: 'proud',
          botText: '搞定！你的专属公网网址生成啦 👉 https://my-fridge.pages.dev\n不用买服务器、手机不用装 App，直接甩进微信群就能用！'
        })}
        ${renderWechatGroup()}
      </div>
    </section>

    <!-- 顺便混个脸熟（折叠不吓人） -->
    <details class="chalk p-4 sm:p-5">
      <summary class="font-black text-sm sm:text-base cursor-pointer" style="color:#fde047">📖 顺手混个脸熟：刚才 5 步里悄悄用到的 6 个专业词（不想记点这里收着就行）</summary>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-4">
        ${QUICK_TERMS.map((t) => `<div class="p-3 rounded-xl space-y-1" style="background:rgba(255,255,255,.07)">
          <div class="text-[10.5px] font-bold opacity-70">${t.step}</div>
          <div class="font-black text-sm" style="color:#fff">${t.term}</div>
          <div><span class="text-[10.5px] font-extrabold px-2 py-0.5 rounded-full" style="background:#fde047;color:#2e1f15">${t.meta}</span></div>
          <div class="text-xs opacity-85 pt-0.5">${t.desc}</div>
        </div>`).join('')}
      </div>
    </details>

    <!-- 结尾 CTA -->
    <section class="m-panel p-5 sm:p-6 text-center space-y-3" style="background:linear-gradient(135deg,#fffaf0,#ffedd5);border-color:#f59e0b">
      <div class="font-black text-base sm:text-lg">🎉 原来做一个 App 就是这 5 步！</div>
      <div class="text-xs sm:text-sm m-muted">看懂了《冰箱剩菜救星》怎么诞生，接下来我们真刀真枪边看漫画、边做属于你的<b>《部门午餐抽签器》</b>！</div>
      <div class="flex gap-2.5 justify-center flex-wrap pt-1">
        <a href="#/day/0" id="introDoneBtn" class="m-btn">🚀 看懂啦！进第 0 话开店 →</a>
        <a href="#/capstone" class="m-btn2">看 8 步实战清单</a>
      </div>
    </section>
  </div>`;
}

function renderRecipeWidget(container, { styleMode, picked, recipe, favs, onToggleIng, onRoll, onToggleFav }) {
  if (!container) return;
  const isFav = recipe && favs.has(recipe.id);

  if (styleMode === 'v1') {
    // 故意丑萌的 1998 食堂公告栏风
    container.innerHTML = `<div style="background:#fff;border:1px solid #999;padding:10px;font-family:serif;color:#111;border-radius:2px">
      <div style="font-weight:bold;font-size:14px;margin-bottom:6px;border-bottom:1px solid #ccc;padding-bottom:3px">冰箱剩菜救星 v0.1</div>
      <div style="font-size:12px;margin-bottom:8px;line-height:1.8">
        ${INGREDIENTS.map((ing) => `<label style="display:inline-block;margin-right:8px;cursor:pointer">
          <input type="checkbox" data-ing="${ing.id}" ${picked.has(ing.id) ? 'checked' : ''} /> ${ing.label.replace(/^.+\s/, '')}
        </label>`).join('')}
      </div>
      <button type="button" data-roll style="font-size:12px;padding:2px 8px;background:#e5e5e5;border:1px solid #777;color:#000;cursor:pointer">推荐一个</button>
      ${recipe ? `<div style="margin-top:8px;padding:6px;background:#f5f5f5;border:1px solid #ddd;font-size:12px">
        <div><b>${esc(recipe.name)}</b>（${esc(recipe.time)}）</div>
        <div style="color:#444;margin-top:2px">${esc(recipe.steps)}</div>
      </div>` : ''}
    </div>`;
  } else {
    // v0.2 精修暖橘圆角手机 UI
    container.innerHTML = `<div class="rounded-2xl p-3.5 space-y-3" style="background:#fffdf9;border:2.2px solid var(--ink);box-shadow:3px 3px 0 var(--ink)">
      <div class="flex items-center justify-between gap-2">
        <span class="font-black text-sm">🍳 冰箱剩菜救星</span>
        <span class="text-[11px] font-bold px-2 py-0.5 rounded-full" style="background:#fee2e2;color:#b91c1c">❤️ 已收藏 ${favs.size} 道</span>
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${INGREDIENTS.map((ing) => {
          const on = picked.has(ing.id);
          return `<button type="button" data-ing="${ing.id}" class="px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer transition" style="background:${on ? '#ffedd5' : '#f5ece0'};border:1.5px solid ${on ? '#f97316' : '#e0cfba'};color:${on ? '#c2410c' : '#2e1f15'}">${on ? '✓ ' : ''}${ing.label}</button>`;
        }).join('')}
      </div>
      <button type="button" data-roll class="w-full py-3 rounded-xl font-black text-sm text-white cursor-pointer" style="background:#f97316;border:2px solid #2e1f15;box-shadow:0 3px 0 #2e1f15">🎲 帮我配一道菜</button>
      ${recipe ? `<div class="p-3 rounded-xl space-y-1.5 fade" style="background:#fff7ed;border:1.5px solid #fdba74">
        <div class="flex items-center justify-between gap-2">
          <div class="font-black text-sm">${esc(recipe.name)}</div>
          <span class="text-[11px] font-bold px-1.5 py-0.5 rounded-md shrink-0" style="background:#fef08a">⏱ ${esc(recipe.time)}</span>
        </div>
        <div class="text-xs m-muted leading-snug">${esc(recipe.steps)}</div>
        <button type="button" data-fav class="px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer" style="background:${isFav ? '#fee2e2' : '#fff'};border:1.5px solid ${isFav ? '#ef4444' : '#e0cfba'};color:${isFav ? '#b91c1c' : '#2e1f15'}">${isFav ? '❤️ 已收藏（刷新不丢）' : '🤍 收藏这道菜'}</button>
      </div>` : ''}
    </div>`;
  }

  container.querySelectorAll('[data-ing]').forEach((el) => {
    const ev = el.tagName === 'INPUT' ? 'onchange' : 'onclick';
    el[ev] = () => onToggleIng(el.dataset.ing);
  });
  container.querySelector('[data-roll]')?.addEventListener('click', onRoll);
  container.querySelector('[data-fav]')?.addEventListener('click', onToggleFav);
}

export function initIntro(ctx) {
  // 顶部章节锚点平滑跳转（不改 hash，避免触发路由回首页）
  const jumpBtns = [...document.querySelectorAll('[data-jump]')];
  jumpBtns.forEach((b) => {
    b.onclick = () => {
      jumpBtns.forEach((x) => x.classList.toggle('nav-on', x === b));
      const target = document.getElementById(b.dataset.jump);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
  });

  // 共享迷你食谱演示状态
  const picked = new Set(['egg', 'tomato']);
  const favs = new Set();
  let curRecipe = RECIPES[4]; // 番茄炒蛋
  let cmpMode = 'v2';

  const v1Box = document.getElementById('recipeV1Box');
  const cmpBox = document.getElementById('recipeCompareBox');
  const cmpV1Btn = document.getElementById('cmpV1Btn');
  const cmpV2Btn = document.getElementById('cmpV2Btn');

  function syncCmpTabs() {
    if (!cmpV1Btn || !cmpV2Btn) return;
    cmpV1Btn.style.background = cmpMode === 'v1' ? '#2e1f15' : 'transparent';
    cmpV1Btn.style.color = cmpMode === 'v1' ? '#fff' : '#6f5946';
    cmpV2Btn.style.background = cmpMode === 'v2' ? '#2e1f15' : 'transparent';
    cmpV2Btn.style.color = cmpMode === 'v2' ? '#fff' : '#6f5946';
  }

  function renderAll() {
    const handlers = {
      picked,
      recipe: curRecipe,
      favs,
      onToggleIng(id) {
        if (picked.has(id)) picked.delete(id);
        else picked.add(id);
        renderAll();
      },
      onRoll() {
        curRecipe = pickRecipe([...picked], curRecipe?.id);
        renderAll();
        track('intro_recipe_roll');
      },
      onToggleFav() {
        if (!curRecipe) return;
        if (favs.has(curRecipe.id)) {
          favs.delete(curRecipe.id);
          toast('已取消收藏');
        } else {
          favs.add(curRecipe.id);
          confettiBurst(10, ctx.state.reduceMotion);
          toast(`❤️ 已收藏《${curRecipe.name}》！`);
        }
        renderAll();
      }
    };
    renderRecipeWidget(v1Box, { ...handlers, styleMode: 'v1' });
    renderRecipeWidget(cmpBox, { ...handlers, styleMode: cmpMode });
    syncCmpTabs();
  }

  if (cmpV1Btn) cmpV1Btn.onclick = () => { cmpMode = 'v1'; renderAll(); };
  if (cmpV2Btn) cmpV2Btn.onclick = () => { cmpMode = 'v2'; renderAll(); };
  renderAll();

  const btn = document.getElementById('introDoneBtn');
  if (btn) {
    btn.onclick = () => {
      ctx.state.introDone = true;
      ctx.persist();
      track('intro_complete');
    };
  }
}
