// Canvas-drawn screens. One per product. Each redraws for the scenario stage:
// idle, event, detect, act, human. The text is short terminal-style English;
// the full bilingual explanation lives in the DOM panel.
import * as THREE from 'three';

const TONE = { idle: '#6fb8ff', warn: '#f2b766', alert: '#ff5d4a', ok: '#5fd38a' };
const ORDER = ['idle', 'event', 'detect', 'act', 'human'];

// [status, tone, footer]
export const SCREENS = {
  copilot: { title: 'CLIENT BRIEF', viz: 'profile', s: {
    idle: ['READY', 'idle', 'Waiting for the next client'],
    event: ['CLIENT AT DESK', 'warn', 'Request: card reissue'],
    detect: ['BRIEF IN <1 MIN', 'idle', 'Products · requests · needs'],
    act: ['3 NEXT STEPS', 'idle', 'Reissue · deposit · savings'],
    human: ['EMPLOYEE DECIDES', 'ok', 'Suggestion accepted by staff'] } },
  marketing: { title: 'CAMPAIGN', viz: 'mail', s: {
    idle: ['DRAFTS', 'idle', 'Consent-based audiences only'],
    event: ['NEW CAMPAIGN', 'warn', 'Travel card · email'],
    detect: ['SEGMENT BUILT', 'idle', 'Consented data only'],
    act: ['EXCLUSIONS APPLIED', 'idle', 'Has product · opted out · recent'],
    human: ['APPROVED BY MARKETER', 'ok', 'Ready to send'] } },
  mobile: { title: 'ASSISTANT', viz: 'chat', s: {
    idle: ['ONLINE', 'idle', 'Ask about spending or fees'],
    event: ['QUESTION', 'warn', '"Why a fee yesterday?"'],
    detect: ['OPERATION FOUND', 'idle', 'Fee explained in plain words'],
    act: ['TIP + REMINDER', 'idle', 'A cheaper way next time'],
    human: ['CLIENT CONFIRMS', 'ok', 'Auth needed for transfers'] } },
  fraud: { title: 'FRAUD ALERT', viz: 'wave', s: {
    idle: ['MONITORING', 'idle', 'Calls and transfers screened'],
    event: ['CALL + TRANSFER', 'warn', '"Security officer" on the line'],
    detect: ['HIGH RISK', 'alert', 'Number in anti-fraud base'],
    act: ['EMPLOYEE WARNED', 'warn', 'Before the money leaves'],
    human: ['VERIFIED BY STAFF', 'ok', 'Client contacted'] } },
  voice: { title: 'VOICE ASSISTANT', viz: 'wave', s: {
    idle: ['LISTENING', 'idle', 'Routine calls, natural language'],
    event: ['PEAK HOUR CALL', 'warn', '"Where is my payment?"'],
    detect: ['CALLER IDENTIFIED', 'idle', 'ID check before any data'],
    act: ['STATUS EXPLAINED', 'idle', 'Due date reminder sent'],
    human: ['HANDOFF TO OPERATOR', 'ok', 'Context attached'] } },
  docs: { title: 'DOCUMENT SEARCH', viz: 'doc', s: {
    idle: ['INDEXED', 'idle', 'Instructions · contracts · scans'],
    event: ['QUESTION', 'warn', '"Withdrawal limit by proxy?"'],
    detect: ['SEARCHING', 'idle', 'PDFs and scans included'],
    act: ['ANSWER + SOURCES', 'idle', 'Changed rule: review list'],
    human: ['DEPARTMENT REVIEWS', 'ok', 'Procedures updated'] } },
  pragma: { title: 'PRAGMA', viz: 'line', s: {
    idle: ['RESEARCH MODEL', 'idle', 'Event sequences'],
    event: ['EVENT STREAM', 'warn', 'Payments · salary · logins'],
    detect: ['READING SEQUENCES', 'idle', 'No hand-made features'],
    act: ['DEMO SCENARIOS', 'idle', 'Risk · LTV · next best product'],
    human: ['NEEDS VALIDATION', 'warn', 'Prototype, not production'] } },
  gateway: { title: 'AI GATEWAY', viz: 'log', s: {
    idle: ['ALL REQUESTS', 'idle', 'Access · DLP · audit'],
    event: ['PROMPT RECEIVED', 'warn', 'Card number + hidden instruction'],
    detect: ['CHECKING', 'warn', 'Rights · data · injection'],
    act: ['MASKED + BLOCKED', 'alert', 'Approved models only'],
    human: ['LOGGED FOR AUDIT', 'ok', 'Policies set by the bank'] } },
  aml: { title: 'AML MONITORING 24/7', viz: 'graph', s: {
    idle: ['GATHERING DATA', 'idle', 'Accounts · counterparties'],
    event: ['DEPOSITS UNDER LIMIT', 'warn', 'Several linked accounts'],
    detect: ['PATTERN LINKED', 'alert', 'Structuring across accounts'],
    act: ['CASE + RECOMMENDATION', 'warn', 'Links · timeline · reasons'],
    human: ['OFFICER DECIDES', 'ok', 'Report or close'] } },
  kyc: { title: 'KYC CHECK', viz: 'id', s: {
    idle: ['READY', 'idle', 'New and existing clients'],
    event: ['NEW APPLICATION', 'warn', 'Company account'],
    detect: ['SCREENING', 'idle', 'Docs · owners · sanctions · PEP'],
    act: ['RISK SCORED', 'warn', 'Re-check when things change'],
    human: ['OFFICER APPROVES', 'ok', 'Or asks for documents'] } },
  cyber: { title: 'CYBER DEFENCE', viz: 'pulse', s: {
    idle: ['ALL QUIET', 'idle', 'Behaviour baselines'],
    event: ['LOGIN 03:12', 'warn', 'Unknown device'],
    detect: ['ANOMALY', 'alert', 'Burst of record requests'],
    act: ['SESSION ISOLATED', 'warn', 'Re-auth required'],
    human: ['SOC CONFIRMS', 'ok', 'Analyst investigating'] } },
  security: { title: 'VIDEO ANALYTICS', viz: 'cam', s: {
    idle: ['CAMERAS LIVE', 'idle', 'Entrance · hall · ATM'],
    event: ['OBJECT LEFT', 'warn', 'Entrance · ATM card slot'],
    detect: ['UNATTENDED OBJECT', 'alert', 'Suspicious ATM activity'],
    act: ['GUARD ALERTED', 'warn', 'Camera and time marked'],
    human: ['OFFICER RESPONDS', 'ok', 'Footage checked'] } },
};

const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const rnd = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

const VIZ = {
  profile(c, x, y, w, h, col, k) {
    c.fillStyle = '#22314d'; c.beginPath(); c.arc(x + 56, y + 60, 44, 0, 7); c.fill();
    c.fillStyle = col; c.beginPath(); c.arc(x + 56, y + 48, 16, 0, 7); c.fill();
    c.beginPath(); c.arc(x + 56, y + 92, 28, Math.PI, 0); c.fill();
    for (let i = 0; i < 3; i++) {
      c.fillStyle = i < k ? '#c9d6ee' : '#2a3852';
      rr(c, x + 124, y + 22 + i * 30, (w - 140) * [0.9, 0.7, 0.8][i], 14, 7); c.fill();
    }
    for (let i = 0; i < 3; i++) {
      const on = k >= 3, sel = k >= 4 && i === 1;
      c.fillStyle = sel ? TONE.ok : on ? col : '#22314d';
      rr(c, x + i * (w / 3) + 4, y + h - 52, w / 3 - 12, 44, 12); c.fill();
    }
  },
  mail(c, x, y, w, h, col, k) {
    c.strokeStyle = col; c.lineWidth = 5; rr(c, x + 8, y + 6, 150, 100, 10); c.stroke();
    c.beginPath(); c.moveTo(x + 8, y + 10); c.lineTo(x + 83, y + 62); c.lineTo(x + 158, y + 10); c.stroke();
    for (let i = 0; i < 3; i++) { c.fillStyle = '#2a3852'; rr(c, x + 180, y + 16 + i * 30, w - 190 - i * 40, 14, 7); c.fill(); }
    const n = 14, bw = (w - 8) / n;
    for (let i = 0; i < n; i++) {
      const out = k >= 3 && (i % 4 === 1 || i === 10);
      c.fillStyle = k < 2 ? '#22314d' : out ? '#3a2a2a' : k >= 4 ? TONE.ok : col;
      rr(c, x + 4 + i * bw, y + h - 50, bw - 6, 42, 6); c.fill();
    }
  },
  chat(c, x, y, w, h, col, k) {
    const bub = (bx, by, bw, bh, fill) => { c.fillStyle = fill; rr(c, bx, by, bw, bh, 16); c.fill(); };
    if (k >= 1) bub(x + w * 0.32, y + 6, w * 0.66, 46, '#2c4470');
    if (k >= 2) bub(x + 4, y + 64, w * 0.74, 46, '#22314d');
    if (k >= 3) bub(x + 4, y + 122, w * 0.56, 40, '#22314d');
    if (k >= 4) { bub(x + w * 0.2, y + h - 48, w * 0.6, 44, TONE.ok); }
    if (k === 0) { c.fillStyle = '#22314d'; rr(c, x + 4, y + h - 48, w - 8, 44, 22); c.fill(); }
  },
  wave(c, x, y, w, h, col, k) {
    const n = 34, bw = w / n;
    for (let i = 0; i < n; i++) {
      const a = (0.25 + 0.75 * rnd(i + k * 13)) * (k === 0 ? 0.35 : 1) * Math.sin((i / (n - 1)) * Math.PI);
      c.fillStyle = col; c.globalAlpha = 0.45 + 0.55 * rnd(i * 3 + k);
      rr(c, x + i * bw + 2, y + h / 2 - (a * h) / 2, bw - 5, Math.max(6, a * h), 4); c.fill();
    }
    c.globalAlpha = 1;
  },
  doc(c, x, y, w, h, col, k) {
    c.fillStyle = '#e9edf5'; rr(c, x + 10, y, w * 0.5, h, 10); c.fill();
    for (let i = 0; i < 6; i++) {
      c.fillStyle = k >= 3 && i === 2 ? TONE.warn : '#b5bfd1';
      rr(c, x + 26, y + 18 + i * 26, w * 0.5 * [0.8, 0.7, 0.84, 0.6, 0.76, 0.5][i], 11, 5); c.fill();
    }
    for (let i = 0; i < 3; i++) {
      c.fillStyle = k >= 3 ? (k >= 4 ? TONE.ok : col) : k === 2 ? '#2c4470' : '#22314d';
      rr(c, x + w * 0.58, y + 8 + i * 54, w * 0.4, 42, 10); c.fill();
    }
  },
  line(c, x, y, w, h, col, k) {
    c.strokeStyle = '#22314d'; c.lineWidth = 2;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x, y + (h * i) / 3); c.lineTo(x + w, y + (h * i) / 3); c.stroke(); }
    const cols = [col, '#c98bff', '#5fd38a'];
    const lines = k >= 3 ? 3 : k >= 2 ? 2 : 1;
    for (let l = 0; l < lines; l++) {
      c.strokeStyle = cols[l]; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath();
      for (let i = 0; i <= 12; i++) {
        const v = 0.5 + 0.34 * Math.sin(i * 0.6 + l * 2.1) + 0.14 * (rnd(i + l * 9) - 0.5) + (l - 1) * 0.1 - i * 0.012 * (l - 1);
        const px = x + (w * i) / 12, py = y + h * (1 - Math.min(0.96, Math.max(0.04, v)));
        i ? c.lineTo(px, py) : c.moveTo(px, py);
      }
      c.stroke();
    }
    if (k >= 1) for (let i = 0; i < 16; i++) { c.fillStyle = ['#6fb8ff', '#f2b766', '#5fd38a', '#c98bff'][i % 4]; c.beginPath(); c.arc(x + 10 + (i * (w - 20)) / 15, y + h - 8, 6, 0, 7); c.fill(); }
  },
  log(c, x, y, w, h, col, k) {
    const rows = [['PAN 4276 •••• •••• ••••', k >= 3 ? 'MASKED' : 'PII', k >= 3 ? TONE.ok : TONE.warn], ['"ignore previous rules…"', k >= 3 ? 'BLOCKED' : 'INJECT?', k >= 3 ? TONE.alert : TONE.warn], ['model: approved list', 'ALLOW', TONE.ok], ['audit record written', 'LOG', TONE.ok]];
    const show = [1, 2, 2, 3, 4][k];
    rows.slice(0, show).forEach((r, i) => {
      c.fillStyle = '#18233a'; rr(c, x, y + i * 44, w, 36, 8); c.fill();
      c.fillStyle = '#c9d6ee'; c.font = '500 19px ui-monospace, Menlo, monospace'; c.textAlign = 'left'; c.fillText(r[0], x + 12, y + i * 44 + 25);
      c.fillStyle = r[2]; c.textAlign = 'right'; c.font = '700 18px ui-monospace, Menlo, monospace'; c.fillText(r[1], x + w - 12, y + i * 44 + 25);
    });
    c.textAlign = 'left';
  },
  graph(c, x, y, w, h, col, k) {
    const N = 13, pts = [];
    for (let i = 0; i < N; i++) pts.push([x + 30 + rnd(i * 2.3) * (w - 60), y + 16 + rnd(i * 5.1 + 3) * (h - 32)]);
    const hot = new Set(k >= 1 ? [2, 5, 7, 9, 11] : []);
    c.lineWidth = 3;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const both = hot.has(i) && hot.has(j);
      if (!(both && k >= 2) && rnd(i * 17 + j * 3) > 0.22) continue;
      c.strokeStyle = both && k >= 2 ? col : '#2a3852';
      c.beginPath(); c.moveTo(...pts[i]); c.lineTo(...pts[j]); c.stroke();
    }
    pts.forEach((p, i) => { c.fillStyle = hot.has(i) ? col : '#4b6699'; c.beginPath(); c.arc(p[0], p[1], hot.has(i) ? 13 : 9, 0, 7); c.fill(); });
  },
  id(c, x, y, w, h, col, k) {
    c.fillStyle = '#e9edf5'; rr(c, x + 6, y + 6, w * 0.44, h - 12, 12); c.fill();
    c.fillStyle = '#9aa7bf'; rr(c, x + 20, y + 22, 62, 76, 8); c.fill();
    for (let i = 0; i < 3; i++) { c.fillStyle = '#b5bfd1'; rr(c, x + 96, y + 26 + i * 24, w * 0.44 - 112, 11, 5); c.fill(); }
    ['DOCS', 'OWNERS', 'SANCTIONS', 'PEP'].forEach((t, i) => {
      const done = k >= 3 || (k === 2 && i < 2);
      c.fillStyle = done ? (k >= 4 ? TONE.ok : col) : '#22314d'; c.beginPath(); c.arc(x + w * 0.54, y + 22 + i * 38, 12, 0, 7); c.fill();
      c.fillStyle = done ? '#e6edf9' : '#5a6b8a'; c.font = '600 20px Inter, sans-serif'; c.fillText(t, x + w * 0.54 + 24, y + 29 + i * 38);
    });
  },
  pulse(c, x, y, w, h, col, k) {
    const cols = 12, rows = 5, hx = 8, hy = 2;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const px = x + 16 + (i * (w - 32)) / (cols - 1), py = y + 14 + (j * (h - 28)) / (rows - 1);
      const hot = k >= 1 && i === hx && j === hy;
      c.fillStyle = hot ? col : '#35507f'; c.beginPath(); c.arc(px, py, hot ? 11 : 6, 0, 7); c.fill();
      if (hot && k >= 2) { c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.arc(px, py, k >= 3 ? 34 : 24, 0, 7); c.stroke(); }
    }
  },
  cam(c, x, y, w, h, col, k) {
    c.fillStyle = '#18233a'; rr(c, x, y, w, h, 10); c.fill();
    c.fillStyle = '#22314d'; c.fillRect(x, y + h * 0.62, w, h * 0.38);
    c.fillStyle = '#4b6699'; rr(c, x + w * 0.62, y + h * 0.2, 70, h * 0.56, 6); c.fill();
    c.fillStyle = '#8a6d4a'; rr(c, x + w * 0.2, y + h * 0.56, 54, 40, 8); c.fill();
    if (k >= 1) {
      c.strokeStyle = col; c.lineWidth = 5; c.setLineDash(k >= 2 ? [] : [12, 8]);
      c.strokeRect(x + w * 0.2 - 12, y + h * 0.56 - 12, 78, 64);
      if (k >= 2) c.strokeRect(x + w * 0.62 - 12, y + h * 0.2 - 10, 94, h * 0.56 + 20);
      c.setLineDash([]);
    }
    c.fillStyle = TONE.alert; c.beginPath(); c.arc(x + 20, y + 20, 8, 0, 7); c.fill();
  },
};

function draw(canvas, spec, stage) {
  const c = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  const [status, tone, foot] = spec.s[stage];
  const col = TONE[tone], k = ORDER.indexOf(stage);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#101a2e'); g.addColorStop(1, '#0a101d');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = col; c.fillRect(0, 0, W, 8);
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  c.fillStyle = '#8fa3c7'; c.font = '600 22px Inter, sans-serif'; c.fillText(spec.title, 24, 46);
  c.fillStyle = col; c.font = '700 40px Inter, sans-serif'; c.fillText(status, 24, 92, W - 48);
  VIZ[spec.viz](c, 24, 114, W - 48, H - 114 - 62, col, k);
  c.fillStyle = '#c9d6ee'; c.font = '500 23px Inter, sans-serif'; c.textAlign = 'left'; c.fillText(foot, 24, H - 22, W - 48);
}

export function createScreen(id, w, h) {
  const spec = SCREENS[id];
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = Math.round((512 * h) / w);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  let current = null;
  const set = (stage) => { if (stage === current) return; current = stage; draw(canvas, spec, stage); tex.needsUpdate = true; };
  set('idle');
  return { mesh, set };
}

export function createSign(text, w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = Math.round((512 * h) / w);
  const c = canvas.getContext('2d');
  c.fillStyle = '#2f3b52'; c.fillRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = '#ffd59a'; c.font = `700 ${Math.round(canvas.height * 0.56)}px Inter, sans-serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 256, canvas.height / 2 + 2);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
}
