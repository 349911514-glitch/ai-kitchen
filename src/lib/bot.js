export function botSvg(mood = 'happy') {
  const pet = mood === 'petrified';
  const bodyFill = pet ? '#94a3b8' : '#f97316';
  const hatFill = pet ? '#cbd5e1' : '#fff';
  const screenFill = pet ? '#334155' : '#431407';
  const ink = '#2e1f15';
  const hatShift = mood === 'panic' ? 'transform="rotate(-14 32 16) translate(-3 -2)"' : mood === 'confused' ? 'transform="rotate(6 32 16)"' : '';
  let fx = '';
  let face = '';

  if (mood === 'happy') {
    face = `<circle cx="25" cy="39" r="4.5" fill="#fef08a"/><circle cx="39" cy="39" r="4.5" fill="#fef08a"/>
      <circle cx="26" cy="40" r="2.1" fill="${ink}"/><circle cx="40" cy="40" r="2.1" fill="${ink}"/>
      <path d="M25 48 q7 5.5 14 0" stroke="#fef08a" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  } else if (mood === 'proud') {
    fx = `<path d="M32 2 v5 M12 10 l4 3 M52 10 l-4 3 M6 30 h4 M54 30 h4" stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round"/>`;
    face = `<path d="M20 39 q5 -5 10 0" stroke="#fef08a" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <path d="M34 39 q5 -5 10 0" stroke="#fef08a" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <path d="M23 47 q9 8 18 0 Z" fill="#fef08a"/>`;
  } else if (mood === 'panic') {
    fx = `<path d="M8 22 v12 M13 18 v10 M52 18 v10 M57 22 v12" stroke="#1e3a8a" stroke-width="1.8" opacity=".45"/>
      <path d="M52 8 c3 -4 9 -2 8 4 c-1 4 -5 6 -6 10 c-3 -4 -6 -8 -2 -14z" fill="#e0f2fe" stroke="${ink}" stroke-width="1.4" class="bob"/>`;
    face = `<circle cx="25" cy="39" r="5.2" fill="#fff"/><circle cx="39" cy="39" r="5.2" fill="#fff"/>
      <circle cx="25" cy="39" r="1.5" fill="${ink}"/><circle cx="39" cy="39" r="1.5" fill="${ink}"/>
      <ellipse cx="32" cy="50" rx="5.5" ry="4" fill="#1e293b" stroke="#fef08a" stroke-width="1.4"/>`;
  } else if (mood === 'petrified') {
    fx = `<path d="M10 4 v16 M16 2 v14 M48 2 v14 M54 4 v16" stroke="#475569" stroke-width="2" opacity=".55"/>`;
    face = `<path d="M21 36 l8 7 M29 36 l-8 7 M35 36 l8 7 M43 36 l-8 7" stroke="#e2e8f0" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M24 50 q4 -3 8 0 t8 0" stroke="#e2e8f0" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M16 30 l6 12 l-3 8" stroke="#1e293b" stroke-width="1.8" fill="none"/>`;
  } else if (mood === 'goldfish') {
    face = `<circle cx="24" cy="39" r="4.6" fill="#fff"/><circle cx="40" cy="39" r="4.6" fill="#fff"/>
      <circle cx="23" cy="37" r="1.7" fill="${ink}"/><circle cx="41" cy="41" r="1.7" fill="${ink}"/>
      <path d="M27 49 q5 -1 10 1" stroke="#fef08a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <g class="swim"><ellipse cx="52" cy="14" rx="8.5" ry="6" fill="#e0f2fe" stroke="${ink}" stroke-width="1.5"/><path d="M48 14 q3 -3 6 0 q-3 3 -6 0z" fill="#f97316"/><path d="M54 14 l3 -2.5 v5z" fill="#f97316"/></g>`;
  } else if (mood === 'smug') {
    fx = `<path d="M54 20 q4 -8 6 0 q-2 6 -6 0z" fill="#dc2626"/>`;
    face = `<path d="M19 36 l10 2.5" stroke="#fef08a" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M45 36 l-10 2.5" stroke="#fef08a" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="25" cy="41" r="2.5" fill="#fef08a"/><circle cx="39" cy="41" r="2.5" fill="#fef08a"/>
      <path d="M26 49 q7 3 13 -2" stroke="#fef08a" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  } else {
    face = `<circle cx="25" cy="40" r="4.4" fill="#fef08a"/><circle cx="39" cy="38" r="4.4" fill="#fef08a"/>
      <circle cx="25" cy="40" r="2" fill="${ink}"/><circle cx="39" cy="38" r="2" fill="${ink}"/>
      <path d="M26 50 h12" stroke="#fef08a" stroke-width="2.4" stroke-linecap="round"/>`;
    fx = `<text x="51" y="25" font-size="14" font-weight="900" fill="#dc2626">?</text>`;
  }

  return `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    ${fx}
    <g ${hatShift}>
      <circle cx="20" cy="14" r="9" fill="${hatFill}" stroke="${ink}" stroke-width="2.3"/>
      <circle cx="32" cy="10" r="11" fill="${hatFill}" stroke="${ink}" stroke-width="2.3"/>
      <circle cx="44" cy="14" r="9" fill="${hatFill}" stroke="${ink}" stroke-width="2.3"/>
      <rect x="17" y="16" width="30" height="10" rx="2.5" fill="${hatFill}" stroke="${ink}" stroke-width="2.3"/>
    </g>
    <rect x="11" y="26" width="42" height="32" rx="13" fill="${bodyFill}" stroke="${ink}" stroke-width="2.5"/>
    <rect x="16" y="31" width="32" height="22" rx="8" fill="${screenFill}" stroke="${ink}" stroke-width="1.9"/>
    ${face}
    ${pet ? '' : '<circle cx="15" cy="47" r="2.4" fill="#fdba74" opacity=".8"/><circle cx="49" cy="47" r="2.4" fill="#fdba74" opacity=".8"/>'}
  </svg>`;
}

export function dishSvg(kind) {
  if (kind === 'hotpot') {
    return `<svg viewBox="0 0 220 128" class="w-48 h-28 mx-auto block" aria-label="火山变态辣榴莲锅">
      <g class="flicker">
        <path d="M90 66 q6 -34 20 -46 q10 18 14 26 q8 -14 14 -18 q6 22 4 38 z" fill="#f97316" stroke="#2e1f15" stroke-width="2.2"/>
        <path d="M100 66 q4 -22 12 -30 q6 14 12 30 z" fill="#fde047"/>
      </g>
      <g transform="translate(56,42)">
        <path d="M22 4 l6 8 l9 -3 l1 10 l9 4 l-6 8 l5 8 l-10 3 l-2 9 l-9 -4 l-9 4 l-2 -9 l-10 -3 l5 -8 l-6 -8 l9 -4 l1 -10 l9 3 z" fill="#a3e635" stroke="#2e1f15" stroke-width="2.2"/>
        <path d="M16 20 l3 4 M27 24 l3 4 M12 31 l3 3" stroke="#365314" stroke-width="1.8" stroke-linecap="round"/>
      </g>
      <g transform="translate(120,44)">
        <path d="M20 4 l5 7 l8 -2 l1 9 l8 4 l-5 7 l4 7 l-9 3 l-2 8 l-8 -3 l-8 3 l-2 -8 l-9 -3 l4 -7 l-5 -7 l8 -4 l1 -9 l8 2 z" fill="#84cc16" stroke="#2e1f15" stroke-width="2.2"/>
        <path d="M16 20 l3 3 M26 23 l2 4" stroke="#365314" stroke-width="1.8" stroke-linecap="round"/>
      </g>
      <path d="M84 68 q-12 6 -16 18 q10 -2 20 -12 z" fill="#dc2626" stroke="#2e1f15" stroke-width="1.8"/>
      <path d="M136 66 q12 8 14 18 q-10 -2 -18 -12 z" fill="#dc2626" stroke="#2e1f15" stroke-width="1.8"/>
      <ellipse cx="110" cy="78" rx="68" ry="16" fill="#dc2626" stroke="#2e1f15" stroke-width="2.5"/>
      <path d="M42 78 q4 38 68 38 t68 -38 z" fill="#374151" stroke="#2e1f15" stroke-width="2.5"/>
      <ellipse cx="110" cy="78" rx="60" ry="10" fill="#ef4444"/>
      <circle cx="88" cy="77" r="4" fill="#fde047"/><circle cx="132" cy="79" r="3.5" fill="#fde047"/><circle cx="110" cy="82" r="3" fill="#fed7aa"/>
      <rect x="28" y="76" width="16" height="8" rx="4" fill="#1f2937" stroke="#2e1f15" stroke-width="2"/>
      <rect x="176" y="76" width="16" height="8" rx="4" fill="#1f2937" stroke="#2e1f15" stroke-width="2"/>
    </svg>`;
  }
  if (kind === 'fried') {
    return `<svg viewBox="0 0 220 128" class="w-48 h-28 mx-auto block" aria-label="咸淡靠缘分蛋炒饭">
      <text x="160" y="34" font-size="22" font-weight="900" fill="#ca8a04">?</text>
      <text x="50" y="42" font-size="18" font-weight="900" fill="#a16207">?</text>
      <ellipse cx="110" cy="96" rx="74" ry="18" fill="#fff" stroke="#2e1f15" stroke-width="2.5"/>
      <path d="M58 92 q8 -42 52 -42 t52 42 z" fill="#fde68a" stroke="#2e1f15" stroke-width="2.4"/>
      <circle cx="90" cy="78" r="4" fill="#f97316"/><circle cx="118" cy="72" r="4" fill="#22c55e"/><circle cx="130" cy="84" r="3.5" fill="#ef4444"/>
      <circle cx="104" cy="84" r="4" fill="#fff"/><circle cx="122" cy="64" r="3" fill="#f59e0b"/><circle cx="82" cy="88" r="3" fill="#22c55e"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 220 128" class="w-48 h-28 mx-auto block" aria-label="米其林清蒸鱼">
    <g stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round">
      <line x1="110" y1="10" x2="110" y2="24"/><line x1="66" y1="22" x2="76" y2="34"/><line x1="154" y1="22" x2="144" y2="34"/>
      <line x1="40" y1="54" x2="52" y2="58"/><line x1="180" y1="54" x2="168" y2="58"/>
    </g>
    <ellipse cx="110" cy="92" rx="78" ry="20" fill="#fff" stroke="#2e1f15" stroke-width="2.5"/>
    <ellipse cx="110" cy="90" rx="64" ry="14" fill="#fef3c7" stroke="#eab308" stroke-width="1.6"/>
    <path d="M58 76 q46 -32 94 0 q-46 28 -94 0 z" fill="#f8fafc" stroke="#2e1f15" stroke-width="2.4"/>
    <path d="M148 76 l22 -14 v28 z" fill="#e2e8f0" stroke="#2e1f15" stroke-width="2.2"/>
    <circle cx="78" cy="73" r="3" fill="#2e1f15"/>
    <path d="M96 66 q12 -6 24 0 M102 76 q10 -4 20 0" stroke="#16a34a" stroke-width="2.8" fill="none" stroke-linecap="round"/>
    <path d="M94 64 q2 -8 6 0 M112 60 q2 -8 6 0" stroke="#f97316" stroke-width="2" fill="none" stroke-linecap="round"/>
    <text x="166" y="42" font-size="18">✨</text><text x="42" y="42" font-size="16">✨</text>
  </svg>`;
}
