/**
 * 带版本号的本地存储封装（支持隐身/受限 iframe 容错、旧版进度平滑迁移、导出/导入进度码）
 */
const PREFIX = 'aik_v2_';
const LEGACY_KEYS = ['done', 'fails', 'chk0', 'chk1', 'chk6', 'chk7', 'launch'];

export let storageAvailable = true;
const mem = new Map();

try {
  const testKey = '__aik_probe__';
  window.localStorage.setItem(testKey, '1');
  window.localStorage.removeItem(testKey);
} catch {
  storageAvailable = false;
}

export function loadState() {
  const def = {
    v: 2,
    done: {},
    fails: {},
    checks: {},
    capstone: {},
    feedback: {},
    reduceMotion: false,
    introDone: false,
    lastRead: null,
    readerMode: 'auto' // 'auto' (手机默认翻页 / 电脑默认长图) | 'scroll' | 'paged'
  };
  try {
    if (storageAvailable) {
      const raw = window.localStorage.getItem(PREFIX + 'state');
      if (raw) {
        return { ...def, ...JSON.parse(raw) };
      }
      // 自动迁移旧版单文件 aik_* 进度，不让老用户白学
      const migrated = { ...def };
      let found = false;
      LEGACY_KEYS.forEach((k) => {
        const v = window.localStorage.getItem('aik_' + k);
        if (!v) return;
        found = true;
        const parsed = JSON.parse(v);
        if (k === 'done') migrated.done = parsed;
        else if (k === 'fails') migrated.fails = parsed;
        else migrated.checks[k] = parsed;
      });
      if (found) saveState(migrated);
      return migrated;
    }
  } catch {
    storageAvailable = false;
  }
  return mem.get('state') || def;
}

export function saveState(state) {
  mem.set('state', state);
  if (!storageAvailable) return false;
  try {
    window.localStorage.setItem(PREFIX + 'state', JSON.stringify({ ...state, v: 2 }));
    return true;
  } catch {
    storageAvailable = false;
    return false;
  }
}

export function exportCode(state) {
  const payload = JSON.stringify({
    v: 2,
    done: state.done,
    fails: state.fails,
    checks: state.checks,
    capstone: state.capstone
  });
  const bytes = new TextEncoder().encode(payload);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return 'AIK2-' + btoa(bin);
}

export function importCode(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed.startsWith('AIK2-')) throw new Error('进度码格式不对（应以 AIK2- 开头）');
  const bin = atob(trimmed.slice(5));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  const obj = JSON.parse(new TextDecoder().decode(bytes));
  if (!obj || typeof obj !== 'object' || obj.v !== 2) throw new Error('进度码版本不匹配');
  return {
    done: obj.done && typeof obj.done === 'object' ? obj.done : {},
    fails: obj.fails && typeof obj.fails === 'object' ? obj.fails : {},
    checks: obj.checks && typeof obj.checks === 'object' ? obj.checks : {},
    capstone: obj.capstone && typeof obj.capstone === 'object' ? obj.capstone : {}
  };
}
