import { useEffect, useMemo, useRef, useState } from 'react';
import {
  TextField,
  Select,
  Combobox,
  DateRangePicker,
  DataTable,
  Badge,
  Menu,
  Button,
  Toggle,
  Drawer,
  Dialog,
  Stepper,
  Textarea,
  Progress,
  Avatar,
  Glyph,
  toast,
  type DataTableColumn,
  type DataTableSort,
  type DateRange
} from '@sheikh566/gallium';
import {
  batches as allBatches,
  alloys,
  alloyHint,
  statusLabel,
  statusTone,
  vessels,
  fmtC,
  fmtKg,
  TODAY,
  YESTERDAY,
  type Alloy,
  type Batch,
  type BatchStatus
} from '../data';
import { fetchBatches, hasFilters, matchBatches, queryBatches, type BatchPage, type BatchQuery } from '../api';
import { IconDots, IconSearch } from '../icons';
import { NewBatchDialog } from '../NewBatchDialog';

const PAGE = 10;
const statuses: BatchStatus[] = ['pouring', 'cooling', 'sealed', 'held', 'discarded'];
const anyDate: DateRange = { start: null, end: null };
const shortDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

const datePresets = [
  { label: 'Today', value: { start: TODAY, end: TODAY } },
  { label: 'Yesterday', value: { start: YESTERDAY, end: YESTERDAY } },
  { label: 'Last 2 days', value: { start: YESTERDAY, end: TODAY } },
  { label: 'Last 7 days', value: { start: '2026-12-01', end: TODAY } }
];

function useNarrow() {
  const q = '(max-width: 720px)';
  const [narrow, setNarrow] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const m = matchMedia(q);
    const on = () => setNarrow(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return narrow;
}
interface TableState {
  q: string;
  vessel: string;
  status: string[];
  alloy: string[];
  dates: DateRange;
  sort: DataTableSort | null;
  page: number;
}
const defaultSort: DataTableSort = { key: 'started', direction: 'desc' };
const sortKeys = ['id', 'vessel', 'status', 'alloy', 'operator', 'massKg', 'tempC', 'started'];
const isoDate = /^\d{4}-\d{2}-\d{2}$/;

const onBatches = () => location.hash.slice(1).split('?')[0] === 'batches';

function readUrl(): TableState {
  const i = location.hash.indexOf('?');
  const p = new URLSearchParams(i < 0 ? '' : location.hash.slice(i + 1));
  const pick = (k: string, allowed: readonly string[]) => p.getAll(k).filter((v) => allowed.includes(v));
  const [key, dir] = (p.get('sort') ?? '').split(':');
  const sort: DataTableSort | null =
    p.get('sort') === 'none' ? null : sortKeys.includes(key) && (dir === 'asc' || dir === 'desc') ? { key, direction: dir } : defaultSort;
  const vessel = p.get('vessel') ?? '';
  const from = p.get('from') ?? '';
  const to = p.get('to') ?? '';
  return {
    q: p.get('q') ?? '',
    vessel: vessels.some((v) => v.id === vessel) ? vessel : 'all',
    status: pick('status', statuses),
    alloy: pick('alloy', alloys),
    dates: isoDate.test(from) && isoDate.test(to) && from <= to ? { start: from, end: to } : anyDate,
    sort,
    page: Math.max(1, Number.parseInt(p.get('page') ?? '', 10) || 1)
  };
}

function toHash(s: TableState) {
  const p = new URLSearchParams();
  if (s.q) p.set('q', s.q);
  if (s.vessel !== 'all') p.set('vessel', s.vessel);
  s.status.forEach((v) => p.append('status', v));
  s.alloy.forEach((v) => p.append('alloy', v));
  if (s.dates.start && s.dates.end) { p.set('from', s.dates.start); p.set('to', s.dates.end); }
  if (s.sort?.key !== defaultSort.key || s.sort?.direction !== defaultSort.direction) {
    p.set('sort', s.sort ? `${s.sort.key}:${s.sort.direction}` : 'none');
  }
  if (s.page > 1) p.set('page', String(s.page));
  const qs = p.toString();
  return `#batches${qs ? `?${qs}` : ''}`;
}

function failingFetch(signal: AbortSignal, latency = 700) {
  return new Promise<never>((_, reject) => {
    const t = setTimeout(() => reject(new Error('The batch service did not answer (503 Service Unavailable).')), latency);
    signal.addEventListener('abort', () => {
      clearTimeout(t);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

const stepIndex: Record<Exclude<BatchStatus, 'discarded'>, number> = { pouring: 0, cooling: 1, held: 2, sealed: 4 };
const stages = (b: Batch) => [
  { label: 'Poured', description: `${b.started} · ${b.vessel}` },
  { label: 'Cooling', description: 'Below 25 °C before demoulding' },
  { label: 'Assay', description: 'Sample to quality' },
  { label: 'Sealed', description: 'Argon-flushed, labelled' }
];

export function Batches({ onQueryChange }: { onQueryChange: (q: string) => void }) {
  const [rows, setRows] = useState<Batch[]>(allBatches);
  const [initial] = useState(readUrl);
  const [query, setQuery] = useState(initial.q);
  const [vessel, setVessel] = useState(initial.vessel);
  const [status, setStatus] = useState<string[]>(initial.status);
  const [alloy, setAlloy] = useState<string[]>(initial.alloy);
  const [dates, setDates] = useState<DateRange>(initial.dates);
  const [sort, setSort] = useState<DataTableSort | null>(initial.sort);
  const [page, setPage] = useState(initial.page);
  const [selected, setSelected] = useState<string[]>([]);
  const [server, setServer] = useState(false);
  const [remote, setRemote] = useState<BatchPage | null>(null);
  const [fetching, setFetching] = useState(false);
  const [outage, setOutage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [confirm, setConfirm] = useState<string[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const detail = rows.find((b) => b.id === detailId) ?? null;
  const narrow = useNarrow();
  const tableRef = useRef<HTMLDivElement>(null);

  const replaceNext = useRef(true);
  const hash = toHash({ q: query, vessel, status, alloy, dates, sort, page });
  useEffect(() => { onQueryChange(query); }, [query, onQueryChange]);
  useEffect(() => {
    const onPop = () => {
      if (!onBatches()) return;
      const s = readUrl();
      replaceNext.current = true;
      setQuery(s.q);
      setVessel(s.vessel);
      setStatus(s.status);
      setAlloy(s.alloy);
      setDates(s.dates);
      setSort(s.sort);
      setPage(s.page);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  useEffect(() => {
    const replace = replaceNext.current;
    replaceNext.current = false;
    if (location.hash === hash || !onBatches()) return;
    if (replace) history.replaceState(null, '', hash);
    else history.pushState(null, '', hash);
  }, [hash]);
  useEffect(() => { replaceNext.current = false; });

  function openDetail(id: string) { setDetailId(id); setDetailOpen(true); }
  function askDiscard(ids: string[]) { setConfirm(ids); setConfirmOpen(true); }

  const filters = useMemo(
    () => ({
      search: query,
      vessels: vessel === 'all' ? [] : [vessel],
      statuses: status as BatchStatus[],
      alloys: alloy as Alloy[],
      dates
    }),
    [query, vessel, status, alloy, dates]
  );
  const request: BatchQuery = useMemo(() => ({ ...filters, sort, page, pageSize: PAGE }), [filters, sort, page]);
  const filtered = hasFilters(filters);

  const local = useMemo(() => queryBatches(rows, request), [rows, request]);
  useEffect(() => {
    if (!server) { setRemote(null); setFetching(false); setError(null); return; }
    const ctrl = new AbortController();
    setFetching(true);
    setError(null);
    (outage ? failingFetch(ctrl.signal) : fetchBatches(rows, request, { signal: ctrl.signal }))
      .then((r) => { setRemote(r); setFetching(false); })
      .catch((e: unknown) => {
        if ((e as Error).name === 'AbortError') return;
        setFetching(false);
        setError((e as Error).message || 'The request failed.');
      });
    return () => ctrl.abort();
  }, [server, outage, attempt, rows, request]);

  function retry() {
    setOutage(false);
    setAttempt((n) => n + 1);
  }

  const failed = server && error != null;
  const result = server ? (failed ? null : remote) : local;
  const loading = server && !failed && (fetching || !remote);
  const pageCount = result?.pageCount ?? 1;
  const current = Math.min(page, pageCount);
  const total = result?.total ?? 0;

  const matchingIds = useMemo(() => new Set(matchBatches(rows, filters).map((b) => b.id)), [rows, filters]);
  useEffect(() => {
    setSelected((s) => {
      const kept = s.filter((id) => matchingIds.has(id));
      return kept.length === s.length ? s : kept;
    });
  }, [matchingIds]);
  useEffect(() => {
    if (result && !loading && page > result.pageCount) {
      replaceNext.current = true;
      setPage(result.pageCount);
    }
  }, [result, loading, page]);

  const chosen = rows.filter((b) => selected.includes(b.id));
  const sealable = chosen.filter((b) => b.status !== 'sealed' && b.status !== 'discarded').map((b) => b.id);
  const discardable = chosen.filter((b) => b.status !== 'discarded').map((b) => b.id);

  function filter<T>(set: (v: T) => void) {
    return (v: T) => { set(v); setPage(1); };
  }
  function search(q: string) {
    replaceNext.current = true;
    setQuery(q);
    setPage(1);
  }
  function resetFilters() {
    setQuery('');
    setVessel('all');
    setStatus([]);
    setAlloy([]);
    setDates(anyDate);
    setPage(1);
  }

  function setStatusOf(ids: string[], next: BatchStatus) {
    const before = new Map(rows.filter((b) => ids.includes(b.id)).map((b) => [b.id, { status: b.status, progress: b.progress }]));
    setRows((rs) => rs.map((b) => (ids.includes(b.id) ? { ...b, status: next, progress: next === 'sealed' ? 100 : b.progress } : b)));
    setSelected([]);
    const what = ids.length === 1 ? ids[0] : `${ids.length} batches`;
    const verb = next === 'sealed' ? 'Sealed' : 'Discarded';
    toast.success(`${verb} ${what}`, {
      action: { label: 'Undo', onClick: () => setRows((rs) => rs.map((b) => (before.has(b.id) ? { ...b, ...before.get(b.id)! } : b))) }
    });
  }

  async function copyId(id: string) {
    try {
      await navigator.clipboard.writeText(id);
      toast(`Copied ${id}`);
    } catch {
      toast.error('Could not copy to the clipboard');
    }
  }

  const columns: DataTableColumn<Batch>[] = [
    {
      key: 'id',
      header: 'Batch',
      sortable: true,
      accessor: (b) => <button type="button" className="link-btn text-data" onClick={() => openDetail(b.id)}>{b.id}</button>
    },
    { key: 'vessel', header: 'Vessel', sortable: true },
    { key: 'status', header: 'Status', sortable: true, accessor: (b) => <Badge tone={statusTone[b.status]}>{statusLabel[b.status]}</Badge> },
    { key: 'alloy', header: 'Alloy', sortable: true, accessor: (b) => <span className="nowrap">{b.alloy}</span> },
    {
      key: 'operator',
      header: 'Operator',
      sortable: true,
      accessor: (b) => (
        <span className="who">
          <Avatar alt="" name={b.operator} size={24} />
          {b.operator}
        </span>
      )
    },
    { key: 'massKg', header: 'Mass', sortable: true, align: 'end', accessor: (b) => <span className="text-data">{fmtKg(b.massKg)}</span> },
    { key: 'tempC', header: 'Temp', sortable: true, align: 'end', accessor: (b) => <span className="text-data">{fmtC(b.tempC)}</span> },
    {
      key: 'started',
      header: 'Started',
      sortable: true,
      align: 'end',
      accessor: (b) => (
        <span className="text-data nowrap">
          {b.date !== TODAY && <span className="muted">{shortDate.format(new Date(`${b.date}T00:00:00Z`))} </span>}
          {b.started}
        </span>
      )
    },
    {
      key: 'actions',
      header: <span className="sr-only">Actions</span>,
      headerLabel: 'Actions',
      pinned: 'end',
      width: 56,
      align: 'end',
      accessor: (b) => (
        <Menu
          aria-label={`Actions for ${b.id}`}
          align="end"
          trigger={<Button variant="quiet" shape="circle" size="sm" aria-label={`Actions for ${b.id}`}><IconDots /></Button>}
          items={[
            { label: 'Open details', onSelect: () => openDetail(b.id) },
            { label: 'Seal batch', disabled: b.status === 'sealed' || b.status === 'discarded', onSelect: () => setStatusOf([b.id], 'sealed') },
            { label: 'Copy batch id', onSelect: () => copyId(b.id) },
            { separator: true },
            { label: 'Discard batch', tone: 'rust', disabled: b.status === 'discarded', onSelect: () => askDiscard([b.id]) }
          ]}
        />
      )
    }
  ];

  const from = (current - 1) * PAGE + 1;
  const summary = failed
    ? 'Not loaded'
    : loading
      ? 'Loading batches…'
      : total === 0
        ? 'No results'
        : `${from}–${Math.min(current * PAGE, total)} of ${total}`;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="text-title">Batches</h1>
          <p className="text-body muted" role="status">
            {failed ? 'Batches could not be loaded' : loading && !remote ? 'Loading batches' : `${total} of ${rows.length} batches`} · today and yesterday
          </p>
        </div>
        <div className="page-actions">
          <Toggle checked={server} onChange={(on) => { setServer(on); setOutage(false); }}>Server data</Toggle>
          {server && <Toggle checked={outage} onChange={setOutage}>Simulate outage</Toggle>}
          <NewBatchDialog />
        </div>
      </div>

      <DataTable
        ref={tableRef}
        className="batch-table"
        caption="Batches"
        hideCaption
        stickyHeader
        columns={columns}
        data={result?.items ?? []}
        getRowId={(b) => b.id}
        sort={sort}
        onSortChange={(next) => { setSort(next); setPage(1); }}
        manualSort
        selectable
        selectedIds={selected}
        onSelectionChange={setSelected}
        rowLabel={(b) => `Select ${b.id}`}
        loading={loading}
        loadingRows={PAGE}
        toolbar={
          <div className="filters">
            <TextField
              label="Search"
              className="filter-search"
              prefix={<IconSearch />}
              placeholder="Batch, vessel or operator"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <Select
              label="Vessel"
              className="filter-vessel"
              value={vessel}
              onChange={filter(setVessel)}
              options={[{ value: 'all', label: 'All vessels' }, ...vessels.map((v) => ({ value: v.id, label: `${v.id} ${v.name}` }))]}
            />
            <Combobox
              label="Status"
              className="filter-status"
              multiple
              clearable
              placeholder="Any status"
              values={status}
              onValuesChange={filter(setStatus)}
              options={statuses.map((s) => ({ value: s, label: statusLabel[s] }))}
            />
            <Combobox
              label="Alloy"
              className="filter-alloy"
              multiple
              clearable
              placeholder="Any alloy"
              values={alloy}
              onValuesChange={filter(setAlloy)}
              options={alloys.map((a) => ({ value: a, label: a, hint: alloyHint[a] }))}
            />
            <DateRangePicker
              label="Started"
              className="filter-dates"
              placeholder="Any date"
              value={dates}
              onChange={filter((r: DateRange) => setDates(r.start && r.end ? r : anyDate))}
              presets={datePresets}
              max={TODAY}
              weekStartsOn={1}
              locale="en-GB"
            />
            {filtered && <Button variant="quiet" size="sm" className="filter-reset" onClick={resetFilters}>Reset filters</Button>}
          </div>
        }
        bulkActions={(ids, clear) => (
          <div className="bulk" role="region" aria-label="Selection">
            <span className="text-body-strong">{ids.length} selected</span>
            <Button size="sm" disabled={sealable.length === 0} onClick={() => setStatusOf(sealable, 'sealed')}>
              {sealable.length > 0 && sealable.length < ids.length ? `Seal ${sealable.length} ${sealable.length === 1 ? 'batch' : 'batches'}` : 'Seal batches'}
            </Button>
            <Button size="sm" variant="quiet" disabled={discardable.length === 0} onClick={() => askDiscard(discardable)}>Discard</Button>
            <Button size="sm" variant="quiet" onClick={clear}>Clear</Button>
          </div>
        )}
        emptyState={
          failed ? (
            <div className="empty" role="alert">
              <Glyph shape="drop" size={56} />
              <span className="text-body-strong">Could not load batches</span>
              <span>{error}</span>
              <Button variant="quiet" size="sm" onClick={retry}>Retry</Button>
            </div>
          ) : (
            <div className="empty">
              <Glyph shape="drop" size={56} />
              <span>{filtered ? 'No batches match these filters.' : 'No batches yet. Start a pour to open one.'}</span>
              {filtered && <Button variant="quiet" size="sm" onClick={resetFilters}>Reset filters</Button>}
            </div>
          )
        }
        pagination={{ page: current, pageCount, onPageChange: setPage, summary }}
      />

      <Drawer
        open={detailOpen && detail != null}
        onOpenChange={setDetailOpen}
        onClosed={() => setDetailId(null)}
        title={detail ? <>Batch <span className="nowrap">{detail.id}</span></> : 'Batch'}
        description={detail ? `${fmtKg(detail.massKg)} of ${detail.alloy} from ${detail.vessel}, started ${detail.started}.` : undefined}
        size={narrow ? undefined : 440}
        side={narrow ? 'bottom' : 'end'}
        actions={(close) =>
          detail && (
            <>
              <Button variant="quiet" onClick={close}>Close</Button>
              <Button
                disabled={detail.status === 'sealed' || detail.status === 'discarded'}
                onClick={() => { setStatusOf([detail.id], 'sealed'); close(); }}
              >
                Seal batch
              </Button>
            </>
          )
        }
      >
        {detail && (
          <div className="detail">
            <div className="detail-badges">
              <Badge tone={statusTone[detail.status]}>{statusLabel[detail.status]}</Badge>
              <span className="text-caption muted">Purity {detail.purity.toFixed(3)} %</span>
            </div>
            <Stepper
              aria-label="Batch stages"
              orientation="vertical"
              current={detail.status === 'discarded' ? 2 : stepIndex[detail.status]}
              steps={
                detail.status === 'discarded'
                  ? [stages(detail)[0], { label: 'Discarded', description: 'Metal returned to the reservoir' }]
                  : stages(detail)
              }
            />
            {detail.progress < 100 && <Progress className="detail-progress" label="Pour progress" value={detail.progress} format={(v) => `${Math.round(v)} %`} />}
            <dl className="kv">
              <div><dt>Operator</dt><dd>{detail.operator}</dd></div>
              <div><dt>Alloy</dt><dd>{detail.alloy}</dd></div>
              <div><dt>Mass</dt><dd className="text-data">{fmtKg(detail.massKg)}</dd></div>
              <div><dt>Pour temperature</dt><dd className="text-data">{fmtC(detail.tempC)}</dd></div>
              <div><dt>Purity</dt><dd className="text-data">{detail.purity.toFixed(3)} %</dd></div>
            </dl>
            <Textarea className="detail-notes" label="Shift notes" rows={3} autoResize placeholder="Visible to the next shift" />
          </div>
        )}
      </Drawer>

      <Dialog
        role="alertdialog"
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        onClosed={() => {
          if (!document.activeElement || document.activeElement === document.body) {
            tableRef.current?.querySelector<HTMLInputElement>('thead input[type="checkbox"]')?.focus();
          }
        }}
        title={confirm.length === 1 ? `Discard batch ${confirm[0]}?` : `Discard ${confirm.length} batches?`}
        description="The metal returns to the reservoir for remelting. The batch record is kept."
        actions={(close) => (
          <>
            <Button variant="quiet" onClick={close}>Keep</Button>
            <Button onClick={() => { setStatusOf(confirm, 'discarded'); close(); }}>Discard</Button>
          </>
        )}
      />
    </div>
  );
}
