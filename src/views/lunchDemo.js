/**
 * 嵌入式迷你成品演示：《今天中午吃啥》
 * 让纯小白在第 0 话还没装工具前，就能亲手点一下感受“8 天后我也能做出这玩意！”
 */
const DEMO_SHOPS = [
  { name: '黄焖鸡米饭', cat: '快餐' },
  { name: '沙县小吃（鸡腿饭）', cat: '快餐' },
  { name: '隆江猪脚饭', cat: '快餐' },
  { name: '兰州牛肉面', cat: '面食' },
  { name: '重庆小面（微辣）', cat: '面食' },
  { name: '日式拉面', cat: '面食' },
  { name: '牛油果鸡胸沙拉', cat: '轻食' },
  { name: '全麦三明治套餐', cat: '轻食' }
];

export function renderLunchDemoHtml(id = 'lunchDemo') {
  return `<div class="m-focus p-4 sm:p-5 space-y-3 halftone" id="${id}" style="background:#fffdf8">
    <div class="flex items-center justify-between flex-wrap gap-2">
      <span class="nar-cap">🎮 成品抢先玩 · 8 天后你也能做出来</span>
      <span class="text-xs font-bold m-muted">可真点 👇</span>
    </div>
    <div class="flex flex-wrap gap-1.5" data-ld-cats>
      ${['全部', '快餐', '面食', '轻食'].map((c, i) => `<button type="button" data-ld-cat="${c}" class="px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer border-0" style="background:${i === 0 ? 'var(--ink)' : 'var(--soft)'};color:${i === 0 ? '#fff' : 'var(--ink)'}">${c}</button>`).join('')}
    </div>
    <div class="flex items-center justify-between gap-3 flex-wrap rounded-2xl p-4" style="background:#fff7e6;border:1.5px dashed #d6b68c">
      <div class="min-w-0">
        <div class="text-xs m-muted font-semibold">今天中午吃…</div>
        <div class="text-xl sm:text-2xl font-black m-accent min-h-[32px]" data-ld-out>点右边按钮开抽！</div>
      </div>
      <button type="button" class="m-btn !py-2 !px-4 !text-sm shrink-0" data-ld-go>🎲 随机抽一家</button>
    </div>
  </div>`;
}

export function initLunchDemo(id = 'lunchDemo') {
  const root = document.getElementById(id);
  if (!root) return;
  let cat = '全部';
  const out = root.querySelector('[data-ld-out]');
  root.querySelectorAll('[data-ld-cat]').forEach((b) => {
    b.onclick = () => {
      cat = b.dataset.ldCat;
      root.querySelectorAll('[data-ld-cat]').forEach((x) => {
        const on = x.dataset.ldCat === cat;
        x.style.background = on ? 'var(--ink)' : 'var(--soft)';
        x.style.color = on ? '#fff' : 'var(--ink)';
      });
    };
  });
  root.querySelector('[data-ld-go]').onclick = () => {
    const pool = DEMO_SHOPS.filter((s) => cat === '全部' || s.cat === cat);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    out.classList.remove('pop');
    void out.offsetWidth;
    out.classList.add('pop');
    out.textContent = `${pick.name}（${pick.cat}）`;
  };
}
