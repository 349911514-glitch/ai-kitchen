import { SITE } from '../config/site.js';

const EV_KEY = 'aik_v2_events';
let memEvents = [];

/**
 * 隐私友好的轻量统计：默认仅存在本机供自查，在 site.js 填入 analyticsEndpoint 后自动上报
 */
export function track(event, props = {}) {
  const item = { event, props, ts: Date.now() };
  try {
    const list = getEvents();
    list.push(item);
    const trimmed = list.slice(-200);
    window.localStorage.setItem(EV_KEY, JSON.stringify(trimmed));
  } catch {
    memEvents.push(item);
    memEvents = memEvents.slice(-200);
  }
  if (SITE.analyticsEndpoint) {
    try {
      navigator.sendBeacon?.(
        SITE.analyticsEndpoint,
        new Blob([JSON.stringify(item)], { type: 'application/json' })
      );
    } catch {
      // 上报失败静默忽略，不影响使用
    }
  }
}

export function getEvents() {
  try {
    const raw = window.localStorage.getItem(EV_KEY);
    return raw ? JSON.parse(raw) : [...memEvents];
  } catch {
    return [...memEvents];
  }
}

export function summarizeEvents() {
  const counts = {};
  getEvents().forEach((e) => {
    counts[e.event] = (counts[e.event] || 0) + 1;
  });
  return counts;
}
