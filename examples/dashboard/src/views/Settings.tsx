import { useState } from 'react';
import {
  Tabs,
  TextField,
  Select,
  RadioGroup,
  NumberInput,
  Field,
  Slider,
  Checkbox,
  Accordion,
  Button,
  Avatar,
  Card,
  Segmented,
  toast
} from '@sheikh566/gallium';
import { operators } from '../data';

function useSave(what: string) {
  const [saving, setSaving] = useState(false);
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const done = new Promise((r) => setTimeout(r, 1200)).finally(() => setSaving(false));
    toast.promise(done, {
      loading: `Saving ${what}`,
      success: `${what[0].toUpperCase()}${what.slice(1)} saved`,
      error: 'Could not save'
    });
  }
  return { saving, onSubmit };
}

function Plant() {
  const { saving, onSubmit } = useSave('plant settings');
  return (
    <form className="settings-form" onSubmit={onSubmit}>
      <TextField label="Plant name" name="plant" defaultValue="Rotterdam Line 2" required />
      <Select
        label="Time zone"
        name="tz"
        defaultValue="Europe/Amsterdam"
        options={[
          { value: 'Europe/Amsterdam', label: 'Amsterdam', hint: 'UTC+1' },
          { value: 'Europe/London', label: 'London', hint: 'UTC+0' },
          { value: 'Asia/Karachi', label: 'Karachi', hint: 'UTC+5' },
          { value: 'America/Chicago', label: 'Chicago', hint: 'UTC−6' }
        ]}
      />
      <Field label="Temperature unit">
        <RadioGroup
          aria-label="Temperature unit"
          name="unit"
          defaultValue="c"
          direction="row"
          options={[
            { value: 'c', label: 'Celsius', hint: '29.8 °C' },
            { value: 'f', label: 'Fahrenheit', hint: '85.6 °F' }
          ]}
        />
      </Field>
      <NumberInput label="Shift length" name="shift" defaultValue={8} min={4} max={12} step={0.5} format={{ style: 'unit', unit: 'hour' }} />
      <div className="form-actions">
        <Button type="reset" variant="quiet" disabled={saving}>Reset</Button>
        <Button type="submit" loading={saving}>Save changes</Button>
      </div>
    </form>
  );
}

function Alerts() {
  const [enabled, setEnabled] = useState(true);
  const { saving, onSubmit } = useSave('alert rules');
  return (
    <form className="settings-form" onSubmit={onSubmit}>
      <Checkbox name="alerts" checked={enabled} onChange={setEnabled}>Send temperature alerts</Checkbox>
      <Slider
        label="Safe range"
        name="range"
        min={26}
        max={36}
        step={0.5}
        defaultValue={[29.5, 31]}
        disabled={!enabled}
        format={(v) => `${v.toFixed(1)} °C`}
        marks={[{ value: 26, label: '26' }, { value: 29.8, label: 'Melt' }, { value: 36, label: '36' }]}
        thumbLabels={['Low limit', 'High limit']}
      />
      <NumberInput label="Notify after" name="delay" hint="Ignore spikes shorter than this" defaultValue={3} min={0} max={30} format={{ style: 'unit', unit: 'minute' }} disabled={!enabled} />
      <fieldset className="checks" disabled={!enabled}>
        <legend className="text-label">Send alerts to</legend>
        <Checkbox name="ch" value="console" defaultChecked>This console</Checkbox>
        <Checkbox name="ch" value="email" defaultChecked>Email to shift lead</Checkbox>
        <Checkbox name="ch" value="sms">SMS to on-call</Checkbox>
      </fieldset>
      <Accordion
        headingLevel={2}
        type="multiple"
        items={[
          {
            value: 'esc',
            title: 'Escalation',
            content: <p className="text-body">If nobody acknowledges an alert within 10 minutes, it goes to the plant manager, then to the on-call engineer after 20.</p>
          },
          {
            value: 'quiet',
            title: 'Quiet hours',
            content: <p className="text-body">Between 22:00 and 06:00 only faults and readings above the high limit page anyone. Everything else waits for the morning summary.</p>
          }
        ]}
      />
      <div className="form-actions">
        <Button type="submit" loading={saving}>Save rules</Button>
      </div>
    </form>
  );
}

function Team() {
  return (
    <div className="settings-form">
      <ul className="team">
        {operators.map((o) => (
          <li key={o.name}>
            <Avatar alt="" name={o.name} status={o.status} />
            <div className="team-who">
              <div className="text-body-strong">{o.name}</div>
              <div className="text-caption muted">{o.status === 'offline' ? 'Off shift' : 'On shift'}</div>
            </div>
            <Select
              label={<span className="sr-only">Role for {o.name}</span>}
              size="sm"
              className="team-role"
              defaultValue={o.role}
              options={['Shift lead', 'Pour operator', 'Metallurgist', 'Quality']}
              onChange={(v) => toast.success(`${o.name} is now ${v.toLowerCase()}`)}
            />
          </li>
        ))}
      </ul>
      <form
        className="invite"
        onSubmit={(e) => {
          e.preventDefault();
          const email = new FormData(e.currentTarget).get('email');
          toast.success(`Invite sent to ${email}`);
          e.currentTarget.reset();
        }}
      >
        <TextField className="invite-email" label="Invite by email" name="email" type="email" placeholder="name@example.com" required />
        <Button type="submit" variant="quiet">Send invite</Button>
      </form>
    </div>
  );
}

export type SurfaceMode = 'metal' | 'flat';
export type Density = 'comfortable' | 'compact';

export interface DisplayPrefs {
  surfaceMode: SurfaceMode;
  onSurfaceModeChange: (mode: SurfaceMode) => void;
  density: Density;
  onDensityChange: (density: Density) => void;
}

function Display({ surfaceMode, onSurfaceModeChange, density, onDensityChange }: DisplayPrefs) {
  return (
    <div className="settings-form">
      <Field label="Surface mode" hint="Metal draws controls in liquid gallium with WebGL. Flat gives them a matte look and never starts WebGL.">
        <Segmented
          className="display-seg"
          aria-label="Surface mode"
          value={surfaceMode}
          onChange={(v) => onSurfaceModeChange(v as SurfaceMode)}
          options={[{ value: 'metal', label: 'Metal' }, { value: 'flat', label: 'Flat' }]}
        />
      </Field>
      <Field label="Density" hint="Compact fits more rows on a screen: shorter controls, table rows and card padding.">
        <Segmented
          className="display-seg"
          aria-label="Density"
          value={density}
          onChange={(v) => onDensityChange(v as Density)}
          options={[{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }]}
        />
      </Field>
      <p className="text-caption muted">Saved on this device. The command palette (Ctrl K or ⌘ K) switches both too.</p>
    </div>
  );
}

export function Settings(prefs: DisplayPrefs) {
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="text-title">Settings</h1>
          <p className="text-body muted">Line 2 configuration. Changes apply from the next reading.</p>
        </div>
      </div>
      <Card className="panel settings-card">
        <Tabs
          aria-label="Settings sections"
          keepMounted
          tabs={[
            { value: 'plant', label: 'Plant', content: <Plant /> },
            { value: 'alerts', label: 'Alerts', content: <Alerts /> },
            { value: 'team', label: 'Team', content: <Team /> },
            { value: 'display', label: 'Display', content: <Display {...prefs} /> }
          ]}
        />
      </Card>
    </div>
  );
}
