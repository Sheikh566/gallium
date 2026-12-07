import type { DataTableSort, DateRange } from '@sheikh566/gallium';
import { statusLabel, type Alloy, type Batch, type BatchStatus } from './data';

export interface BatchFilters {
  search: string;
  vessels: string[];
  statuses: BatchStatus[];
  alloys: Alloy[];
  dates: DateRange;
}

export interface BatchQuery extends BatchFilters {
  sort: DataTableSort | null;
  page: number;
  pageSize: number;
}

export interface BatchPage {
  items: Batch[];
  total: number;
  page: number;
  pageCount: number;
}

export const noFilters: BatchFilters = { search: '', vessels: [], statuses: [], alloys: [], dates: { start: null, end: null } };

export function hasFilters(f: BatchFilters) {
  return f.search.trim() !== '' || f.vessels.length > 0 || f.statuses.length > 0 || f.alloys.length > 0 || f.dates.start != null;
}

export function matchBatches(rows: Batch[], f: BatchFilters): Batch[] {
  const q = f.search.trim().toLowerCase();
  const { start, end } = f.dates;
  return rows.filter(
    (b) =>
      (f.vessels.length === 0 || f.vessels.includes(b.vessel)) &&
      (f.statuses.length === 0 || f.statuses.includes(b.status)) &&
      (f.alloys.length === 0 || f.alloys.includes(b.alloy)) &&
      (!start || b.date >= start) &&
      (!end || b.date <= end) &&
      (!q || b.id.toLowerCase().includes(q) || b.operator.toLowerCase().includes(q) || b.vessel.toLowerCase().includes(q))
  );
}

const sortValue: Record<string, (b: Batch) => string | number> = {
  id: (b) => b.id,
  vessel: (b) => b.vessel,
  status: (b) => statusLabel[b.status],
  alloy: (b) => b.alloy,
  operator: (b) => b.operator,
  massKg: (b) => b.massKg,
  tempC: (b) => b.tempC,
  started: (b) => `${b.date} ${b.started}`
};

export function sortBatches(rows: Batch[], sort: DataTableSort | null): Batch[] {
  const get = sort && sortValue[sort.key];
  if (!sort || !get) return rows;
  const dir = sort.direction === 'desc' ? -1 : 1;
  return rows
    .map((b, i) => ({ b, i }))
    .sort((x, y) => {
      const a = get(x.b);
      const c = get(y.b);
      const d = typeof a === 'number' && typeof c === 'number' ? a - c : String(a).localeCompare(String(c), undefined, { numeric: true });
      return d * dir || x.i - y.i;
    })
    .map((x) => x.b);
}

export function queryBatches(rows: Batch[], q: BatchQuery): BatchPage {
  const all = sortBatches(matchBatches(rows, q), q.sort);
  const pageCount = Math.max(1, Math.ceil(all.length / q.pageSize));
  const page = Math.min(Math.max(1, q.page), pageCount);
  return { items: all.slice((page - 1) * q.pageSize, page * q.pageSize), total: all.length, page, pageCount };
}

export function fetchBatches(rows: Batch[], q: BatchQuery, { latency = 700, signal }: { latency?: number; signal?: AbortSignal } = {}) {
  return new Promise<BatchPage>((resolve, reject) => {
    const t = setTimeout(() => resolve(queryBatches(rows, q)), latency);
    signal?.addEventListener('abort', () => {
      clearTimeout(t);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}
