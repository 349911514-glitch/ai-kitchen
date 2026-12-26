export function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

export function shuffle(a) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export function toast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.innerHTML = `<div class="m-focus px-4 py-2 text-sm font-extrabold pop" style="background:#fef08a">${esc(msg)}</div>`;
  t.classList.remove('hidden');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.add('hidden'), 2400);
}

export function copyText(text, onOk) {
  const ok = () => {
    toast('📋 已复制，直接粘贴给阿 Gent 吧');
    onOk?.();
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(ok).catch(() => fallback());
  } else {
    fallback();
  }
  function fallback() {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      ok();
    } catch {
      toast('复制失败，请手动选中复制');
    }
    ta.remove();
  }
}

export function confettiBurst(n = 20, reduced = false) {
  if (reduced || document.body.classList.contains('reduce-motion')) return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const icons = ['🎉', '✨', '⭐', '🍲', '🍤', '🎊', '🥟'];
  for (let i = 0; i < n; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-p';
    el.textContent = icons[i % icons.length];
    el.style.left = Math.random() * 96 + 2 + 'vw';
    el.style.animationDuration = 1.4 + Math.random() * 1.1 + 's';
    el.style.animationDelay = Math.random() * 0.25 + 's';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2900);
  }
}
