import { useEffect, useState } from 'react';
import { Card, Badge, Toggle, Slider, Progress, Skeleton, Spinner, Button, toast } from '@sheikh566/gallium';
import { vessels as initial, fmtC, type Vessel } from '../data';

const stateBadge: Record<Vessel['state'], { tone: 'neutral' | 'patina' | 'brass' | 'rust'; label: string }> = {
  running: { tone: 'patina', label: 'Running' },
  idle: { tone: 'neutral', label: 'Idle' },
  warning: { tone: 'brass', label: 'Above range' },
  fault: { tone: 'rust', label: 'Sensor fault' }
};

function VesselCard({ v, onChange }: { v: Vessel; onChange: (v: Vessel) => void }) {
  const badge = stateBadge[v.state];
  return (
    <Card
      className="vessel"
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
            <span className="text-caption muted">Reconnecting</span>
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
          onChange({ ...v, heating: on, state: on ? (v.state === 'idle' ? 'running' : v.state) : v.state === 'running' ? 'idle' : v.state });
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
              <Card key={v.id} className="vessel">
                <Skeleton width="50%" height={20} />
                <Skeleton lines={2} />
                <Skeleton variant="rect" height={64} />
                <Skeleton width="40%" />
              </Card>
            ))
          : items.map((v) => (
              <VesselCard key={v.id} v={v} onChange={(n) => setItems((xs) => xs.map((x) => (x.id === n.id ? n : x)))} />
            ))}
      </div>
    </div>
  );
}
