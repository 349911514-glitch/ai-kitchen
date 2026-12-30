import { FAIL_DEX } from '../data/days.js';
import { botSvg } from '../lib/bot.js';
import { esc, shuffle, toast, confettiBurst } from '../lib/ui.js';
import { track } from '../lib/analytics.js';

export function renderDrama(el, d, ctx, startAct) {
  // 每次渲染剧场时洗牌选项顺序（不影响原始 FAIL_DEX 索引）
  const acts = d.drama.map((s) => ({ ...s, opts: shuffle(s.opts) }));
  let idx = typeof startAct === 'number' && startAct >= 0 && startAct < acts.length ? startAct : 0;
  const passed = {};
  const actLeft = (ai) => acts[ai].opts.filter((o) => o.fid && !ctx.state.fails[o.fid]).length;

  function draw() {
    const allDone = acts.every((_, i) => passed[i]);
    const dayFails = FAIL_DEX.filter((f) => f.day === d.id);
    const leftFails = dayFails.filter((f) => !ctx.state.fails[f.id]).length;
    if (allDone) {
      const first = !ctx.state.done[d.id];
      ctx.state.done[d.id] = true;
      ctx.persist();
      ctx.updateHeader();
      if (first) {
        track('day_complete', { day: d.id });
        confettiBurst(26, ctx.state.reduceMotion);
        toast(`🎉 本话学完！当前段位：${ctx.rank().icon} ${ctx.rank().name}`);
      }
      el.innerHTML = `<div class="text-center space-y-3 py-3 pop">
        <div class="w-24 h-24 mx-auto bob">${botSvg('proud')}</div>
        <div><span class="stamp stamp-good text-sm">本话通关</span></div>
        <h2 class="text-2xl font-black">第 ${d.id} 话：${d.title} 通关！</h2>
        <div class="text-sm m-muted">当前段位：${ctx.rank().icon} ${ctx.rank().name} · ${ctx.rank().c}/8</div>
        ${leftFails ? `<div class="text-xs font-bold m-accent">💡 还有 ${leftFails} 个隐藏翻车彩蛋没触发，点「再演一遍」去标 💥 的幕里找！</div>` : '<div class="text-xs font-bold m-green">💥 本话全部翻车彩蛋已集齐！</div>'}
        <div class="flex gap-2 justify-center flex-wrap">
          <button class="m-btn2 !text-xs" id="drReplay">再演一遍找彩蛋</button>
          <a class="m-btn2 !text-xs" href="#/fails">查看翻车彩蛋</a>
        </div>
      </div>`;
      el.querySelector('#drReplay').onclick = () => {
        Object.keys(passed).forEach((k) => delete passed[k]);
        const firstEgg = acts.findIndex((_, i) => actLeft(i) > 0);
        idx = firstEgg >= 0 ? firstEgg : 0;
        draw();
      };
      return;
    }
    const sc = acts[idx];
    const hereLeft = actLeft(idx);
    el.innerHTML = `<div class="flex items-center justify-between flex-wrap gap-2">
      <h2 class="text-lg font-black">🎭 情景小测：换你来指挥 AI <span class="text-xs m-muted font-medium">（先选你觉得对的做法；选错了也没事，还能触发搞笑彩蛋）</span></h2>
      <div class="flex items-center gap-1.5">${acts.map((_, i) => {
        const egg = actLeft(i) > 0;
        return `<button data-tab="${i}" class="px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer border-0" style="color:var(--ink);background:${i === idx ? '#fde047' : passed[i] ? '#dcfce7' : 'var(--soft)'};outline:${i === idx ? '2px solid var(--ink)' : 'none'}">${passed[i] ? '✓' : '幕' + (i + 1)}${egg ? ' 💥' : ''}</button>`;
      }).join('')}</div>
    </div>
    <div class="text-xs font-bold ${hereLeft ? 'm-accent' : 'm-muted'}">${hereLeft ? `💡 选你觉得最靠谱的做法就能过关！（偷偷剧透：本幕藏有 ${hereLeft} 个搞笑翻车彩蛋，选错也能收集）` : leftFails ? '💡 选最靠谱的做法过关（本话其他标 💥 的幕藏有翻车彩蛋）' : '✓ 本话隐藏翻车彩蛋已全部集齐'}</div>
    <div class="m-focus p-4 sm:p-5 space-y-3 halftone" id="stage">
      <span class="nar-cap">🎬 第 ${idx + 1}/3 幕 · ${esc(sc.scene)}</span>
      <div class="flex items-center gap-3.5 pt-1">
        <div class="w-20 h-20 sm:w-24 sm:h-24 shrink-0" id="stBot">${botSvg(sc.mood)}</div>
        <div class="bubble bubble-tail-l text-sm sm:text-base font-extrabold flex-1">${esc(sc.say)}</div>
      </div>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">${sc.opts.map((o, i) => `<button class="act-card flex flex-col gap-1.5" data-act="${i}">
      <span class="text-2xl">${o.ico}</span>
      <span class="text-sm font-bold leading-snug">${esc(o.t)}</span>
    </button>`).join('')}</div>
    <div id="drFb"></div>`;
    el.querySelectorAll('[data-tab]').forEach((t) => { t.onclick = () => { idx = +t.dataset.tab; draw(); }; });
    el.querySelectorAll('[data-act]').forEach((b) => {
      b.onclick = () => {
        const o = sc.opts[+b.dataset.act];
        const stage = el.querySelector('#stage');
        const bot = el.querySelector('#stBot');
        const fb = el.querySelector('#drFb');
        el.querySelectorAll('[data-act]').forEach((x) => { x.className = 'act-card flex flex-col gap-1.5'; });
        b.classList.add(o.r === 'good' ? 'act-good' : 'act-bad');
        bot.innerHTML = botSvg(o.m);
        stage.classList.remove('shake', 'pop');
        void stage.offsetWidth;
        stage.classList.add(o.r === 'good' ? 'pop' : 'shake');
        stage.style.background = o.r === 'good' ? '#f0fdf4' : '#fef2f2';
        let unlockNote = '';
        if (o.fid) {
          const isNew = !ctx.state.fails[o.fid];
          ctx.state.fails[o.fid] = true;
          ctx.persist();
          ctx.updateHeader();
          if (isNew) {
            track('fail_unlock', { fid: o.fid, day: d.id });
            toast(`🏅 新收录翻车彩蛋：《${o.ftitle}》(${ctx.failCount()}/${FAIL_DEX.length})`);
          }
          const tabBtn = el.querySelector(`[data-tab="${idx}"]`);
          if (tabBtn) tabBtn.textContent = (passed[idx] ? '✓' : '幕' + (idx + 1)) + (actLeft(idx) > 0 ? ' 💥' : '');
          unlockNote = `<span class="text-xs font-extrabold px-2 py-0.5 rounded-full" style="background:#fef08a;color:var(--ink)">${isNew ? '🆕 新解锁' : '✓ 已收录'}：《${esc(o.ftitle)}》</span>`;
        } else if (o.r !== 'good') {
          const stillHere = actLeft(idx);
          unlockNote = `<span class="text-xs font-bold px-2 py-0.5 rounded-full" style="background:#fff;color:var(--muted)">普通翻车（非彩蛋卡）· ${stillHere ? '本幕另一错选项才是彩蛋 💥' : leftFails ? '彩蛋在标 💥 的那一幕' : '本话彩蛋已集齐'}</span>`;
        }
        if (o.r === 'good') {
          passed[idx] = true;
          const nextUn = acts.findIndex((_, i) => !passed[i]);
          fb.innerHTML = `<div class="m-soft p-4 space-y-2 pop" style="background:#f0fdf4">
            <div class="flex items-center gap-2"><span class="stamp stamp-good text-xs">${o.fx}</span><span class="font-black text-sm">演对了！</span></div>
            <div class="text-sm font-semibold">${esc(o.out)}</div>
            <div class="text-xs m-muted">💡 导演批注：${esc(o.tip)}</div>
            <button class="m-btn !py-1.5 !text-sm" id="drNext">${nextUn >= 0 ? '🎬 下一幕 →' : '🎉 端盘收工'}</button>
          </div>`;
          fb.querySelector('#drNext').onclick = () => { idx = nextUn >= 0 ? nextUn : 0; draw(); };
        } else {
          fb.innerHTML = `<div class="m-soft p-4 space-y-2 shake" style="background:#fef2f2">
            <div class="flex items-center gap-2 flex-wrap"><span class="stamp stamp-bad text-xs">${o.fx}</span><span class="font-black text-sm m-red">翻车名场面！</span>${unlockNote}</div>
            <div class="text-sm font-semibold">${esc(o.out)}</div>
            <div class="text-xs m-muted">💡 救场提示：${esc(o.tip)} —— <b class="m-accent">重选一句再演 👆</b></div>
          </div>`;
        }
      };
    });
  }
  draw();
}
