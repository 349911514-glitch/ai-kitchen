import { UI, SAMPLES, ER, KM_SLOTS, GF_NOTES, BEFORE_AFTER } from '../data/days.js';
import { botSvg, dishSvg } from '../lib/bot.js';
import { esc, shuffle, toast, confettiBurst } from '../lib/ui.js';
import { track } from '../lib/analytics.js';

export function renderBeforeAfter(dayId) {
  const ba = BEFORE_AFTER[dayId];
  if (!ba) return '';
  return `<section class="m-panel p-5 space-y-3">
    <div class="flex items-center justify-between flex-wrap gap-2">
      <h2 class="text-base sm:text-lg font-black">⚖️ 真实对比：一句话差多远？</h2>
      <span class="text-xs m-muted font-semibold">Before vs After</span>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
      <div class="p-4 rounded-2xl space-y-2" style="background:#fef2f2;border:1.5px solid #fca5a5">
        <span class="stamp stamp-bad !text-[11px] !py-0 !px-1.5">含糊点单</span>
        <div class="text-sm font-bold">“${esc(ba.badPrompt)}”</div>
        <div class="text-xs m-muted leading-relaxed">结果：${esc(ba.badResult)}</div>
      </div>
      <div class="p-4 rounded-2xl space-y-2" style="background:#f0fdf4;border:1.5px solid #86efac">
        <span class="stamp stamp-good !text-[11px] !py-0 !px-1.5">精准点单</span>
        <div class="text-sm font-bold">“${esc(ba.goodPrompt)}”</div>
        <div class="text-xs m-muted leading-relaxed">结果：${esc(ba.goodResult)}</div>
      </div>
    </div>
  </section>`;
}

export function renderPlaque(el, d, ctx) {
  const key = 'chk' + d.id;
  const st = ctx.state.checks[key] || {};
  function draw() {
    const n = d.practice.items.filter((_, i) => st[i]).length;
    const moods = ['confused', 'happy', 'smug', 'proud'];
    const lines = ['等老板给我搭好灶台呀～', '有厨房啦，快建个英文文件夹！', '让我炒第一道午饭抽签小网页！', '耶！热腾腾首菜端出来啦！🎉'];
    el.innerHTML = `<div class="flex items-center justify-between flex-wrap gap-2">
      <h2 class="text-lg font-black">🪵 开业筹备木牌墙</h2>
      <span class="text-xs font-extrabold m-accent">已完成 ${n}/4</span>
    </div>
    <div class="m-soft p-3.5 flex items-center gap-3">
      <div class="w-14 h-14 shrink-0 bob">${botSvg(moods[Math.min(n, 3)])}</div>
      <div><div class="font-bold text-sm">${lines[Math.min(n, 3)]}</div><div class="text-xs m-muted mt-0.5">每完成一件真事，点一下木牌盖章</div></div>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${d.practice.items.map((it, i) => `<button data-p="${i}" class="plaque ${st[i] ? 'plaque-done' : ''} p-3.5 text-left cursor-pointer flex items-center gap-3" style="color:inherit">
      <span class="text-2xl">${it[0]}</span>
      <span class="flex-1"><span class="block font-black text-sm">${it[1]}</span><span class="block text-xs m-muted">${it[2]}</span></span>
      ${st[i] ? '<span class="stamp stamp-good text-xs">搞定</span>' : '<span class="text-xs font-bold m-muted">打卡</span>'}
    </button>`).join('')}</div>`;
    el.querySelectorAll('[data-p]').forEach((b) => {
      b.onclick = () => {
        const i = b.dataset.p;
        st[i] = !st[i];
        ctx.state.checks[key] = st;
        ctx.persist();
        draw();
        if (d.practice.items.every((_, k) => st[k])) {
          confettiBurst(18, ctx.state.reduceMotion);
          toast('🎉 开店筹备全搞定！');
        }
      };
    });
  }
  draw();
}

export function renderGoldfish(el, d, ctx) {
  let desk = [GF_NOTES[0], GF_NOTES[1]];
  let dropped = [];
  let idx = 2;
  const key = 'chk' + d.id;
  const st = ctx.state.checks[key] || {};
  function draw() {
    const forgot = dropped.length > 0;
    el.innerHTML = `<div class="flex items-center justify-between flex-wrap gap-2">
      <h2 class="text-lg font-black">🐟 金鱼备料台模拟器</h2>
      <span class="text-xs m-muted font-semibold">容量上限：4 张纸条</span>
    </div>
    <p class="text-sm m-muted">往台面上连扔需求，亲眼看看“聊太久忘事”是怎么发生的。</p>
    <div class="grid md:grid-cols-[1fr_210px] gap-4 items-start">
      <div class="space-y-3">
        <div class="p-4 rounded-2xl" style="background:#b7834e;border:2px solid var(--ink)">
          <div class="text-xs font-extrabold mb-2" style="color:#fff8ec">小备料台（上下文窗口：${desk.length}/4）</div>
          <div class="grid grid-cols-2 gap-2.5 min-h-[104px]">
            ${desk.map((t, i) => `<div class="p-2.5 rounded-lg text-sm font-bold pop" style="background:${['#fef08a', '#bbf7d0', '#bfdbfe', '#fed7aa'][i % 4]};color:var(--ink)">${t}</div>`).join('')}
          </div>
        </div>
        <div class="flex gap-2 flex-wrap">
          <button class="m-btn !py-2 !text-sm" id="gfAdd">➕ 再扔一条需求</button>
          <button class="m-btn2 !py-2 !text-sm" id="gfReset">🔄 换张干净新台面</button>
        </div>
      </div>
      <div class="m-soft p-3.5 text-center space-y-2">
        <div class="w-16 h-16 mx-auto ${forgot ? 'shake' : 'bob'}">${botSvg(forgot ? 'goldfish' : 'happy')}</div>
        <div class="text-xs font-extrabold ${forgot ? 'm-red' : 'm-green'}">${forgot ? '咦？咱刚才说啥来着？' : '全记在台面上呢！'}</div>
        ${dropped.length ? `<div class="p-2 rounded-xl text-xs" style="background:#fee2e2"><div class="font-bold m-red mb-0.5">🗑️ 掉进遗忘桶：</div>${dropped.slice(-2).map((x) => `<div class="line-through opacity-80">${x}</div>`).join('')}</div>` : ''}
      </div>
    </div>
    <div class="pt-3 m-divider space-y-2">
      <div class="text-xs font-bold m-muted">今日 3 件真事顺手打卡：</div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">${d.practice.items.map((it, i) => `<button data-gf="${i}" class="plaque ${st[i] ? 'plaque-done' : ''} p-2.5 text-left text-xs font-bold cursor-pointer flex items-center justify-between gap-2" style="color:inherit"><span>${it}</span>${st[i] ? '<span>✅</span>' : '<span>○</span>'}</button>`).join('')}</div>
    </div>`;
    el.querySelector('#gfAdd').onclick = () => {
      const next = GF_NOTES[idx % GF_NOTES.length];
      idx++;
      desk.push(next);
      if (desk.length > 4) {
        const bye = desk.shift();
        dropped.push(bye);
        toast('💦 台面满了！' + bye + ' 被挤掉啦');
      }
      draw();
    };
    el.querySelector('#gfReset').onclick = () => {
      desk = [GF_NOTES[0]];
      dropped = [];
      idx = 1;
      toast('✨ 已换新台面');
      draw();
    };
    el.querySelectorAll('[data-gf]').forEach((b) => {
      b.onclick = () => {
        const i = b.dataset.gf;
        st[i] = !st[i];
        ctx.state.checks[key] = st;
        ctx.persist();
        draw();
      };
    });
  }
  draw();
}

export function renderKitchenMap(el, ctx) {
  const pool = shuffle(KM_SLOTS.map((s) => s.ans));
  let pick = null;
  const placed = {};
  function draw() {
    const okCount = KM_SLOTS.filter((s) => placed[s.id] === s.ans).length;
    el.innerHTML = `<div class="flex items-center justify-between flex-wrap gap-2">
      <h2 class="text-lg font-black">⚡ 后厨工位通电拼图</h2>
      <span class="text-xs font-extrabold ${okCount === 5 ? 'm-green' : 'm-accent'}">亮灯 ${okCount}/5</span>
    </div>
    <p class="text-sm m-muted">先点一个牌子，再点对应厨房工位贴上去。不用死记英文，想想平时点外卖时谁干啥活就行～</p>
    <div class="flex flex-wrap gap-2">${pool.map((tok) => {
      const used = Object.values(placed).includes(tok);
      return `<button data-tok="${tok}" class="m-btn2 !py-1.5 !px-3.5 text-sm ${pick === tok ? 'nav-on' : ''} ${used ? 'opacity-40' : ''}">${tok}</button>`;
    }).join('')}</div>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">${KM_SLOTS.map((s) => {
      const v = placed[s.id];
      const right = v === s.ans;
      return `<button data-slot="${s.id}" class="p-3.5 rounded-2xl text-left cursor-pointer transition" style="background:${right ? '#f0fdf4' : v ? '#fef2f2' : 'var(--soft)'};border:1.5px ${right ? 'solid #15803d' : v ? 'solid #dc2626' : 'dashed #cbb597'};color:inherit">
        <div class="font-black text-sm">${right ? '💡 ' : '🔌 '}${s.zone}</div>
        <div class="text-xs m-muted mt-0.5">${s.hint}</div>
        <div class="mt-2 text-xs font-bold px-2 py-0.5 rounded-md inline-block" style="background:${right ? '#bbf7d0' : v ? '#fecaca' : '#fff'}">${v || '贴这里'}</div>
      </button>`;
    }).join('')}</div>
    ${okCount === 5 ? '<div class="m-soft p-3 text-center text-sm font-black m-green pop" style="background:#dcfce7">⚡ 咔哒！整家餐厅全线通电！</div>' : ''}`;
    el.querySelectorAll('[data-tok]').forEach((b) => { b.onclick = () => { pick = b.dataset.tok; draw(); }; });
    el.querySelectorAll('[data-slot]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.slot;
        if (!pick) { toast('先选一个技术牌子～'); return; }
        const slot = KM_SLOTS.find((s) => s.id === id);
        if (pick === slot.ans) {
          placed[id] = pick;
          pick = null;
          toast('💡 通电！' + slot.zone + ' = ' + slot.ans);
          if (KM_SLOTS.every((s) => placed[s.id] === s.ans)) confettiBurst(18, ctx.state.reduceMotion);
        } else {
          placed[id] = pick;
          toast('接错线啦，再想想 ' + slot.zone + ' 是干嘛的？');
        }
        draw();
      };
    });
  }
  draw();
}

export function analyzePrompt(t) {
  const loc = /(页面|首页|文件|模块|按钮|导航|区域|组件|弹窗|卡片|标题|顶部|底部|左侧|右侧|表格|输入框|表单|列表|红框|红圈|截图|页脚|Excel|\.(js|ts|tsx|jsx|html|css|py|vue|xlsx))/i.test(t);
  const vague = t.match(/(好看|美观|高级|大气|优化一下|弄好|弄一下|搞一下|完善一下|舒服|有感觉|随便|看着办|好用点|漂亮|精致)/g) || [];
  const concrete = /(\d+\s*(px|%|秒|号|个|张|行|MB|色|倍)|#[0-9a-f]{3,6}|改为|改成|换成|增加|新增|添加|删除|移除|显示|隐藏|对齐|居中|加粗|当.{1,30}时|点击后|点击|跳转|弹出|提示|筛选|输入|随机|预期|实际|报错)/i.test(t);
  const guard = /(不要|别|不能|禁止|保持|不改|不动|只改|仅|除了|其余|其他.*不变)/.test(t);
  const verify = /(验证|测试|自测|跑一下|运行|确认|检查|列出|告诉我|改了哪些|方案|先不要写代码|别急着写代码|完成后|改完)/.test(t);
  const goal = concrete && !vague.length ? 'g' : concrete ? 'y' : 'r';
  return [
    { k: '① 哪张桌（在哪改）', s: loc ? 'g' : 'r', tip: loc ? '位置说清楚了。' : '没说在哪改。加上页面、区域名或“见截图红框”。' },
    { k: '② 什么菜（要什么）', s: goal, tip: goal === 'g' ? '结果具体、可执行。' : goal === 'y' ? '有动作但夹着模糊词：' + [...new Set(vague)].join('、') + '。换成数字或行为。' : '太模糊啦' + (vague.length ? '（' + [...new Set(vague)].join('、') + '）' : '') + '，阿 Gent 只能靠蒙。' },
    { k: '③ 忌口（别动啥）', s: guard ? 'g' : 'y', tip: guard ? '拉好红线，不会乱发挥。' : '没写红线。补一句“其余保持不变”。' },
    { k: '④ 怎么算上齐（怎么验）', s: verify ? 'g' : 'r', tip: verify ? '有验收要求。' : '补一句“改完自测并告诉我改了哪些文件”或“先给方案”。' }
  ];
}

export function renderTranslator(el, ctx) {
  el.innerHTML = `<h2 class="text-lg font-black">🔬 点菜单 X 光安检 + 实时出菜机</h2>
  <p class="text-sm m-muted">输入一句打工人真实需求，看阿 Gent 掀盖给你端出真·榴莲火锅还是清蒸鱼。</p>
  <div class="flex flex-wrap gap-1.5 text-xs items-center"><span class="font-bold m-accent mr-1">翻车样板：</span>${SAMPLES.map((s, i) => `<button class="m-btn2 !py-1 !px-2.5 !text-xs" data-s="${i}">${esc(s.bad)}</button>`).join('')}</div>
  <div class="grid lg:grid-cols-[1fr_290px] gap-5 items-start">
    <div class="space-y-3">
      <textarea id="tin" rows="4" class="m-input" placeholder="例如：把 Excel 报价表弄好用点" aria-label="输入你的需求"></textarea>
      <div class="flex gap-2 flex-wrap">
        <button class="m-btn" id="tgo">🔍 过 X 光并掀盖上菜</button>
        <button class="m-btn2" id="tex" style="display:none">👀 看满分改写</button>
      </div>
      <div id="tout" class="space-y-2.5"></div>
    </div>
    <div id="dish" class="m-focus p-4 text-center space-y-2" style="background:#fffdf8">
      <div class="text-xs font-bold m-muted">餐盖里藏着…</div>
      <div class="text-6xl py-4">🛎️</div>
      <div class="text-xs m-muted">写一句需求，揭盖见分晓！</div>
    </div>
  </div>`;
  let cur = -1;
  el.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { cur = +b.dataset.s; el.querySelector('#tin').value = SAMPLES[cur].bad; run(); }; });
  el.querySelector('#tin').oninput = () => { cur = -1; };
  el.querySelector('#tgo').onclick = run;
  el.querySelector('#tex').onclick = () => {
    const isS = cur >= 0;
    const s = SAMPLES[isS ? cur : 0];
    const label = isS ? `✅ 改写示范（原句：“${s.bad}”）` : `✅ 参考满分示例（如：“${s.bad}”）`;
    const old = el.querySelector('#texBox');
    if (old) old.remove();
    el.querySelector('#tout').insertAdjacentHTML('beforeend', `<div id="texBox" class="m-ticket p-4 space-y-2 fade"><div class="text-xs font-black m-green">${label}</div><div class="text-sm">${esc(s.good)}</div><div class="flex gap-2 flex-wrap"><button class="m-btn2 !py-1 !px-2.5 !text-xs" data-copy="${esc(s.good)}">📋 复制</button><button class="m-btn2 !py-1 !px-2.5 !text-xs" id="tryGood">🚀 拿去掀盖试试</button></div></div>`);
    el.querySelector('#tryGood').onclick = () => { el.querySelector('#tin').value = s.good; run(); };
  };
  function run() {
    const t = el.querySelector('#tin').value.trim();
    const out = el.querySelector('#tout');
    const dish = el.querySelector('#dish');
    if (!t) { out.innerHTML = '<div class="text-sm font-bold m-yellow">先写一句需求吧～</div>'; return; }
    const r = analyzePrompt(t);
    const g = r.filter((x) => x.s === 'g').length;
    track('translator_run', { greens: g });
    const col = { g: '#15803d', y: '#ca8a04', r: '#dc2626' };
    const served = g === 4
      ? { kind: 'fish', title: '米其林清蒸鱼！', mood: 'proud', bg: '#f0fdf4', st: 'stamp-good', stamp: '五星上菜', desc: '四要素齐全！一次到位，没放一滴辣！' }
      : g >= 2
        ? { kind: 'fried', title: '咸淡靠缘分蛋炒饭', mood: 'confused', bg: '#fffbeb', st: 'stamp-meh', stamp: '凑合能吃', desc: '缺的灯会让阿 Gent 自己猜一半。补齐更稳！' }
        : { kind: 'hotpot', title: '火山变态辣榴莲锅', mood: 'smug', bg: '#fef2f2', st: 'stamp-bad', stamp: '当场翻车', desc: '需求太模糊，阿 Gent 激情放飞端出黑暗料理！' };
    if (g === 4) confettiBurst(20, ctx.state.reduceMotion);
    dish.style.background = served.bg;
    dish.className = 'm-focus p-4 text-center space-y-2 ' + (g < 2 ? 'shake' : 'pop');
    dish.innerHTML = `<div class="flex justify-center"><span class="stamp ${served.st} text-xs">${served.stamp}</span></div>
      ${dishSvg(served.kind)}
      <div class="font-black text-base">${served.title}</div>
      <div class="w-11 h-11 mx-auto">${botSvg(served.mood)}</div>
      <div class="text-xs m-muted">${served.desc}</div>`;
    out.innerHTML = `<div class="m-soft p-4 space-y-2 fade">
      <div class="font-black text-sm">体检结果：${g}/4 盏绿灯</div>
      ${r.map((x) => `<div class="flex gap-2 items-start text-sm"><span class="light-dot mt-1.5" style="background:${col[x.s]}"></span><div><b>${x.k}</b><div class="m-muted text-xs">${x.tip}</div></div></div>`).join('')}
      <div class="text-xs m-muted pt-1">提示：本地规则检查只看“有没有写”，不能替代语义理解。</div>
    </div>`;
    el.querySelector('#tex').style.display = '';
  }
}

export function renderUI(el) {
  el.innerHTML = `<div class="flex items-center justify-between flex-wrap gap-2">
    <h2 class="text-lg font-black">⭕ 红圈涂鸦摆盘图鉴</h2>
    <span class="text-xs font-bold m-red">点任意元素画红圈</span>
  </div>
  <div class="grid lg:grid-cols-[1fr_300px] gap-4 items-start">
    <div id="mock" class="m-focus relative" style="background:#fffdf9;color:#2b2118">
      <div class="ui-hit flex items-center justify-between px-4 py-3 border-b border-[#f0e6d8]" data-ui="navbar">
        <div class="ui-hit font-black" data-ui="logo">🍜 阿 Gent 小馆</div>
        <div class="flex gap-3 text-sm font-bold"><span class="ui-hit" data-ui="navlink" style="color:#ea580c">首页</span><span class="ui-hit" data-ui="navlink">菜单</span><span class="ui-hit hidden sm:inline" data-ui="navlink">关于</span></div>
      </div>
      <div class="px-5 pt-5 pb-4 space-y-2">
        <div class="ui-hit text-2xl font-black" data-ui="h1">今天想吃点什么？</div>
        <div class="ui-hit text-sm m-muted" data-ui="body">AI 厨师现做，10 分钟出餐，翻车不要钱。</div>
        <div class="flex gap-2 pt-2 flex-wrap">
          <span class="ui-hit text-sm font-extrabold px-4 py-2 rounded-xl" style="background:#f97316;color:#fff" data-ui="primary">立即点餐</span>
          <span class="ui-hit text-sm font-bold px-4 py-2 rounded-xl" style="border:1.5px solid #f97316;color:#ea580c" data-ui="secondary">看看菜单</span>
        </div>
        <div class="ui-hit mt-3 text-sm px-3 py-2 rounded-xl border border-[#e5d2b5] text-[#9b846b] bg-white" data-ui="input">🔍 搜索菜品</div>
      </div>
      <div class="ui-hit grid grid-cols-2 gap-3 px-5 pb-5 pt-1" data-ui="gap">
        ${[['🍲', '番茄牛腩', '38'], ['🍤', '椒盐虾', '52']].map((c) => `<div class="ui-hit rounded-xl border border-[#eadfce] overflow-hidden bg-white" data-ui="card">
          <div class="ui-hit text-4xl text-center py-4 relative" style="background:#fff3e6" data-ui="image">${c[0]}<span class="ui-hit absolute top-2 right-2 text-xs font-bold px-2 py-0.5 rounded-full" style="background:#f97316;color:#fff" data-ui="tag">招牌</span></div>
          <div class="p-2.5 flex items-center justify-between"><div><div class="text-sm font-bold">${c[1]}</div><div class="ui-hit text-sm font-black" style="color:#ea580c" data-ui="price">¥${c[2]}</div></div><span class="ui-hit text-lg" data-ui="icon">♡</span></div>
        </div>`).join('')}
      </div>
      <div class="ui-hit text-center text-xs py-3" style="background:#f6efe4;color:#7a6a58" data-ui="footer">© 阿 Gent 小馆 · 营业时间 10:00–22:00</div>
      <div id="mockModal" class="hidden absolute inset-0 items-center justify-center" style="background:rgba(0,0,0,.4)">
        <div class="ui-hit rounded-2xl p-5 w-64 space-y-3 bg-white border-2 border-[#2e1f15]" data-ui="modal"><div class="font-black">确认下单？</div><div class="text-sm m-muted">番茄牛腩 × 1，共 ¥38</div><div class="flex gap-2 justify-end text-sm"><span class="px-3 py-1.5 rounded-lg border border-[#eadfce] cursor-pointer font-bold" id="mmClose">取消</span><span class="px-3 py-1.5 rounded-lg cursor-pointer font-bold" style="background:#f97316;color:#fff" id="mmOk">确认</span></div></div>
      </div>
      <div id="mockToast" class="hidden absolute left-1/2 bottom-12 -translate-x-1/2 text-sm px-4 py-2 rounded-xl font-bold" style="background:#2b2118;color:#fff">✓ 已下单！</div>
    </div>
    <div class="space-y-3">
      <div class="flex gap-2"><button class="m-btn2 !text-sm flex-1" id="demoModal">演示弹窗</button><button class="m-btn2 !text-sm flex-1" id="demoToast">演示轻提示</button></div>
      <div id="uiInfo" class="hidden lg:block m-soft p-4 text-sm m-muted">👈 点左边示范网页任意元素，看它叫什么、对 AI 怎么喊。</div>
      <div class="lg:hidden m-soft p-3 text-xs m-muted text-center">👆 点上方示范网页任意元素，底部弹出名称与 AI 喊法。</div>
    </div>
  </div>`;
  const mock = el.querySelector('#mock');
  const info = el.querySelector('#uiInfo');
  const mobSheet = document.getElementById('uiMobSheet');
  if (mobSheet) mobSheet.classList.add('hidden');
  function show(key) {
    const u = UI[key];
    const html = `<div class="space-y-2"><div class="flex items-center justify-between gap-2"><span class="text-base sm:text-lg font-black">${u.n} <span class="text-xs font-semibold m-muted">${u.en}</span></span><button type="button" class="lg:hidden m-btn2 !py-0.5 !px-2 !text-xs" data-ui-close aria-label="关闭说明">✕</button></div><div class="text-xs font-bold"><span class="m-accent">比喻：</span>${u.m}</div><div class="text-xs m-muted">${u.p}</div><div class="p-2.5 rounded-xl bg-white text-xs font-bold" style="border:1.5px solid #e5d6c1">“${esc(u.say)}”</div><button class="m-btn2 !py-1 !px-2.5 !text-xs" data-copy="${esc(u.say)}">📋 复制这句话</button></div>`;
    if (info) info.innerHTML = html;
    if (window.innerWidth < 1024 && mobSheet) {
      mobSheet.innerHTML = html;
      mobSheet.classList.remove('hidden');
      const clsBtn = mobSheet.querySelector('[data-ui-close]');
      if (clsBtn) clsBtn.onclick = () => mobSheet.classList.add('hidden');
    }
  }
  mock.addEventListener('click', (e) => {
    const h = e.target.closest('[data-ui]');
    if (!h) return;
    e.stopPropagation();
    mock.querySelectorAll('.ui-sel').forEach((x) => x.classList.remove('ui-sel'));
    h.classList.add('ui-sel');
    show(h.dataset.ui);
  });
  const mm = el.querySelector('#mockModal');
  el.querySelector('#demoModal').onclick = () => { mm.classList.remove('hidden'); mm.classList.add('flex'); show('modal'); };
  el.querySelector('#mmClose').onclick = (e) => { e.stopPropagation(); mm.classList.add('hidden'); mm.classList.remove('flex'); };
  el.querySelector('#mmOk').onclick = (e) => { e.stopPropagation(); mm.classList.add('hidden'); mm.classList.remove('flex'); flashToast(); };
  mm.addEventListener('click', (e) => { if (e.target === mm) { mm.classList.add('hidden'); mm.classList.remove('flex'); } });
  function flashToast() {
    const t = el.querySelector('#mockToast');
    t.classList.remove('hidden');
    show('toast');
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.add('hidden'), 2000);
  }
  el.querySelector('#demoToast').onclick = flashToast;
}

export function renderER(el, ctx) {
  let step = 0;
  function draw() {
    if (step >= ER.length) {
      confettiBurst(18, ctx.state.reduceMotion);
      el.innerHTML = `<h2 class="text-lg font-black">🚑 客诉急诊室</h2><div class="m-soft p-5 text-center space-y-2 pop" style="background:#f0fdf4"><div class="w-16 h-16 mx-auto">${botSvg('proud')}</div><div class="text-xl font-black m-green">满分出院！</div><div class="text-sm m-muted">先诊断后开刀 → 精准只改一处 → 修好就存档。</div><button class="m-btn2" id="erAgain">再演一次</button></div>`;
      el.querySelector('#erAgain').onclick = () => { step = 0; draw(); };
      return;
    }
    const s = ER[step];
    el.innerHTML = `<div class="flex items-center justify-between"><h2 class="text-lg font-black">🚑 客诉急诊室</h2><span class="text-xs font-extrabold m-red">第 ${step + 1}/${ER.length} 幕</span></div>
    <p class="text-xs m-muted">这里是实操演练；想做通关小测和收集「翻车彩蛋」，请看下一屏「🎭 情景小测」。</p>
    <div class="m-focus p-4 flex items-center gap-3 halftone-red">
      <div class="w-16 h-16 shrink-0" id="erBot">${botSvg(s.mood)}</div>
      <div class="bubble bubble-tail-l text-sm flex-1">${s.say}</div>
    </div>
    <div class="grid gap-2">${s.opts.map((o, i) => `<button class="act-card flex items-center gap-3" data-o="${i}"><span class="text-2xl shrink-0">${o.ico}</span><span class="text-sm font-bold">${esc(o.t)}</span></button>`).join('')}</div>
    <div id="erFb"></div>`;
    el.querySelectorAll('[data-o]').forEach((b) => {
      b.onclick = () => {
        const o = s.opts[+b.dataset.o];
        const fb = el.querySelector('#erFb');
        const eb = el.querySelector('#erBot');
        const map = { good: ['stamp-good', '✨ 稳住!', 'proud', '#f0fdf4'], meh: ['stamp-meh', '🤔 勉强及格', 'confused', '#fffbeb'], bad: ['stamp-bad', '💥 炸锅!', 'petrified', '#fef2f2'] };
        el.querySelectorAll('[data-o]').forEach((x) => { x.className = 'act-card flex items-center gap-3'; });
        b.classList.add(o.r === 'good' ? 'act-good' : o.r === 'meh' ? 'act-meh' : 'act-bad');
        eb.innerHTML = botSvg(map[o.r][2]);
        fb.innerHTML = `<div class="m-soft p-4 space-y-2 ${o.r === 'bad' ? 'shake' : 'pop'}" style="background:${map[o.r][3]}"><span class="stamp ${map[o.r][0]} text-xs">${map[o.r][1]}</span><div class="text-sm font-bold">${o.f}</div>${o.r === 'good' ? '<button class="m-btn !text-sm !py-1.5" id="erNext">下一幕 →</button>' : '<div class="text-xs m-muted">换一句台词救救厨房 👆</div>'}</div>`;
        const n = fb.querySelector('#erNext');
        if (n) n.onclick = () => { step++; draw(); };
      };
    });
  }
  draw();
}

export function renderVault(el, d, ctx) {
  let ver = 1;
  let locked = false;
  const key = 'chk' + d.id;
  const st = ctx.state.checks[key] || {};
  function draw() {
    const dish = ver === 1 ? { e: '🍜✨', t: 'v1 · 美味番茄面', c: '#f0fdf4' } : { e: '🍲💥', t: 'v2 · 改崩黑炭锅', c: '#fef2f2' };
    el.innerHTML = `<h2 class="text-lg font-black">🛡️ 时光存档机 & 防小浣熊保险柜</h2>
    <p class="text-xs m-muted">左边体验「改崩一键退回」，右边体验「把付费密钥锁进保险柜」（纯小工具一般用不到密钥，提前知道不吃亏）。</p>
    <div class="grid md:grid-cols-2 gap-4">
      <div class="m-focus p-4 space-y-3 text-center" style="background:${dish.c}">
        <div class="text-xs font-bold m-muted">💾 Git 菜谱时光机</div>
        <div class="text-5xl ${ver === 2 ? 'shake' : 'pop'}">${dish.e}</div>
        <div class="font-black text-sm">${dish.t}</div>
        <div class="flex gap-2 justify-center flex-wrap">
          <button class="m-btn2 !text-xs" id="vBreak" ${ver === 2 ? 'disabled' : ''}>🔥 自由发挥改崩它</button>
          <button class="m-btn !text-xs !py-1.5" id="vBack" ${ver === 1 ? 'disabled' : ''}>⏪ 一键读档回 v1</button>
        </div>
      </div>
      <div class="m-focus p-4 space-y-3 text-center" style="background:${locked ? '#eff6ff' : '#fef9c3'}">
        <div class="text-xs font-bold m-muted">🔐 .env 密钥保险柜</div>
        <div class="text-5xl">${locked ? '🔒🛡️' : '🔑🦝'}</div>
        <div class="font-bold text-sm">${locked ? '已锁进 .env，小浣熊哭着跑啦！' : '密钥裸奔中，窗外小浣熊两眼放光！'}</div>
        <button class="m-btn !text-xs !py-1.5" id="vLock">${locked ? '解锁再演示一次' : '🔐 锁进 .env 保险柜'}</button>
      </div>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">${d.practice.items.map((it, i) => `<button data-vl="${i}" class="plaque ${st[i] ? 'plaque-done' : ''} p-2.5 text-left text-xs font-bold cursor-pointer flex items-center justify-between gap-2" style="color:inherit"><span>${it}</span>${st[i] ? '<span>✅</span>' : '<span>○</span>'}</button>`).join('')}</div>`;
    el.querySelector('#vBreak').onclick = () => { ver = 2; toast('💥 改崩成黑炭锅了！'); draw(); };
    el.querySelector('#vBack').onclick = () => { ver = 1; confettiBurst(12, ctx.state.reduceMotion); toast('⏪ 嗖——回到美味 v1！'); draw(); };
    el.querySelector('#vLock').onclick = () => { locked = !locked; if (locked) toast('🔒 咔嚓落锁，小浣熊撤退！'); draw(); };
    el.querySelectorAll('[data-vl]').forEach((b) => { b.onclick = () => { const i = b.dataset.vl; st[i] = !st[i]; ctx.state.checks[key] = st; ctx.persist(); draw(); }; });
  }
  draw();
}

export function renderLaunch(el, ctx) {
  const checks = [
    ['📱', '手机看一眼', '375px 宽度没挤成一团'],
    ['🔘', '按钮全点遍', '每个入口都有响应'],
    ['🔒', '钥匙锁好了', '代码里没有 API Key'],
    ['💾', '存好最终档', '随时可回退']
  ];
  const key = 'launch';
  const st = ctx.state.checks[key] || {};
  let opened = false;
  function draw() {
    const ok = checks.filter((_, i) => st[i]).length;
    const ready = ok === 4;
    const r = ctx.rank();
    el.innerHTML = `<div class="flex items-center justify-between flex-wrap gap-2">
      <h2 class="text-lg font-black">🚨 开业总闸门控制台</h2>
      <span class="text-xs font-extrabold ${ready ? 'm-green' : 'm-accent'}">闸刀 ${ok}/4</span>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${checks.map((c, i) => `<button data-l="${i}" class="plaque ${st[i] ? 'plaque-done' : ''} p-3.5 text-left cursor-pointer flex items-center gap-3" style="color:inherit">
      <span class="text-2xl">${c[0]}</span>
      <span class="flex-1"><span class="block font-black text-sm">${c[1]}</span><span class="block text-xs m-muted">${c[2]}</span></span>
      <span class="text-xs font-bold ${st[i] ? 'm-green' : 'm-muted'}">${st[i] ? 'ON' : '待拉'}</span>
    </button>`).join('')}</div>
    <button class="m-btn w-full" id="cutRibbon" style="opacity:${ready ? 1 : 0.55}">${ready ? '✂️ 四灯全绿！剪彩开门营业！' : '先拉完上面 4 把安全闸刀 🔒'}</button>
    ${opened ? `<div class="m-focus p-5 text-center space-y-3 pop halftone" style="background:#fffdf8">
      <div class="text-xs font-black m-accent">★ AI 后厨开业认证小票 ★</div>
      <div class="text-2xl font-black">🎉 恭喜开张！</div>
      <div class="text-sm font-bold">${r.icon} ${r.name} · 通关 ${r.c}/8 · 主线 ${ctx.capCount()}/8 · 翻车彩蛋 ${ctx.failCount()}/16</div>
      <div class="flex gap-2 justify-center flex-wrap">
        <span class="stamp stamp-good text-xs">准予营业</span>
        <button class="m-btn !py-1.5 !text-sm" id="dlLaunchPoster">🖼️ 下载开业小票 PNG</button>
      </div>
    </div>` : ''}`;
    el.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { const i = b.dataset.l; st[i] = !st[i]; ctx.state.checks[key] = st; ctx.persist(); draw(); }; });
    el.querySelector('#cutRibbon').onclick = () => {
      if (!ready) { toast('还有安全闸刀没拉起呢'); return; }
      opened = true;
      confettiBurst(34, ctx.state.reduceMotion);
      track('launch_cut_ribbon');
      toast('🎊 剪彩成功，AI 小馆正式营业！');
      draw();
    };
    const dl = el.querySelector('#dlLaunchPoster');
    if (dl) dl.onclick = () => ctx.downloadLaunchPoster();
  }
  draw();
}
