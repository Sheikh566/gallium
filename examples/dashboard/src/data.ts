// Mock data for a gallium foundry. Deterministic, so the dashboard looks the same on every load.

export type BatchStatus = 'pouring' | 'cooling' | 'sealed' | 'held' | 'discarded';

export interface Batch {
  id: string;
  vessel: string;
  massKg: number;
  tempC: number;
  status: BatchStatus;
  progress: number; // 0–100
  operator: string;
  started: string; // HH:MM
  purity: number; // %
}

export interface Vessel {
  id: string;
  name: string;
  capacityKg: number;
  fillKg: number;
  tempC: number;
  targetC: number;
  heating: boolean;
  state: 'running' | 'idle' | 'warning' | 'fault';
}

export interface Operator {
  name: string;
  role: string;
  status: 'online' | 'away' | 'busy' | 'offline';
}

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

export const operators: Operator[] = [
  { name: 'Amara Okafor', role: 'Shift lead', status: 'online' },
  { name: 'Jonas Weber', role: 'Pour operator', status: 'busy' },
  { name: 'Mei Tanaka', role: 'Metallurgist', status: 'online' },
  { name: 'Diego Ruiz', role: 'Pour operator', status: 'away' },
  { name: 'Priya Nair', role: 'Quality', status: 'offline' }
];

export const vessels: Vessel[] = [
  { id: 'V-01', name: 'Crucible 1', capacityKg: 12, fillKg: 9.6, tempC: 31.2, targetC: 31, heating: true, state: 'running' },
  { id: 'V-02', name: 'Crucible 2', capacityKg: 12, fillKg: 4.1, tempC: 30.4, targetC: 30.5, heating: true, state: 'running' },
  { id: 'V-03', name: 'Ladle 3', capacityKg: 6, fillKg: 5.2, tempC: 29.9, targetC: 30, heating: true, state: 'running' },
  { id: 'V-04', name: 'Ladle 4', capacityKg: 6, fillKg: 3.8, tempC: 34.6, targetC: 31, heating: true, state: 'warning' },
  { id: 'V-05', name: 'Reservoir', capacityKg: 40, fillKg: 27.5, tempC: 28.1, targetC: 28, heating: false, state: 'idle' },
  { id: 'V-06', name: 'Mould line', capacityKg: 8, fillKg: 0, tempC: 22.4, targetC: 30, heating: false, state: 'fault' }
];

const statuses: BatchStatus[] = ['pouring', 'cooling', 'sealed', 'sealed', 'sealed', 'held', 'cooling', 'sealed', 'discarded'];

export const batches: Batch[] = (() => {
  const r = rng(31);
  const out: Batch[] = [];
  for (let i = 0; i < 46; i++) {
    const status = i < 3 ? (['pouring', 'pouring', 'cooling'] as BatchStatus[])[i] : statuses[Math.floor(r() * statuses.length)];
    const n = 46 - i;
    const hour = 23 - Math.floor(i / 2);
    const h = ((hour % 24) + 24) % 24;
    out.push({
      id: `Ga-2026-${String(n).padStart(3, '0')}`,
      vessel: vessels[Math.floor(r() * 4)].id,
      massKg: Math.round((1.2 + r() * 3.4) * 10) / 10,
      tempC: Math.round((29.4 + r() * 2.6 + (status === 'pouring' ? 1.2 : 0)) * 10) / 10,
      status,
      progress: status === 'pouring' ? Math.round(20 + r() * 60) : status === 'cooling' ? Math.round(70 + r() * 25) : 100,
      operator: operators[Math.floor(r() * 4)].name,
      started: `${String(h).padStart(2, '0')}:${r() > 0.5 ? '30' : '00'}`,
      purity: Math.round((99.9 + r() * 0.0999) * 1000) / 1000
    });
  }
  return out;
})();

/** Melt temperature for line 2, one reading per interval. */
export function temperatureSeries(range: '6h' | '24h' | '7d') {
  const points = range === '6h' ? 36 : range === '24h' ? 48 : 56;
  const stepMin = range === '6h' ? 10 : range === '24h' ? 30 : 180;
  const r = rng(range === '6h' ? 7 : range === '24h' ? 11 : 19);
  const now = new Date('2026-12-07T14:40:00');
  const out: { t: Date; v: number }[] = [];
  let v = 29.6;
  for (let i = points - 1; i >= 0; i--) {
    v += (r() - 0.5) * 0.35 + (29.9 - v) * 0.12;
    // A short excursion near the end, which the alert talks about.
    const spike = i > 2 && i < 7 ? (7 - i) * 0.22 : 0;
    out.push({ t: new Date(now.getTime() - i * stepMin * 60000), v: Math.round((v + spike) * 100) / 100 });
  }
  return out;
}

/** Kilograms poured per vessel, today. */
export const outputByVessel = [
  { label: 'V-01', value: 118.4 },
  { label: 'V-02', value: 96.2 },
  { label: 'V-03', value: 84.7 },
  { label: 'V-04', value: 61.3 },
  { label: 'V-05', value: 38.9 },
  { label: 'V-06', value: 12.5 }
];

/** 12 hourly points for the stat tile sparklines. */
export const sparks = {
  output: [22, 26, 25, 31, 34, 30, 36, 38, 35, 41, 39, 44],
  yield: [96.1, 96.4, 96.2, 96.9, 97.0, 96.8, 97.1, 97.3, 97.0, 97.2, 97.5, 97.4],
  energy: [61, 58, 60, 57, 55, 56, 54, 52, 53, 51, 50, 48]
};

export const activity = [
  { who: 'Jonas Weber', what: 'started pouring', target: 'Ga-2026-046', when: '14:32' },
  { who: 'System', what: 'flagged high temperature on', target: 'Ladle 4', when: '14:18' },
  { who: 'Mei Tanaka', what: 'approved purity for', target: 'Ga-2026-043', when: '13:55' },
  { who: 'Amara Okafor', what: 'sealed', target: 'Ga-2026-042', when: '13:20' },
  { who: 'Diego Ruiz', what: 'discarded', target: 'Ga-2026-039', when: '12:47' }
];

export const statusTone: Record<BatchStatus, 'neutral' | 'patina' | 'brass' | 'rust'> = {
  pouring: 'neutral',
  cooling: 'neutral',
  sealed: 'patina',
  held: 'brass',
  discarded: 'rust'
};

export const statusLabel: Record<BatchStatus, string> = {
  pouring: 'Pouring',
  cooling: 'Cooling',
  sealed: 'Sealed',
  held: 'Held',
  discarded: 'Discarded'
};

export const fmtC = (v: number) => `${v.toFixed(1)} °C`;
export const fmtKg = (v: number) => `${v.toFixed(1)} kg`;
