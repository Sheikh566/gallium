import { useId, useRef, useState } from 'react';
import { Dialog, Button, TextField, Select, NumberInput, Slider, Textarea, Checkbox, toast } from '@sheikh566/gallium';
import { vessels } from './data';
import { IconPlus } from './icons';

export function NewBatchDialog({
  triggerLabel = 'Start pour',
  open: openProp,
  onOpenChange
}: {
  triggerLabel?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [openState, setOpenState] = useState(false);
  const controlled = openProp !== undefined;
  const open = controlled ? openProp : openState;
  const setOpen = (v: boolean) => { if (!controlled) setOpenState(v); onOpenChange?.(v); };
  const formId = `new-batch-${useId().replace(/[^\w-]/g, '')}`;
  const [vessel, setVessel] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [formKey, setFormKey] = useState(0);
  const vesselRef = useRef<HTMLButtonElement>(null);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (!data.get('vessel')) {
      setError('Choose a vessel to pour from');
      vesselRef.current?.focus();
      return;
    }
    const id = String(data.get('batch'));
    setOpen(false);
    toast.promise(new Promise((r) => setTimeout(r, 1400)), {
      loading: `Opening ${id}`,
      success: `Pour started: ${id}, ${data.get('mass')} kg`,
      error: 'Could not start the pour'
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      onClosed={() => { setError(undefined); setVessel(''); setFormKey((k) => k + 1); }}
      trigger={controlled ? undefined : <Button iconStart={<IconPlus />}>{triggerLabel}</Button>}
      surface="matte"
      size="lg"
      title="Start a pour"
      description="Opens a new batch and starts filling moulds from the chosen vessel."
      actions={(close) => (
        <>
          <Button variant="quiet" onClick={close}>Cancel</Button>
          <Button type="submit" form={formId}>Start pour</Button>
        </>
      )}
    >
      <form key={formKey} id={formId} className="form-grid" onSubmit={submit}>
        <TextField label="Batch" name="batch" defaultValue="Ga-2026-047" hint="Assigned automatically" readOnly />
        <Select
          ref={vesselRef}
          label="Vessel"
          name="vessel"
          placeholder="Choose a vessel"
          value={vessel}
          onChange={(v) => { setVessel(v); setError(undefined); }}
          error={error}
          options={vessels.map((v) => ({
            value: v.id,
            label: `${v.id} ${v.name}`,
            hint: `${v.fillKg.toFixed(1)} kg`,
            disabled: v.state === 'fault'
          }))}
        />
        <NumberInput
          label="Mass"
          name="mass"
          defaultValue={2.4}
          min={0.2}
          max={6}
          step={0.1}
          format={{ style: 'unit', unit: 'kilogram', minimumFractionDigits: 1 }}
          hint="0.2 to 6 kg per batch"
        />
        <Slider
          label="Pour temperature"
          name="temp"
          min={29}
          max={34}
          step={0.1}
          defaultValue={30.5}
          format={(v) => `${v.toFixed(1)} °C`}
          marks={[{ value: 29.8, label: 'Melt' }, { value: 32, label: '32' }]}
        />
        <Textarea className="span-2" label="Notes" name="notes" rows={2} autoResize maxLength={200} showCount placeholder="Mould set, alloy additions, anything the next shift should know" />
        <Checkbox className="span-2" name="assay" defaultChecked>Send a sample for assay</Checkbox>
      </form>
    </Dialog>
  );
}
