// Pure data: where each product lives in the bank. No three.js here, so the
// tests can import it. rect = [x0, z0, x1, z1] in metres. The camera sits at
// +x +z, so the north (z0) and west (x0) walls are the tall back walls.

export const BUILDING = { x0: -10, z0: -7, x1: 10, z1: 7 };
export const ENTRANCE = { x0: -1.7, x1: 0.5 }; // gap in the south wall

export const ZONES = [
  { id: 'cyber', rect: [-10, -7, -5.5, -1] },
  { id: 'gateway', rect: [-5.5, -7, -2.5, -1] },
  { id: 'aml', rect: [-2.5, -7, 3, -1] },
  { id: 'pragma', rect: [3, -7, 10, -1] },
  { id: 'docs', rect: [-10, -1, -6.5, 7] },
  { id: 'voice', rect: [-6.5, -1, -2.5, 3] },
  { id: 'marketing', rect: [-6.5, 3, -2.5, 7] },
  { id: 'mobile', rect: [-2.5, -1, 1.2, 3] },
  { id: 'kyc', rect: [1.2, 3.6, 4.5, 7] },
  { id: 'copilot', rect: [4.5, -1, 10, 3] },
  { id: 'fraud', rect: [4.5, 3, 10, 7] },
  { id: 'security', rect: [5.2, 7.5, 9.6, 10.3], outdoor: true },
];

export const STAGES = ['event', 'detect', 'act', 'human'];

export const zoneCenter = (z) => [(z.rect[0] + z.rect[2]) / 2, (z.rect[1] + z.rect[3]) / 2];
