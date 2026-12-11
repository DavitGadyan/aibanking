// 24px stroke icons, drawn for this page.
const PATHS = {
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c0-3.3 3.6-6 8-6s8 2.7 8 6',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  phone: 'M8 2h8a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2',
  alert: 'M12 3 2 20h20L12 3zM12 10v4M12 17h.01',
  headset: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14a2 2 0 0 1 2-2h1v6H6a2 2 0 0 1-2-2v-2zM20 14a2 2 0 0 0-2-2h-1v6h1a2 2 0 0 0 2-2v-2zM18 18v1a2 2 0 0 1-2 2h-3',
  doc: 'M6 2h8l4 4v16H6zM14 2v4h4M9 12h6M9 16h6',
  chart: 'M3 3v18h18M7 15l4-5 3 3 5-7',
  gate: 'M4 21V10a8 8 0 0 1 16 0v11M2 21h20M9 21v-7a3 3 0 0 1 6 0v7',
  network: 'M12 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM19 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 6v5M12 11l-5.6 5.4M12 11l5.6 5.4M7 18h10',
  idcard: 'M3 5h18v14H3zM8.5 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5.5 16c.4-1.5 1.5-2 3-2s2.6.5 3 2M14 9h4M14 13h4',
  shield: 'M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5l-8-3zM9 12l2 2 4-4',
  camera: 'M3 8l11-3 2 5-11 3zM16 7.5l4 1-1 3-2.4-.8M7 12.5V17H4v3M7 17h6',
  replay: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
  close: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  pause: 'M9 5v14M15 5v14',
  play: 'M8 5l11 7-11 7z',
  home: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  bank: 'M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18',
};

export function icon(name, size = 18, stroke = 1.7) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${PATHS[name] || PATHS.bank}"/></svg>`;
}
