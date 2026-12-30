import { SITE } from '../config/site.js';
import { CAPSTONE } from '../data/capstone.js';
import { RESCUE } from '../data/rescue.js';
import { GLOSS } from '../data/glossary.js';
import { BUILD } from '../data/builder.js';
import { FAIL_DEX } from '../data/days.js';
import { botSvg } from '../lib/bot.js';
import { esc, copyText, toast } from '../lib/ui.js';
import { track, summarizeEvents } from '../lib/analytics.js';
import { exportCode, importCode } from '../lib/storage.js';
import { exportFailPoster } from '../lib/poster.js';
import { annotateJargon } from '../lib/jargon.js';
import { renderLunchDemoHtml, initLunchDemo } from './lunchDemo.js';

/* ========== 引流推荐卡片（无真实网址时自动隐藏按钮，不露出占位开发文案） ========== */
export function renderLeadBanner() {
  if (!SITE.leadHook?.enabled) return '';
  const l = SITE.leadHook;
  const linkedProducts = l.products.filter((p) => p.url);
  if (!l.ctaUrl && !linkedProducts.length) {
    return `<section class="m-panel p-5 sm:p-6 flex items-center justify-between gap-4 flex-wrap" style="background:linear-gradient(135deg,#fffaf0,#ffedd5)">
      <div class="space-y-1 flex-1 min-w-[220px]">
        <span class="nar-cap">${esc(l.badge)}</span>
        <h2 class="text-lg font-black">${esc(l.title)}</h2>
        <p class="text-sm m-muted">${esc(l.desc)}</p>
      </div>
      <div class="flex gap-2 flex-wrap">
        <a href="#/capstone" class="m-btn !py-2 !text-sm">🚀 去做午餐抽签器</a>
        <a href="#/rescue" class="m-btn2 !py-2 !text-sm">🚑 报错急诊室</a>
      </div>
    </section>`;
  }
  return `<section class="lead-card p-5 sm:p-6 space-y-4">
    <div class="flex items-start justify-between gap-4 flex-wrap">
      <div class="space-y-1.5 flex-1 min-w-[220px]">
        <span class="nar-cap">${esc(l.badge)}</span>
        <h2 class="text-lg sm:text-xl font-black">${esc(l.title)}</h2>
        <p class="text-sm m-muted">${esc(l.desc)}</p>
      </div>
      ${l.ctaUrl ? `<a href="${esc(l.ctaUrl)}" target="_blank" rel="noopener" class="m-btn !py-2 !text-sm shrink-0">${esc(l.ctaLabel)}</a>` : ''}
    </div>
    ${linkedProducts.length ? `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      ${linkedProducts.map((p) => `<a href="${esc(p.url)}" target="_blank" rel="noopener" class="m-panel hover-lift p-3.5 flex items-center gap-3 no-underline" style="color:inherit">
        <span class="text-2xl shrink-0">${p.icon}</span>
        <span class="min-w-0"><span class="block font-black text-sm">${esc(p.name)}</span><span class="block text-xs m-muted truncate">${esc(p.desc)}</span></span>
      </a>`).join('')}
    </div>` : ''}
  </section>`;
}

/* ========== 主线实战页（贯穿 Day 0–7：部门午餐抽签器） ========== */
export function capstoneView(ctx) {
  const doneN = CAPSTONE.steps.filter((s) => ctx.state.capstone[s.day]).length;
  const pct = Math.round((doneN / CAPSTONE.steps.length) * 100);
  return `<div class="space-y-6">
    <section class="m-focus p-5 sm:p-6 flex items-center gap-4 flex-wrap halftone">
      <div class="w-16 h-16 shrink-0 bob">${botSvg(doneN === 8 ? 'proud' : 'happy')}</div>
      <div class="flex-1 min-w-[200px] space-y-1.5">
        <span class="nar-cap">🚀 贯穿 8 话的完整实战</span>
        <h1 class="text-2xl font-black">${esc(CAPSTONE.title)}</h1>
        <p class="text-sm m-muted">${esc(CAPSTONE.subtitle)}（项目文件夹：<code>${CAPSTONE.projectFolder}</code>）</p>
        <div class="flex items-center gap-2 pt-1">
          <div class="h-2.5 flex-1 rounded-full overflow-hidden" style="background:#efe0c4"><div class="h-full transition-all" style="width:${pct}%;background:var(--orange)"></div></div>
          <span class="text-xs font-extrabold whitespace-nowrap">${doneN}/${CAPSTONE.steps.length}</span>
        </div>
      </div>
    </section>

    ${renderLunchDemoHtml('capLunchDemo')}

    <div class="space-y-3.5">
      ${CAPSTONE.steps.map((s) => {
        const ok = !!ctx.state.capstone[s.day];
        return `<article class="m-panel p-4 sm:p-5 space-y-3" style="background:${ok ? '#f0fdf4' : 'var(--paper)'};border-color:${ok ? '#86efac' : 'var(--line)'}">
          <div class="flex items-start justify-between gap-2 flex-wrap">
            <div class="space-y-0.5">
              <div class="text-xs font-bold m-accent">第 ${s.day} 话配套实战 · <a href="#/day/${s.day}" class="underline">去看这一话漫画</a></div>
              <h2 class="text-base sm:text-lg font-black">${ok ? '✅ ' : ''}${esc(s.title)}</h2>
              <div class="text-xs m-muted">${annotateJargon(esc(s.goal))}</div>
            </div>
            <button class="${ok ? 'plaque plaque-done' : 'm-btn2'} !py-1.5 !px-3 !text-xs font-bold cursor-pointer" data-cap="${s.day}">${ok ? '已完成 ✓' : '标记完成'}</button>
          </div>
          ${s.promptNote ? `<div class="text-xs font-semibold px-3 py-2 rounded-xl" style="background:#fef9c3;color:#713f12">💡 ${annotateJargon(esc(s.promptNote))}</div>` : ''}
          <div class="m-ticket p-3.5 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-black">${s.followUpPrompt ? '②-A 先发这段看方案' : '复制下面这段发给阿 Gent'}</span>
              <button class="m-btn2 !py-1 !px-2.5 !text-xs" data-copy="${esc(s.prompt)}">📋 复制指令</button>
            </div>
            <pre class="m-soft p-3 text-xs sm:text-sm whitespace-pre-wrap m-0" style="font-family:inherit">${esc(s.prompt)}</pre>
          </div>
          ${s.followUpPrompt ? `<div class="m-ticket p-3.5 space-y-2" style="border-left-color:#15803d">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-black m-green">${esc(s.followUpLabel)}</span>
              <button class="m-btn2 !py-1 !px-2.5 !text-xs" data-copy="${esc(s.followUpPrompt)}">📋 复制②-B</button>
            </div>
            <pre class="m-soft p-3 text-xs sm:text-sm whitespace-pre-wrap m-0" style="font-family:inherit">${esc(s.followUpPrompt)}</pre>
          </div>` : ''}
          <div class="text-xs font-semibold m-green">验收标准：${annotateJargon(esc(s.check))}</div>
          <p class="sm:hidden text-[11px] m-muted m-0">📱 手机浏览？点复制发到「微信文件传输助手」，回家坐电脑前贴给 AI。</p>
        </article>`;
      }).join('')}
    </div>
  </div>`;
}

export function initCapstone(ctx, rerender) {
  initLunchDemo('capLunchDemo');
  document.querySelectorAll('[data-cap]').forEach((b) => {
    b.onclick = () => {
      const day = b.dataset.cap;
      ctx.state.capstone[day] = !ctx.state.capstone[day];
      ctx.persist();
      track('capstone_toggle', { day, done: !!ctx.state.capstone[day] });
      rerender();
    };
  });
}

/* ========== 报错急诊速查表 + 傻瓜报错粘贴框 ========== */
export function rescueView() {
  const tags = ['全部', ...new Set(RESCUE.map((r) => r.tag))];
  return `<div class="space-y-5">
    <section class="m-focus p-5 sm:p-6 space-y-3 halftone">
      <div class="flex items-center justify-between flex-wrap gap-2">
        <span class="nar-cap">🚑 看不懂报错？直接贴进来</span>
        <span class="text-xs m-muted font-semibold">不会看红字也没关系</span>
      </div>
      <textarea id="rawErr" rows="3" class="m-input" placeholder="把红字报错或你的症状整段复制粘贴到这里（比如：页面一片空白 / Error 401...）" aria-label="粘贴报错原文"></textarea>
      <div class="flex gap-2 flex-wrap">
        <button type="button" class="m-btn !py-2 !text-sm" id="genRescueBtn">🪄 一键生成救命口令</button>
        <span class="text-xs m-muted self-center">自动帮你加上“先诊断原因、别乱改代码”保险杠</span>
      </div>
      <div id="rawErrOut" class="hidden space-y-2"></div>
    </section>

    <section class="chalk p-5 sm:p-6 space-y-3">
      <div class="flex items-center justify-between flex-wrap gap-2">
        <h1 class="text-2xl font-black" style="color:#fde047">常见 12 种报错速查</h1>
        <span class="text-xs px-2.5 py-0.5 rounded-full" style="background:rgba(255,255,255,.12)">更新于 ${SITE.toolTipsUpdatedAt}</span>
      </div>
      <p class="text-sm opacity-85">遇到白屏、红字报错、端口占用？搜关键词直接抄救命口令。点带 <span class="jg-q">?</span> 的词可原地看人话解释。</p>
      <input id="rq" class="m-input" placeholder="搜报错或症状，例如：白屏、401、CORS、端口、手机、git" aria-label="搜索报错" />
      <div class="flex gap-1.5 flex-wrap" id="rTags">${tags.map((t, i) => `<button data-rtag="${t}" class="px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer border-0" style="background:${i === 0 ? '#fde047' : 'rgba(255,255,255,.12)'};color:${i === 0 ? '#2e1f15' : '#fff'}">${t}</button>`).join('')}</div>
    </section>
    <div id="rl" class="grid grid-cols-1 md:grid-cols-2 gap-3.5"></div>
  </div>`;
}

export function initRescue() {
  let tag = '全部';
  const box = document.getElementById('rl');
  const rawErr = document.getElementById('rawErr');
  const rawOut = document.getElementById('rawErrOut');

  document.getElementById('genRescueBtn').onclick = () => {
    const txt = rawErr.value.trim();
    if (!txt) { toast('先贴一段报错或一句话描述症状吧'); return; }
    const prompt = `我遇到一个问题/报错，但我看不太懂：\n\n「${txt}」\n\n请你这样做：\n1. 先不要改代码，用大白话告诉我这是什么意思、最可能的原因是什么；\n2. 给我最稳妥的修复方案（如果涉及到删除文件或付费操作先问我）；\n3. 确认后再动手修，修完教我怎么测试有没有好。`;
    rawOut.classList.remove('hidden');
    rawOut.innerHTML = `<div class="m-ticket p-3.5 space-y-2 fade">
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-black m-green">✅ 生成好了！直接复制发给 AI：</span>
        <button type="button" class="m-btn2 !py-1 !px-2.5 !text-xs" data-copy="${esc(prompt)}">📋 复制这段</button>
      </div>
      <pre class="m-soft p-3 text-xs whitespace-pre-wrap m-0" style="font-family:inherit">${esc(prompt)}</pre>
    </div>`;
    // 顺便在下方搜索框自动联动最贴合的关键词
    const lower = txt.toLowerCase();
    let bestKw = '';
    for (const r of RESCUE) {
      for (const kw of r.keywords.split(/\s+/)) {
        const k = kw.toLowerCase();
        if (k.length >= 2 && lower.includes(k) && k.length > bestKw.length) bestKw = k;
      }
    }
    if (bestKw) {
      document.getElementById('rq').value = bestKw;
      draw(bestKw);
    }
    track('rescue_generate');
  };

  function draw(q = '') {
    const k = q.toLowerCase();
    const list = RESCUE.filter((r) => (tag === '全部' || r.tag === tag) && (!k || (r.symptom + r.keywords + r.cause + r.tag).toLowerCase().includes(k)));
    box.innerHTML = list.length ? list.map((r) => `<article class="m-ticket p-4 space-y-2.5 flex flex-col">
      <div class="flex items-start justify-between gap-2">
        <h2 class="font-black text-sm sm:text-base">${annotateJargon(esc(r.symptom))}</h2>
        <span class="text-xs font-bold px-2 py-0.5 rounded-full shrink-0" style="background:#fee2e2;color:#b91c1c">${esc(r.tag)}</span>
      </div>
      <div class="text-xs m-muted"><b>常见原因：</b>${annotateJargon(esc(r.cause))}</div>
      <div class="m-soft p-3 text-xs sm:text-sm mt-auto">“${esc(r.prompt)}”</div>
      <div><button class="m-btn2 !py-1 !px-3 !text-xs" data-copy="${esc(r.prompt)}">📋 复制救命口令</button></div>
    </article>`).join('') : '<div class="m-muted text-sm font-bold col-span-full">没搜到。直接把报错贴到最上面的「傻瓜粘贴框」生成口令就行！</div>';
  }
  document.getElementById('rq').oninput = (e) => draw(e.target.value.trim());
  document.querySelectorAll('[data-rtag]').forEach((b) => {
    b.onclick = () => {
      tag = b.dataset.rtag;
      document.querySelectorAll('[data-rtag]').forEach((x) => {
        const on = x.dataset.rtag === tag;
        x.style.background = on ? '#fde047' : 'rgba(255,255,255,.12)';
        x.style.color = on ? '#2e1f15' : '#fff';
      });
      draw(document.getElementById('rq').value.trim());
    };
  });
  draw('');
}

/* ========== 翻车图鉴 + PNG 下载海报 ========== */
export function failsView(ctx) {
  const fc = ctx.failCount();
  return `<div class="space-y-6">
    <section class="m-focus p-5 sm:p-6 flex items-center gap-4 flex-wrap halftone">
      <div class="w-16 h-16 shrink-0">${botSvg(fc === FAIL_DEX.length ? 'proud' : 'petrified')}</div>
      <div class="flex-1 min-w-[200px] space-y-1">
        <span class="nar-cap">💥 翻车彩蛋收集墙</span>
        <h1 class="text-2xl font-black">翻车彩蛋 · 已解锁 ${fc}/${FAIL_DEX.length}</h1>
        <p class="text-sm m-muted">每话精选 2 张离谱彩蛋卡（共 ${FAIL_DEX.length} 张）。点未解锁的「？」卡会直达那一幕；已解锁卡片可<b>一键生成 PNG 分享图</b>！</p>
      </div>
    </section>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      ${FAIL_DEX.map((f) => {
        const on = !!ctx.state.fails[f.id];
        return on
          ? `<div class="m-panel p-4 space-y-2.5 flex flex-col" style="background:#fef2f2;border-color:#fca5a5">
              <div class="flex items-center justify-between text-xs"><span class="font-bold m-red">第 ${f.day} 话 · 幕 ${f.act + 1}</span><span class="stamp stamp-bad !text-[11px] !py-0 !px-1.5">已收录</span></div>
              <div class="w-16 h-16 mx-auto">${botSvg(f.mood || 'petrified')}</div>
              <div class="font-black text-sm text-center">${esc(f.title)}</div>
              <div class="text-xs m-muted leading-snug">${esc(f.out)}</div>
              <div class="mt-auto pt-2 m-divider space-y-2">
                <div class="text-xs font-semibold m-green">💡 ${esc(f.tip)}</div>
                <button class="m-btn2 w-full !py-1 !text-xs" data-fail-poster="${f.id}">🖼️ 下载收藏卡 PNG</button>
              </div>
            </div>`
          : `<a href="#/day/${f.day}?act=${f.act}" class="m-panel halftone-dark p-4 space-y-2 text-center cursor-pointer flex flex-col items-center justify-center min-h-[218px] opacity-85 hover:opacity-100 transition no-underline" style="color:var(--ink)">
              <div class="w-12 h-12 rounded-full flex items-center justify-center text-2xl" style="background:#cbd5e1">?</div>
              <div class="font-black text-xs">未解锁 · 第 ${f.day} 话 · 第 ${f.act + 1} 幕</div>
              <div class="text-xs m-muted px-1">线索：${esc(f.hint)}</div>
              <span class="text-[11px] font-bold m-accent mt-1">直达这一幕作死 →</span>
            </a>`;
      }).join('')}
    </div>
  </div>`;
}

export function initFails() {
  document.querySelectorAll('[data-fail-poster]').forEach((b) => {
    b.onclick = async () => {
      const f = FAIL_DEX.find((x) => x.id === b.dataset.failPoster);
      if (!f) return;
      b.disabled = true;
      await exportFailPoster(f);
      track('poster_fail_download', { fid: f.id });
      toast('🖼️ 收藏卡 PNG 已开始下载！');
      b.disabled = false;
    };
  });
}

/* ========== 点菜单生成器 ========== */
export function builderView() {
  return `<div class="space-y-6">
    <div class="flex items-center gap-3.5 px-1">
      <div class="w-14 h-14 shrink-0 bob">${botSvg('happy')}</div>
      <div>
        <h1 class="text-2xl font-black">🧾 提问模板（点菜单）</h1>
        <p class="m-muted text-sm">选场景填 4 个格，自动拼出 AI 一看就懂的指令。</p>
      </div>
    </div>
    <div class="grid lg:grid-cols-2 gap-5 items-start">
      <section class="m-panel p-5 space-y-3">
        <div class="flex gap-1.5 flex-wrap" id="bTabs">${Object.keys(BUILD).map((k) => `<button class="m-btn2 !text-sm !py-1.5" data-b="${k}">${BUILD[k].name}</button>`).join('')}</div>
        <div id="bFields" class="space-y-3"></div>
      </section>
      <section class="m-focus p-5 space-y-3 lg:sticky lg:top-20" style="background:var(--paper)">
        <div class="flex items-center justify-between"><h2 class="font-black">📄 你的厨房点菜单</h2><span id="bLights" class="flex gap-1.5"></span></div>
        <pre id="bOut" class="m-soft p-4 text-sm whitespace-pre-wrap m-0" style="font-family:inherit;min-height:150px"></pre>
        <div class="flex gap-2"><button class="m-btn flex-1" id="bCopy">📋 复制点菜单</button><button class="m-btn2" id="bEx">填入示例</button></div>
        <p class="text-xs m-muted">四灯全绿 = 稳稳出菜。改界面时别忘了附红圈截图。</p>
      </section>
    </div>
  </div>`;
}

export function initBuilder() {
  let cur = 'feature';
  const vals = {};
  function tabs() { document.querySelectorAll('#bTabs [data-b]').forEach((b) => b.classList.toggle('nav-on', b.dataset.b === cur)); }
  function fields() {
    const c = BUILD[cur];
    vals[cur] = vals[cur] || ['', '', '', ''];
    document.getElementById('bFields').innerHTML = c.f.map((f, i) => `<label class="block space-y-1"><span class="text-sm font-bold">${['①', '②', '③', '④'][i]} ${f[0]}</span><textarea rows="2" class="m-input" data-i="${i}" placeholder="${esc(f[1])}">${esc(vals[cur][i])}</textarea></label>`).join('');
    document.querySelectorAll('#bFields textarea').forEach((t) => { t.oninput = () => { vals[cur][+t.dataset.i] = t.value; out(); }; });
    out();
  }
  function out() {
    const c = BUILD[cur];
    const v = vals[cur].map((x, i) => x.trim() || '【' + c.f[i][0].split('（')[0] + '】');
    document.getElementById('bOut').textContent = c.out(v);
    document.getElementById('bLights').innerHTML = vals[cur].map((x) => `<span class="light-dot" style="background:${x.trim() ? '#15803d' : '#e5d6c1'}"></span>`).join('');
  }
  document.querySelectorAll('#bTabs [data-b]').forEach((b) => { b.onclick = () => { cur = b.dataset.b; tabs(); fields(); }; });
  document.getElementById('bCopy').onclick = () => copyText(document.getElementById('bOut').textContent, () => track('builder_copy', { scene: cur }));
  document.getElementById('bEx').onclick = () => { vals[cur] = BUILD[cur].f.map((f) => f[1].replace(/^例：/, '')); fields(); };
  tabs();
  fields();
}

/* ========== 词典 ========== */
export function glossaryView() {
  return `<div class="space-y-5"><section class="chalk p-5 sm:p-6 space-y-3">
    <h1 class="text-2xl font-black" style="color:#fde047">📖 后厨黑话词典</h1>
    <p class="text-sm opacity-85">阿 Gent 又飙外星词？搜一下秒变人话（共 ${GLOSS.length} 词）。</p>
    <input id="gq" class="m-input" placeholder="搜索，例如：API、CORS、localStorage、部署、密钥" aria-label="搜索词典" />
  </section><div id="gl" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"></div></div>`;
}

export function initGlossary() {
  const box = document.getElementById('gl');
  function draw(q) {
    const r = GLOSS.filter((g) => !q || g.join(' ').toLowerCase().includes(q.toLowerCase()));
    box.innerHTML = r.length ? r.map((g) => `<div class="m-ticket p-4 space-y-1.5">
      <div class="font-black text-base">${esc(g[0])}</div>
      <div><span class="text-xs font-bold px-2 py-0.5 rounded-full" style="background:#fef08a">${esc(g[1])}</span></div>
      <div class="text-xs m-muted">${esc(g[2])}</div>
    </div>`).join('') : '<div class="m-muted text-sm font-bold">没找到。直接问阿 Gent：“用大白话解释一下 XX 是什么”。</div>';
  }
  document.getElementById('gq').oninput = (e) => draw(e.target.value.trim());
  draw('');
}

/* ========== 进度备份 / 无障碍设置 / 本地数据看板弹窗 ========== */
export function openBackupModal(ctx, openModal, closeModal, rerender) {
  const r = ctx.rank();
  const code = exportCode(ctx.state);
  const stats = summarizeEvents();
  openModal(`<div class="flex items-center justify-between">
    <h2 class="text-lg font-black">${r.icon} ${r.name} · 进度与设置</h2>
    <button class="m-btn2 !py-1 !px-2.5 text-sm" id="closeModalBtn" aria-label="关闭">✕</button>
  </div>
  <div class="grid grid-cols-3 gap-2 text-center">
    <div class="m-soft p-2.5"><div class="text-xs m-muted">课程</div><div class="font-black">${r.c}/8</div></div>
    <div class="m-soft p-2.5"><div class="text-xs m-muted">主线</div><div class="font-black">${ctx.capCount()}/8</div></div>
    <div class="m-soft p-2.5"><div class="text-xs m-muted">彩蛋</div><div class="font-black">${ctx.failCount()}/${FAIL_DEX.length}</div></div>
  </div>
  <button class="m-btn w-full !py-2 !text-sm" id="modalPosterBtn">🖼️ 下载我的进度 / 开业小票 PNG</button>
  <div class="space-y-2 pt-2 m-divider">
    <div class="text-sm font-black">🔁 跨设备搬家（公司 ↔ 家里 ↔ 手机）</div>
    <div class="text-xs m-muted">复制进度码发到自己微信，在另一台设备粘贴导入就能同步。</div>
    <textarea id="expCode" rows="2" class="m-input text-xs font-mono" readonly>${esc(code)}</textarea>
    <button class="m-btn2 !py-1.5 !text-xs" id="copyExpBtn">📋 复制我的进度码</button>
    <textarea id="impCode" rows="2" class="m-input text-xs font-mono" placeholder="把另一台设备的 AIK2-... 进度码粘贴到这里"></textarea>
    <button class="m-btn2 !py-1.5 !text-xs" id="doImpBtn">📥 导入进度码</button>
  </div>
  <div class="space-y-2 pt-2 m-divider">
    <label class="flex items-center justify-between gap-2 text-sm font-bold cursor-pointer">
      <span>🧘 减少抖动 / 彩带动画</span>
      <input type="checkbox" id="rmToggle" class="w-4 h-4 accent-orange-500" ${ctx.state.reduceMotion ? 'checked' : ''} />
    </label>
    <label class="flex items-center justify-between gap-2 text-sm font-bold cursor-pointer">
      <span>📖 默认用「连载翻页」看课程</span>
      <input type="checkbox" id="pgToggle" class="w-4 h-4 accent-orange-500" ${ctx.state.readerMode === 'paged' ? 'checked' : ''} />
    </label>
  </div>
  <div class="space-y-1.5 pt-2 m-divider">
    <div class="text-xs font-black m-muted">📊 本机交互计数（仅存本机，接入统计接口前可自查）</div>
    <div class="text-xs m-soft p-2.5">${Object.keys(stats).length ? Object.entries(stats).map(([k, v]) => `<span class="inline-block mr-3"><b>${esc(k)}</b>: ${v}</span>`).join('') : '暂无记录'}</div>
  </div>
  <div class="pt-2 m-divider flex justify-between items-center">
    <button class="text-xs font-bold m-red bg-transparent border-0 cursor-pointer p-0" id="resetAllBtn">清空本机进度</button>
    <span class="text-xs m-muted">配置更新日期：${SITE.toolTipsUpdatedAt}</span>
  </div>`);

  document.getElementById('closeModalBtn').onclick = closeModal;
  document.getElementById('modalPosterBtn').onclick = () => ctx.downloadLaunchPoster();
  document.getElementById('copyExpBtn').onclick = () => copyText(code);
  document.getElementById('doImpBtn').onclick = () => {
    try {
      const merged = importCode(document.getElementById('impCode').value);
      ctx.state.done = merged.done;
      ctx.state.fails = merged.fails;
      ctx.state.checks = merged.checks;
      ctx.state.capstone = merged.capstone;
      ctx.persist();
      ctx.updateHeader();
      toast('✅ 进度已同步恢复！');
      closeModal();
      rerender();
    } catch (err) {
      toast('导入失败：' + err.message);
    }
  };
  document.getElementById('rmToggle').onchange = (e) => {
    ctx.state.reduceMotion = e.target.checked;
    document.body.classList.toggle('reduce-motion', ctx.state.reduceMotion);
    ctx.persist();
  };
  document.getElementById('pgToggle').onchange = (e) => {
    ctx.state.readerMode = e.target.checked ? 'paged' : 'scroll';
    ctx.persist();
    rerender();
  };
  document.getElementById('resetAllBtn').onclick = () => {
    if (!window.confirm('确定清空本机全部课程、主线与翻车彩蛋进度吗？建议先复制上方进度码备份。')) return;
    ctx.state.done = {}; ctx.state.fails = {}; ctx.state.checks = {}; ctx.state.capstone = {};
    ctx.persist();
    ctx.updateHeader();
    toast('已重置进度');
    closeModal();
    rerender();
  };
}
