/**
 * 正文术语人话小贴士（悬浮 / 手机轻点原地弹出，不打断阅读）
 */
const JARGON_MAP = [
  ['localStorage', '浏览器自带的小抽屉：刷新网页数据还在，但换电脑/换手机不同步。'],
  ['AGENTS.md', '贴在项目墙上的“店规文件”：写一次长期规矩，AI 每次开工都会先看。'],
  ['.gitignore', '门禁黑名单：告诉 Git 哪些隐私文件（比如 .env）绝不上传。'],
  ['.env', '保险柜文件：专门锁 API 密钥和密码，千万别传到网上。'],
  ['API Key', '保险柜钥匙：调用付费 AI 服务的凭证，泄露会被别人刷账单。'],
  ['localhost', '自家厨房试菜地址：只在你这台电脑上能打开，别人访问不到。'],
  ['HTML', '网页的骨架和文字文件，双击就能在浏览器里打开看。'],
  ['CDN', '从外网借调料：断网或弱网时可能借不到，稳妥项目建议打包在本地。'],
  ['CORS', '浏览器保安拦截：不让网页直接偷摸请求另一个陌生网址的接口。'],
  ['375px', '普通手机的常见屏幕宽度：检查 UI 排版时必看的尺寸。'],
  ['控制台', '浏览器里的监控屏（Win 按 F12 / Mac 按 Cmd+Option+I；不会按直接问 AI）。'],
  ['终端', '用来敲命令的黑色小窗口（一般让 AI 帮你敲，遇到危险词先看一眼）。'],
  ['xlsx', '常见的 Excel 表格文件格式。'],
  ['DOM', '网页里一个个元素（按钮、标题、图片）组成的层级结构。'],
  ['Git', '菜谱时光机：每搞定一个小功能就存个档，改崩随时退回。'],
  ['401', '门禁刷卡失败报错：通常是密钥填错、过期或没重启服务读取。']
];

// 按长度降序匹配，避免短词抢匹配长词
const SORTED = [...JARGON_MAP].sort((a, b) => b[0].length - a[0].length);
const LOOKUP = Object.fromEntries(SORTED);

/**
 * 安全地为纯 HTML 片段里的技术术语包裹可点击/悬浮的 .jg-term 按钮
 * 会跳过标签内部、<a>、<code>、<pre>、<button> 和已经包裹过的内容
 */
export function annotateJargon(html) {
  const str = String(html || '');
  const seen = new Set();
  const skipTags = new Set(['A', 'CODE', 'PRE', 'BUTTON', 'TEXTAREA', 'SCRIPT', 'STYLE']);
  const stack = [];
  const escapedKeys = SORTED.map(([k]) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = new RegExp(`(?<![A-Za-z0-9_])(${escapedKeys.join('|')})(?![A-Za-z0-9_])`, 'g');

  // 按 HTML 标签切分，只替换文本节点
  return str.split(/(<[^>]+>)/g).map((part) => {
    if (part.startsWith('<')) {
      const m = part.match(/^<\/?\s*([a-zA-Z0-9]+)/);
      if (m) {
        const tag = m[1].toUpperCase();
        if (part.startsWith('</')) {
          const i = stack.lastIndexOf(tag);
          if (i >= 0) stack.splice(i, 1);
        } else if (!part.endsWith('/>') && !['BR', 'HR', 'IMG', 'INPUT', 'META', 'LINK'].includes(tag)) {
          stack.push(tag);
        }
      }
      return part;
    }
    if (stack.some((t) => skipTags.has(t))) return part;
    return part.replace(re, (match) => {
      if (seen.has(match)) return match;
      seen.add(match);
      const tip = LOOKUP[match];
      if (!tip) return match;
      const safeTip = tip.replace(/"/g, '&quot;');
      return `<button type="button" class="jg-term" data-tip="${safeTip}" aria-label="${match}：${safeTip}">${match}<span class="jg-q" aria-hidden="true">?</span></button>`;
    });
  }).join('');
}

let activePop = null;

function hidePop() {
  if (activePop) { activePop.remove(); activePop = null; }
}

export function initJargonTooltips() {
  if (window.__jgBound) return;
  window.__jgBound = true;

  function showFor(btn) {
    if (activePop && activePop._src === btn) { hidePop(); return; }
    hidePop();
    const pop = document.createElement('div');
    pop.className = 'jg-pop fade';
    pop.role = 'tooltip';
    pop._src = btn;
    pop.innerHTML = `<div class="font-black text-xs mb-0.5">${btn.firstChild?.textContent || ''}</div><div class="text-xs leading-relaxed">${btn.dataset.tip}</div>`;
    document.body.appendChild(pop);
    const rect = btn.getBoundingClientRect();
    const pw = Math.min(260, window.innerWidth - 24);
    pop.style.width = pw + 'px';
    let left = rect.left + rect.width / 2 - pw / 2;
    left = Math.max(12, Math.min(left, window.innerWidth - pw - 12));
    const top = rect.bottom + 8 + window.scrollY;
    const altTop = rect.top - pop.offsetHeight - 8 + window.scrollY;
    pop.style.left = left + 'px';
    pop.style.top = (rect.bottom + pop.offsetHeight + 16 > window.innerHeight && altTop > 0 ? altTop : top) + 'px';
    activePop = pop;
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.jg-term');
    if (btn) { e.stopPropagation(); showFor(btn); return; }
    if (activePop && !activePop.contains(e.target)) hidePop();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hidePop(); });
  window.addEventListener('hashchange', hidePop);
}
