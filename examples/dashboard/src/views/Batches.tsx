import { useMemo, useState } from 'react';
import {
  TextField,
  Select,
  ToggleGroup,
  Checkbox,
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
  toast
} from '@sheikh566/gallium';
import { batches as allBatches, statusLabel, statusTone, vessels, fmtC, fmtKg, type Batch, type BatchStatus } from '../data';
import { IconDots, IconSearch } from '../icons';
import { NewBatchDialog } from '../NewBatchDialog';

const PAGE = 10;
const stepIndex: Record<BatchStatus, number> = { pouring: 0, cooling: 1, held: 2, sealed: 4, discarded: 1 };

export function Batches({ query, onQueryChange }: { query: string; onQueryChange: (q: string) => void }) {
  const [rows, setRows] = useState<Batch[]>(allBatches);
  const [vessel, setVessel] = useState('all');
  const [status, setStatus] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [detail, setDetail] = useState<Batch | null>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);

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

  function toggle(id: string, on: boolean) {
    setSelected((s) => {
      const n = new Set(s);
      if (on) n.add(id);
      else n.delete(id);
      return n;
    });
  }

  function setStatusOf(ids: string[], next: BatchStatus) {
    const before = rows;
    setRows((rs) => rs.map((b) => (ids.includes(b.id) ? { ...b, status: next, progress: 100 } : b)));
    setSelected(new Set());
    const what = ids.length === 1 ? ids[0] : `${ids.length} batches`;
    const verb = next === 'sealed' ? 'Sealed' : 'Discarded';
    toast.success(`${verb} ${what}`, { action: { label: 'Undo', onClick: () => setRows(before) } });
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="text-title">Batches</h1>
          <p className="text-body muted">{filtered.length} of {rows.length} batches · today and yesterday</p>
        </div>
        <div className="page-actions">
          <NewBatchDialog triggerLabel="New batch" />
        </div>
      </div>

      <div className="filters">
        <TextField
          label="Search"
          className="filter-search"
          prefix={<IconSearch />}
          placeholder="Batch, vessel or operator"
          value={query}
          onChange={(e) => { onQueryChange(e.target.value); setPage(1); }}
        />
        <Select
          label="Vessel"
          size="sm"
          className="filter-vessel"
          value={vessel}
          onChange={(v) => { setVessel(v); setPage(1); }}
          options={[{ value: 'all', label: 'All vessels' }, ...vessels.map((v) => ({ value: v.id, label: `${v.id} ${v.name}` }))]}
        />
        <div className="filter-status">
          <span className="text-label" id="status-filter-label">Status</span>
          <ToggleGroup
            aria-label="Status"
            size="sm"
            value={status}
            onChange={(v) => { setStatus(v); setPage(1); }}
            options={(['pouring', 'cooling', 'sealed', 'held', 'discarded'] as BatchStatus[]).map((s) => ({ value: s, label: statusLabel[s] }))}
          />
        </div>
      </div>

      {selected.size > 0 && (
        <div className="bulkbar" role="region" aria-label="Selection">
          <span className="text-body-strong">{selected.size} selected</span>
          <Button size="sm" onClick={() => setStatusOf([...selected], 'sealed')}>Seal batches</Button>
          <Button size="sm" variant="quiet" onClick={() => setConfirm([...selected])}>Discard</Button>
          <Button size="sm" variant="quiet" onClick={() => setSelected(new Set())}>Clear</Button>
        </div>
      )}

      <div className="table-card">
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
              <th scope="col"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr><td colSpan={9} className="empty">No batches match these filters.</td></tr>
            )}
            {visible.map((b) => (
              <tr key={b.id} data-selected={selected.has(b.id) || undefined}>
                <td className="col-check">
                  <Checkbox aria-label={`Select ${b.id}`} checked={selected.has(b.id)} onChange={(on) => toggle(b.id, on)} />
                </td>
                <td>
                  <button className="link-btn text-data" onClick={() => setDetail(b)}>{b.id}</button>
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
                      { label: 'Open details', onSelect: () => setDetail(b) },
                      { label: 'Seal batch', disabled: b.status === 'sealed' || b.status === 'discarded', onSelect: () => setStatusOf([b.id], 'sealed') },
                      { label: 'Copy batch id', hint: '⌘C', onSelect: () => { navigator.clipboard?.writeText(b.id); toast(`Copied ${b.id}`); } },
                      { separator: true },
                      { label: 'Discard batch', tone: 'rust', disabled: b.status === 'discarded', onSelect: () => setConfirm([b.id]) }
                    ]}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="table-foot">
          <span className="text-caption muted">
            {filtered.length === 0 ? 'No results' : `${(current - 1) * PAGE + 1}–${Math.min(current * PAGE, filtered.length)} of ${filtered.length}`}
          </span>
          <Pagination count={pages} page={current} onChange={setPage} />
        </div>
      </div>

      <Drawer
        open={detail != null}
        onOpenChange={(o) => { if (!o) setDetail(null); }}
        title={detail ? `Batch ${detail.id}` : 'Batch'}
        description={detail ? `${fmtKg(detail.massKg)} from ${detail.vessel}, started ${detail.started}.` : undefined}
        size={440}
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
              orientation="vertical"
              current={stepIndex[detail.status]}
              steps={[
                { label: 'Poured', description: `${detail.started} · ${detail.vessel}` },
                { label: 'Cooling', description: 'Below 25 °C before demoulding' },
                { label: 'Assay', description: 'Sample to quality' },
                { label: 'Sealed', description: 'Argon-flushed, labelled' }
              ]}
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
        open={confirm != null}
        onOpenChange={(o) => { if (!o) setConfirm(null); }}
        title={confirm && confirm.length === 1 ? `Discard batch ${confirm[0]}?` : `Discard ${confirm?.length ?? 0} batches?`}
        description="The metal returns to the reservoir for remelting. The batch record is kept."
        actions={(close) => (
          <>
            <Button variant="quiet" onClick={close}>Keep</Button>
            <Button onClick={() => { if (confirm) setStatusOf(confirm, 'discarded'); close(); }}>Discard</Button>
          </>
        )}
      />
    </div>
  );
}
