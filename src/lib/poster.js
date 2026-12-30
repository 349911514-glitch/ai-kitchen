import { SITE } from '../config/site.js';
import { botSvg } from './bot.js';

function wrapLines(ctx, text, maxWidth) {
  const chars = [...String(text || '')];
  const lines = [];
  let cur = '';
  for (const ch of chars) {
    if (ctx.measureText(cur + ch).width > maxWidth && cur) {
      lines.push(cur);
      cur = ch;
    } else {
      cur += ch;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function svgToImage(svgStr) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const clean = svgStr.replace(/class="[^"]*"/g, '');
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(clean);
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

function downloadCanvas(canvas, filename) {
  const a = document.createElement('a');
  a.download = filename;
  a.href = canvas.toDataURL('image/png');
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/**
 * 零依赖纯 Canvas 导出「开业认证小票」PNG 海报（支持 2x 清晰度）
 */
export async function exportLaunchPoster({ rankIcon, rankName, doneCount, totalDays, failCount, totalFails, capDone, capTotal }) {
  const W = 720, H = 960;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const font = '-apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';

  // 背景与网点
  ctx.fillStyle = '#faf4ea';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(160,110,60,0.12)';
  for (let x = 20; x < W; x += 26) {
    for (let y = 20; y < H; y += 26) {
      ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  // 主卡片 + 硬阴影
  roundRect(ctx, 56, 56, W - 112, H - 112, 28);
  ctx.fillStyle = '#2e1f15';
  ctx.fill();
  roundRect(ctx, 48, 48, W - 112, H - 112, 28);
  ctx.fillStyle = '#fffdf9';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#2e1f15';
  ctx.stroke();

  // 顶部黄标
  roundRect(ctx, 210, 96, 300, 44, 10);
  ctx.fillStyle = '#fde047';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#2e1f15';
  ctx.font = `900 20px ${font}`;
  ctx.textAlign = 'center';
  ctx.fillText(`★ ${SITE.brandName} · 官方认证小票 ★`, W / 2, 125);

  // 阿 Gent
  try {
    const botImg = await svgToImage(botSvg('proud'));
    ctx.drawImage(botImg, W / 2 - 90, 168, 180, 180);
  } catch { /* 忽略 */ }

  ctx.fillStyle = '#c2410c';
  ctx.font = `900 44px ${font}`;
  ctx.fillText('恭喜开张大吉！', W / 2, 412);

  ctx.fillStyle = '#2e1f15';
  ctx.font = `800 30px ${font}`;
  ctx.fillText(`${rankIcon} ${rankName}`, W / 2, 470);

  // 指标框
  const stats = [
    ['通关课程', `${doneCount}/${totalDays} 话`],
    ['主线抽签器', `${capDone}/${capTotal} 步`],
    ['翻车彩蛋', `${failCount}/${totalFails} 张`]
  ];
  stats.forEach(([k, v], i) => {
    const bx = 96 + i * 178;
    roundRect(ctx, bx, 520, 162, 120, 18);
    ctx.fillStyle = '#f5ece0';
    ctx.fill();
    ctx.fillStyle = '#6f5946';
    ctx.font = `700 18px ${font}`;
    ctx.fillText(k, bx + 81, 565);
    ctx.fillStyle = '#2e1f15';
    ctx.font = `900 28px ${font}`;
    ctx.fillText(v, bx + 81, 610);
  });

  // 印章
  ctx.save();
  ctx.translate(W - 180, 720);
  ctx.rotate(-0.14);
  roundRect(ctx, -78, -32, 156, 64, 12);
  ctx.fillStyle = 'rgba(220,252,231,0.95)';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#15803d';
  ctx.stroke();
  ctx.fillStyle = '#15803d';
  ctx.font = `900 28px ${font}`;
  ctx.fillText('准予营业', 0, 10);
  ctx.restore();

  // 虚线分割 + 引流落款
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = '#d9c6ad';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(96, 780); ctx.lineTo(W - 96, 780); ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#6f5946';
  ctx.font = `700 20px ${font}`;
  ctx.fillText(SITE.brandName + ' · 免费速成手册', 96, 826);
  ctx.font = `600 17px ${font}`;
  ctx.fillText(SITE.posterFooter, 96, 858);

  const dateStr = new Date().toISOString().slice(0, 10);
  ctx.textAlign = 'right';
  ctx.fillText(dateStr, W - 96, 826);

  downloadCanvas(c, 'ai-kitchen-launch-ticket.png');
  return c.toDataURL('image/png');
}

/**
 * 导出单张「翻车图鉴」收藏卡 PNG 海报
 */
export async function exportFailPoster(fail) {
  const W = 720, H = 900;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const font = '-apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';

  ctx.fillStyle = '#fef2f2';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(185,28,28,0.09)';
  for (let x = 18; x < W; x += 22) {
    for (let y = 18; y < H; y += 22) {
      ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  roundRect(ctx, 56, 56, W - 112, H - 112, 28);
  ctx.fillStyle = '#2e1f15';
  ctx.fill();
  roundRect(ctx, 48, 48, W - 112, H - 112, 28);
  ctx.fillStyle = '#fffdf9';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#2e1f15';
  ctx.stroke();

  roundRect(ctx, 90, 92, 180, 38, 8);
  ctx.fillStyle = '#fde047';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#2e1f15';
  ctx.font = `900 18px ${font}`;
  ctx.textAlign = 'center';
  ctx.fillText(`第 ${fail.day} 话 · 翻车彩蛋`, 180, 118);

  ctx.save();
  ctx.translate(W - 160, 126);
  ctx.rotate(-0.14);
  roundRect(ctx, -64, -24, 128, 48, 8);
  ctx.fillStyle = 'rgba(254,226,226,0.96)';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#dc2626';
  ctx.stroke();
  ctx.fillStyle = '#dc2626';
  ctx.font = `900 22px ${font}`;
  ctx.fillText('已收录', 0, 8);
  ctx.restore();

  try {
    const botImg = await svgToImage(botSvg(fail.mood || 'petrified'));
    ctx.drawImage(botImg, W / 2 - 95, 170, 190, 190);
  } catch { /* 忽略 */ }

  ctx.fillStyle = '#2e1f15';
  ctx.font = `900 40px ${font}`;
  ctx.fillText(`《${fail.title}》`, W / 2, 420);

  ctx.fillStyle = '#6f5946';
  ctx.font = `700 24px ${font}`;
  const outLines = wrapLines(ctx, fail.out, 500);
  outLines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, W / 2, 485 + i * 38));

  roundRect(ctx, 96, 616, W - 192, 124, 16);
  ctx.fillStyle = '#f0fdf4';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#15803d';
  ctx.stroke();
  ctx.fillStyle = '#15803d';
  ctx.font = `800 20px ${font}`;
  const tipLines = wrapLines(ctx, `💡 ${fail.tip}`, 480);
  tipLines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, W / 2, 668 + i * 34));

  ctx.fillStyle = '#6f5946';
  ctx.font = `600 17px ${font}`;
  ctx.fillText(`${SITE.brandName} · ${SITE.posterFooter}`, W / 2, 804);

  downloadCanvas(c, `fail-${fail.id}.png`);
  return c.toDataURL('image/png');
}
