import { useEffect, useMemo, useRef, useState } from 'react';
import {
  TextField,
  Select,
  ToggleGroup,
  Checkbox,
  Field,
  Badge,
  Menu,
  Button,
  Pagination,
  Drawer,
  Dialog,
  Stepper,
  Textarea,
  Progress,
  Avatar,
  Glyph,
  toast,
  ScrollArea
} from '@sheikh566/gallium';
import { batches as allBatches, statusLabel, statusTone, vessels, fmtC, fmtKg, type Batch, type BatchStatus } from '../data';
import { IconDots, IconSearch } from '../icons';
import { NewBatchDialog } from '../NewBatchDialog';

const PAGE = 10;

// The Drawer docs suggest a bottom sheet on phones.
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
const stepIndex: Record<Exclude<BatchStatus, 'discarded'>, number> = { pouring: 0, cooling: 1, held: 2, sealed: 4 };
const stages = (b: Batch) => [
  { label: 'Poured', description: `${b.started} · ${b.vessel}` },
  { label: 'Cooling', description: 'Below 25 °C before demoulding' },
  { label: 'Assay', description: 'Sample to quality' },
  { label: 'Sealed', description: 'Argon-flushed, labelled' }
];

export function Batches({ query, onQueryChange }: { query: string; onQueryChange: (q: string) => void }) {
  const [rows, setRows] = useState<Batch[]>(allBatches);
  const [vessel, setVessel] = useState('all');
  const [status, setStatus] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  // The open flags are separate from the content, so a Drawer or Dialog keeps its text while it closes.
  const [detailId, setDetailId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [confirm, setConfirm] = useState<string[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const detail = rows.find((b) => b.id === detailId) ?? null;
  const narrow = useNarrow();
  const tableRef = useRef<HTMLDivElement>(null);

  function openDetail(id: string) { setDetailId(id); setDetailOpen(true); }
  function askDiscard(ids: string[]) { setConfirm(ids); setConfirmOpen(true); }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (b) =>
        (vessel === 'all' || b.vessel === vessel) &&
        (status.length === 0 || status.includes(b.status)) &&
        (!q || b.id.toLowerCase().includes(q) || b.operator.toLowerCase().includes(q) || b.vessel.toLowerCase().includes(q))
    );
  }, [rows, query, vessel, status]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * PAGE, current * PAGE);
  const visibleSelected = visible.filter((b) => selected.has(b.id)).length;
  // Bulk actions skip the batches they don't apply to, as the row menu does.
  const chosen = rows.filter((b) => selected.has(b.id));
  const sealable = chosen.filter((b) => b.status !== 'sealed' && b.status !== 'discarded').map((b) => b.id);
  const discardable = chosen.filter((b) => b.status !== 'discarded').map((b) => b.id);

  // A selection only covers rows the filters show, so a bulk action never reaches a hidden batch.
  useEffect(() => {
    setSelected((s) => {
      const shown = new Set(filtered.map((b) => b.id));
      const kept = [...s].filter((id) => shown.has(id));
      return kept.length === s.size ? s : new Set(kept);
    });
  }, [filtered]);
  // The search can also change from the top bar: start again from the first page.
  useEffect(() => { setPage(1); }, [query]);

  function toggle(id: string, on: boolean) {
    setSelected((s) => {
      const n = new Set(s);
      if (on) n.add(id);
      else n.delete(id);
      return n;
    });
  }

  function setStatusOf(ids: string[], next: BatchStatus) {
    // Undo restores only these batches, so it does not revert later changes to others.
    const before = new Map(rows.filter((b) => ids.includes(b.id)).map((b) => [b.id, { status: b.status, progress: b.progress }]));
    setRows((rs) => rs.map((b) => (ids.includes(b.id) ? { ...b, status: next, progress: next === 'sealed' ? 100 : b.progress } : b)));
    setSelected(new Set());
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

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="text-title">Batches</h1>
          <p className="text-body muted" role="status">{filtered.length} of {rows.length} batches · today and yesterday</p>
        </div>
        <div className="page-actions">
          <NewBatchDialog />
        </div>
      </div>

      <div className="filters">
        <TextField
          label="Search"
          className="filter-search"
          prefix={<IconSearch />}
          placeholder="Batch, vessel or operator"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
        />
        <Select
          label="Vessel"
          className="filter-vessel"
          value={vessel}
          onChange={(v) => { setVessel(v); setPage(1); }}
          options={[{ value: 'all', label: 'All vessels' }, ...vessels.map((v) => ({ value: v.id, label: `${v.id} ${v.name}` }))]}
        />
        <Field label="Status" className="filter-status">
          <ToggleGroup
            aria-label="Status"
            value={status}
            onChange={(v) => { setStatus(v); setPage(1); }}
            options={(['pouring', 'cooling', 'sealed', 'held', 'discarded'] as BatchStatus[]).map((s) => ({ value: s, label: statusLabel[s] }))}
          />
        </Field>
      </div>

      <div className="table-card" ref={tableRef}>
        <ScrollArea className="table-scroll" scrollbars="horizontal">
        <table className="table table-rows">
          <thead>
            <tr>
              <th scope="col" className="col-check">
                <Checkbox
                  aria-label="Select all on this page"
                  checked={visible.length > 0 && visibleSelected === visible.length}
                  indeterminate={visibleSelected > 0 && visibleSelected < visible.length}
                  onChange={(on) => visible.forEach((b) => toggle(b.id, on))}
                />
              </th>
              <th scope="col">Batch</th>
              <th scope="col">Vessel</th>
              <th scope="col">Status</th>
              <th scope="col">Operator</th>
              <th scope="col" className="num">Mass</th>
              <th scope="col" className="num">Temp</th>
              <th scope="col" className="num">Started</th>
              <th scope="col" className="col-actions"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr>
                <td colSpan={9} className="empty">
                  <Glyph shape="drop" size={56} />
                  <span>No batches match these filters.</span>
                </td>
              </tr>
            )}
            {visible.map((b) => (
              <tr key={b.id} data-selected={selected.has(b.id) || undefined}>
                <td className="col-check">
                  <Checkbox aria-label={`Select ${b.id}`} checked={selected.has(b.id)} onChange={(on) => toggle(b.id, on)} />
                </td>
                <td>
                  <button type="button" className="link-btn text-data" onClick={() => openDetail(b.id)}>{b.id}</button>
                </td>
                <td>{b.vessel}</td>
                <td><Badge tone={statusTone[b.status]}>{statusLabel[b.status]}</Badge></td>
                <td>
                  <span className="who">
                    <Avatar alt="" name={b.operator} size={24} />
                    {b.operator}
                  </span>
                </td>
                <td className="num text-data">{fmtKg(b.massKg)}</td>
                <td className="num text-data">{fmtC(b.tempC)}</td>
                <td className="num text-data">{b.started}</td>
                <td className="col-actions">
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
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </ScrollArea>
        <div className="table-foot">
          <span className="text-caption muted">
            {filtered.length === 0 ? 'No results' : `${(current - 1) * PAGE + 1}–${Math.min(current * PAGE, filtered.length)} of ${filtered.length}`}
          </span>
          <Pagination count={pages} page={current} onChange={setPage} />
        </div>
      </div>

      {/* Below the table and sticky to the bottom of the screen, so selecting a row never moves the table. */}
      {selected.size > 0 && (
        <div className="bulkbar" role="region" aria-label="Selection">
          <span className="text-body-strong">{selected.size} selected</span>
          <div className="bulkbar-actions">
            <Button size="sm" disabled={sealable.length === 0} onClick={() => setStatusOf(sealable, 'sealed')}>
              {sealable.length > 0 && sealable.length < selected.size ? `Seal ${sealable.length} ${sealable.length === 1 ? 'batch' : 'batches'}` : 'Seal batches'}
            </Button>
            <Button size="sm" variant="quiet" disabled={discardable.length === 0} onClick={() => askDiscard(discardable)}>Discard</Button>
            <Button size="sm" variant="quiet" onClick={() => setSelected(new Set())}>Clear</Button>
          </div>
        </div>
      )}

      <Drawer
        open={detailOpen && detail != null}
        onOpenChange={setDetailOpen}
        onClosed={() => setDetailId(null)}
        title={detail ? <>Batch <span className="nowrap">{detail.id}</span></> : 'Batch'}
        description={detail ? `${fmtKg(detail.massKg)} from ${detail.vessel}, started ${detail.started}.` : undefined}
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
            {detail.progress < 100 && <Progress label="Pour progress" value={detail.progress} format={(v) => `${Math.round(v)} %`} />}
            <dl className="kv">
              <div><dt>Operator</dt><dd>{detail.operator}</dd></div>
              <div><dt>Mass</dt><dd className="text-data">{fmtKg(detail.massKg)}</dd></div>
              <div><dt>Pour temperature</dt><dd className="text-data">{fmtC(detail.tempC)}</dd></div>
              <div><dt>Purity</dt><dd className="text-data">{detail.purity.toFixed(3)} %</dd></div>
            </dl>
            <Textarea label="Shift notes" rows={3} autoResize placeholder="Visible to the next shift" />
          </div>
        )}
      </Drawer>

      <Dialog
        role="alertdialog"
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        // A bulk discard removes the bar that opened this dialog: focus goes to the select-all box instead of the page.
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
