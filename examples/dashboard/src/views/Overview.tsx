import { useMemo, useState } from 'react';
import { Pool, Card, Alert, Button, Segmented, ScrollArea, Badge, Progress, Avatar, Tooltip, toast } from '@sheikh566/gallium';
import { LineChart, BarChart, Sparkline } from '../charts';
import { activity, batches, latestMelt, operators, outputByVessel, sparks, statusLabel, statusTone, temperatureSeries, fmtKg } from '../data';
import { IconArrowDown, IconArrowUp, IconChart, IconDownload, IconTable } from '../icons';
import { NewBatchDialog } from '../NewBatchDialog';

type Range = '6h' | '24h' | '7d';
const TARGET: [number, number] = [29.5, 31];

function StatTile({ label, value, delta, good, trend }: { label: string; value: string; delta: string; good: boolean; trend: number[] }) {
  const up = delta.startsWith('+');
  return (
    <Card className="stat">
      <div className="text-label">{label}</div>
      <div className="stat-row">
        <div className="stat-value">{value}</div>
        <Sparkline data={trend} />
      </div>
      <div className={`stat-delta ${good ? 'is-good' : 'is-bad'}`}>
        {up ? <IconArrowUp width={16} height={16} /> : <IconArrowDown width={16} height={16} />}
        <span className="text-data">{delta}</span>
        <span className="text-caption">vs yesterday<span className="sr-only">, {good ? 'better' : 'worse'}</span></span>
      </div>
    </Card>
  );
}

// One required choice, so a Segmented (a ToggleGroup could be released to nothing).
function ViewToggle({ value, onChange, label }: { value: 'chart' | 'table'; onChange: (v: 'chart' | 'table') => void; label: string }) {
  return (
    <Segmented
      size="sm"
      aria-label={`${label} view`}
      value={value}
      onChange={(v) => onChange(v as 'chart' | 'table')}
      options={[
        { value: 'chart', label: <><IconChart width={18} height={18} aria-hidden="true" /><span className="sr-only">Chart</span></> },
        { value: 'table', label: <><IconTable width={18} height={18} aria-hidden="true" /><span className="sr-only">Table</span></> }
      ]}
    />
  );
}

export function Overview({ onNavigate }: { onNavigate: (v: 'batches' | 'vessels') => void }) {
  const [range, setRange] = useState<Range>('24h');
  const [tempView, setTempView] = useState<'chart' | 'table'>('chart');
  const [outView, setOutView] = useState<'chart' | 'table'>('chart');
  const [alertOpen, setAlertOpen] = useState(true);
  const series = useMemo(() => temperatureSeries(range), [range]);
  const allActive = batches.filter((b) => b.status === 'pouring' || b.status === 'cooling');
  const active = allActive.slice(0, 4);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="text-title">Line 2 overview</h1>
          <p className="text-body muted">Monday 7 December · shift B · last reading 14:40</p>
        </div>
        <div className="page-actions">
          <Tooltip content="Download as CSV">
            <Button variant="quiet" iconStart={<IconDownload />} onClick={() => toast.success('Report saved: line-2-2026-12-07.csv')}>
              Export
            </Button>
          </Tooltip>
          <NewBatchDialog />
        </div>
      </div>

      {alertOpen && (
        <Alert
          role="status"
          tone="warning"
          title="Ladle 4 is above range"
          action={<Button variant="quiet" size="sm" onClick={() => onNavigate('vessels')}>Inspect vessel</Button>}
          onDismiss={() => setAlertOpen(false)}
        >
          34.6 °C against a 31.0 °C target since 14:18. Heating is still on.
        </Alert>
      )}

      <section className="hero-row" aria-label="Key figures">
        <div className="hero-pool">
          <Pool droplets={4} seed={7}>
            <div className="text-label">Melt temperature</div>
            <div className="text-display">{latestMelt.v.toFixed(1)} °C</div>
            <div className="text-data">target {TARGET[0].toFixed(1)} to {TARGET[1].toFixed(1)} °C</div>
          </Pool>
        </div>
        <div className="stats">
          <StatTile label="Poured today" value="412 kg" delta="+8.4 %" good trend={sparks.output} />
          <StatTile label="First-pass yield" value="97.4 %" delta="+0.6 pt" good trend={sparks.yield} />
          <StatTile label="Energy per kg" value="0.48 kWh" delta="−6.1 %" good trend={sparks.energy} />
        </div>
      </section>

      <section className="grid-2-1">
        <Card className="panel">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Melt temperature</h2>
              <p className="text-caption muted">Line 2 manifold, °C</p>
            </div>
            <div className="panel-tools">
              <Segmented
                aria-label="Time range"
                size="sm"
                options={[{ value: '6h', label: '6 h' }, { value: '24h', label: '24 h' }, { value: '7d', label: '7 d' }]}
                value={range}
                onChange={(v) => setRange(v as Range)}
              />
              <ViewToggle label="Melt temperature" value={tempView} onChange={setTempView} />
            </div>
          </div>
          <LineChart data={series} label="Melt temperature" unit="°C" band={TARGET} showTable={tempView === 'table'} longRange={range === '7d'} />
        </Card>

        <Card className="panel">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Output by vessel</h2>
              <p className="text-caption muted">Kilograms poured today</p>
            </div>
            <div className="panel-tools">
              <ViewToggle label="Output by vessel" value={outView} onChange={setOutView} />
            </div>
          </div>
          <BarChart data={outputByVessel} label="Output by vessel" unit="kg" showTable={outView === 'table'} />
        </Card>
      </section>

      <section className="grid-2-1">
        <Card className="panel">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">Active batches</h2>
              <p className="text-caption muted">{allActive.length} in progress</p>
            </div>
            <Button variant="quiet" size="sm" onClick={() => onNavigate('batches')}>View all</Button>
          </div>
          <ScrollArea className="table-scroll" scrollbars="horizontal">
          <table className="table table-active">
            <thead>
              <tr>
                <th scope="col">Batch</th>
                <th scope="col">Vessel</th>
                <th scope="col">Status</th>
                <th scope="col" className="col-progress">Progress</th>
                <th scope="col" className="num">Mass</th>
              </tr>
            </thead>
            <tbody>
              {active.map((b) => (
                <tr key={b.id}>
                  <td className="text-data">{b.id}</td>
                  <td>{b.vessel}</td>
                  <td><Badge tone={statusTone[b.status]}>{statusLabel[b.status]}</Badge></td>
                  <td className="col-progress">
                    <Progress value={b.progress} aria-label={`${b.id} progress`} format={(v) => `${Math.round(v)} %`} />
                  </td>
                  <td className="num text-data">{fmtKg(b.massKg)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </ScrollArea>
        </Card>

        <Card className="panel">
          <div className="panel-head">
            <h2 className="panel-title">On shift</h2>
            <span className="text-caption muted">{operators.filter((o) => o.status !== 'offline').length} of {operators.length}</span>
          </div>
          <ul className="people">
            {operators.map((o) => (
              <li key={o.name}>
                <Avatar alt="" name={o.name} size="sm" status={o.status} />
                <div>
                  <div className="text-body-strong">{o.name}</div>
                  <div className="text-caption muted">{o.role}</div>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <section>
        <Card className="panel">
          <div className="panel-head">
            <h2 className="panel-title">Activity</h2>
          </div>
          {/* type="auto": the bar shows whenever the feed overflows, so touch screens see that it scrolls. */}
          <ScrollArea className="feed-scroll" type="auto" aria-label="Activity, newest first">
            <ol className="feed">
              {activity.map((a, i) => (
                <li key={i}>
                  <span className="feed-time text-data">{a.when}</span>
                  <span className="text-body"><strong>{a.who}</strong> {a.what} <span className="text-data">{a.target}</span></span>
                </li>
              ))}
            </ol>
          </ScrollArea>
        </Card>
      </section>
    </div>
  );
}
