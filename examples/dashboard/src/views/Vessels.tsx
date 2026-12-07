import { useEffect, useState } from 'react';
import { Card, Badge, Toggle, Slider, Progress, Skeleton, Spinner, Button, toast } from '@sheikh566/gallium';
import { vessels as initial, fmtC, type Vessel } from '../data';

type Condition = 'running' | 'idle' | 'above' | 'below' | 'fault';
const conditionBadge: Record<Condition, { tone: 'neutral' | 'patina' | 'brass' | 'rust'; label: string }> = {
  running: { tone: 'patina', label: 'In range' },
  idle: { tone: 'neutral', label: 'Idle' },
  above: { tone: 'brass', label: 'Above range' },
  below: { tone: 'brass', label: 'Below range' },
  fault: { tone: 'rust', label: 'Sensor fault' }
};
/** How far a reading may stray from its target before the vessel is out of range, in °C. */
const TOLERANCE = 0.5;

// Read from the reading and the target, so moving the target slider updates the badge and the accent.
function condition(v: Vessel): Condition {
  if (v.state === 'fault') return 'fault';
  if (!v.heating) return 'idle';
  if (v.tempC > v.targetC + TOLERANCE) return 'above';
  if (v.tempC < v.targetC - TOLERANCE) return 'below';
  return 'running';
}

function VesselCard({ v, onChange }: { v: Vessel; onChange: (v: Vessel) => void }) {
  const c = condition(v);
  const badge = conditionBadge[c];
  return (
    <Card
      className="vessel"
      headingLevel={2}
      accent={c === 'above' || c === 'below'}
      title={v.name}
      description={`${v.id} · ${v.capacityKg} kg capacity`}
      actions={
        v.state === 'fault' ? (
          <Button size="sm" variant="quiet" onClick={() => toast('Sensor reset requested for ' + v.id)}>Reset sensor</Button>
        ) : (
          <Button size="sm" variant="quiet" onClick={() => toast(`Opened log for ${v.id}`)}>Open log</Button>
        )
      }
    >
      <div className="vessel-top">
        <Badge tone={badge.tone}>{badge.label}</Badge>
        {v.state === 'fault' ? (
          <span className="vessel-wait">
            <Spinner size={24} label="Reconnecting sensor" />
            <span className="text-caption muted" aria-hidden="true">Reconnecting</span>
          </span>
        ) : (
          <span className="text-data-lg">{fmtC(v.tempC)}</span>
        )}
      </div>
      <Progress
        label="Fill level"
        value={v.fillKg}
        max={v.capacityKg}
        format={(x) => `${x.toFixed(1)} of ${v.capacityKg} kg`}
      />
      <Slider
        label="Target temperature"
        min={25}
        max={36}
        step={0.5}
        value={v.targetC}
        disabled={v.state === 'fault'}
        format={(x) => `${x.toFixed(1)} °C`}
        onChange={(x) => onChange({ ...v, targetC: x })}
        onChangeEnd={(x) => toast.success(`${v.id} target set to ${x.toFixed(1)} °C`, { id: `target-${v.id}` })}
      />
      <Toggle
        checked={v.heating}
        disabled={v.state === 'fault'}
        onChange={(on) => {
          onChange({ ...v, heating: on });
          toast(`${v.id} heating ${on ? 'on' : 'off'}`, { id: `heat-${v.id}` });
        }}
      >
        Heating
      </Toggle>
    </Card>
  );
}

export function Vessels() {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState(initial);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 900);
    return () => clearTimeout(t);
  }, []);

  const totalFill = items.reduce((s, v) => s + v.fillKg, 0);
  const totalCap = items.reduce((s, v) => s + v.capacityKg, 0);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="text-title">Vessels</h1>
          <p className="text-body muted">
            {items.length} vessels · <span className="text-data">{totalFill.toFixed(1)} of {totalCap} kg</span> held
          </p>
        </div>
      </div>

      <div className="vessel-grid" aria-busy={loading}>
        {loading
          ? items.map((v) => (
              // The same rows at the same heights as a loaded card, so nothing moves when the data arrives.
              <Card key={v.id} className="vessel" actions={<Skeleton variant="rect" width={88} height={34} />}>
                <div className="vessel-skel-head">
                  <Skeleton width="45%" height={20} />
                  <Skeleton width="60%" />
                </div>
                <div className="vessel-top">
                  <Skeleton variant="rect" width={96} height={24} />
                  <Skeleton variant="rect" width={64} height={24} />
                </div>
                <Skeleton variant="rect" height={42} />
                <Skeleton variant="rect" height={54} />
                <div className="vessel-skel-toggle"><Skeleton variant="rect" width={128} height={28} /></div>
              </Card>
            ))
          : items.map((v) => (
              <VesselCard key={v.id} v={v} onChange={(n) => setItems((xs) => xs.map((x) => (x.id === n.id ? n : x)))} />
            ))}
      </div>
    </div>
  );
}
