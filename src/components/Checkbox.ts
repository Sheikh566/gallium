import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, useForkRef, useFormReset } from '../renderer/hooks';
import { Spring, addRipple, ripplesAlive } from '../renderer/spring';
import { cx, nextSeed, omit } from '../renderer/util';
import type { CheckboxProps } from '../types';

const R = React;

// The check mark is a thread of gallium that pours along its stroke (A to B, then B to C) and drains back on uncheck.
/** A native checkbox under a check mark that pours along its stroke. */
export const Checkbox = R.forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(p, ref) {
  const ctrl = p.checked !== undefined;
  const st = R.useState(!!p.defaultChecked);
  const on = ctrl ? !!p.checked : st[0];
  const ind = !!p.indeterminate;
  const host = R.useRef<HTMLSpanElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), inp = R.useRef<HTMLInputElement>(null), pr = useLatest(p);
  const M = useConst(() => {
    const M: any = {
      bleed: 10, on, ind, rip: [], seed: (nextSeed() * 4.1) % 67,
      prog: new Spring(on || ind ? 1 : 0, 150, 0.7), swell: new Spring(1, 300, 0.28),
      floorEl: () => host.current,
      step: (dt: number, now: number) => { const a = M.prog.step(dt), b = M.swell.step(dt), c = ripplesAlive(M.rip, now); return a || b || c; },
      scene: (w: number, hh: number, B: number) => {
        const q = pr.current, k = Math.max(0, Math.min(1, M.prog.x)), s = w / 24, r = 2.9 * s, ht = 1.05 * M.swell.x;
        const base: any = { k: 1.6 * s, ripples: M.rip, seed: M.seed, center: [B + w / 2, B + hh / 2], shadow: 0.5, small: true, alpha: q.disabled ? 0.45 : 1 };
        if (k < 0.01) { base.prims = []; return base; }
        if (M.ind) {
          const half = 6 * s * k;
          base.prims = [[1, B + 12 * s - half, B + 12 * s, B + 12 * s + half, B + 12 * s, r, ht, r, 0, 0, 0, 0]];
          return base;
        }
        const A = [6.4 * s, 12.6 * s], P = [10.2 * s, 16.4 * s], C = [17.8 * s, 8 * s];
        const L1 = Math.hypot(P[0] - A[0], P[1] - A[1]), L2 = Math.hypot(C[0] - P[0], C[1] - P[1]), len = k * (L1 + L2);
        const f1 = Math.min(1, len / L1);
        const prims = [[1, B + A[0], B + A[1], B + A[0] + (P[0] - A[0]) * f1, B + A[1] + (P[1] - A[1]) * f1, r, ht, r, 0, 0, 0, 0]];
        if (len > L1) {
          const f2 = (len - L1) / L2;
          prims.push([1, B + P[0], B + P[1], B + P[0] + (C[0] - P[0]) * f2, B + P[1] + (C[1] - P[1]) * f2, r, ht, r, 0, 0, 0, 0]);
        }
        base.prims = prims;
        return base;
      }
    };
    return M;
  });
  if (M.on !== on || M.ind !== ind) {
    const filled = on || ind;
    M.on = on; M.ind = ind; M.prog.t = filled ? 1 : 0;
    if (filled) M.swell.v += 1.6;
    M.wake && M.wake();
  }
  // Every render, not only when ind changes: a form reset clears the native flag without a prop change.
  R.useEffect(() => { if (inp.current && inp.current.indeterminate !== ind) inp.current.indeterminate = ind; });
  const live = useMetal(host, cvs, M, [p.disabled]);
  const fork = useForkRef(inp, ref);
  const dflt = useLatest(!!p.defaultChecked), bump = R.useState(0)[1];
  // Re-render after the reset either way, so the native box shows the state again.
  useFormReset(inp, () => { if (!ctrl) st[1](dflt.current); bump((n) => n + 1); }, [p.form, p.name]);
  const rest = omit(p, ['checked', 'defaultChecked', 'onChange', 'indeterminate', 'children', 'disabled', 'readOnly', 'name', 'value', 'id', 'form',
    'required', 'invalid', 'className', 'aria-label', 'aria-describedby']);
  return h('label', Object.assign(rest, {
    className: cx('ga-check', p.disabled && 'is-disabled', p.invalid && 'is-invalid', p.className),
    'data-state': ind ? 'indeterminate' : on ? 'checked' : 'unchecked', 'data-disabled': p.disabled ? '' : undefined
  }),
    h('span', { ref: host, className: cx('ga-check__box', (on || ind) && 'is-on', !live && 'ga-flat') },
      metalCanvas(cvs),
      h('input', {
        ref: fork, type: 'checkbox', className: 'ga-check__input', checked: on, disabled: p.disabled, name: p.name, value: p.value, id: p.id,
        form: p.form, required: p.required, 'aria-invalid': p.invalid || undefined, 'aria-readonly': p.readOnly || undefined,
        'aria-label': p.children ? undefined : p['aria-label'], 'aria-describedby': p['aria-describedby'],
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
          // readOnly: a native checkbox ignores readOnly, so undo the change.
          if (p.readOnly) { e.target.checked = on; e.target.indeterminate = !!ind; return; }
          const v = e.target.checked; if (!ctrl) st[1](v); p.onChange && p.onChange(v);
        },
        onPointerDown: () => { addRipple(M.rip, M.bleed + 12, M.bleed + 12, 0.8); M.wake && M.wake(); }
      })),
    p.children ? h('span', { className: 'ga-check__label' }, p.children) : null);
});

// Its input sits inside its own <label>, so a Field around it adds its label with <label for> rather than aria-labelledby.
(Checkbox as any).ownLabel = true;
