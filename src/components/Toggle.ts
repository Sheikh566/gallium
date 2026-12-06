import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, useForkRef, useFormReset } from '../renderer/hooks';
import { Spring, LEAD, TRAIL, addRipple, ripplesAlive } from '../renderer/spring';
import { cx, nextSeed, omit, chain } from '../renderer/util';
import type { ToggleProps } from '../types';

const R = React;

/** A switch: a bead rolls along a groove, stretching as it goes. With name, it submits value (default "on") while on. */
export const Toggle = R.forwardRef<HTMLButtonElement, ToggleProps>(function Toggle(p, ref) {
  const ctrl = p.checked !== undefined;
  const st = R.useState(!!p.defaultChecked);
  const on = ctrl ? !!p.checked : st[0];
  const host = R.useRef<HTMLSpanElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), pr = useLatest(p);
  const M = useConst(() => {
    const x0 = 16, x1 = 40;
    const M: any = {
      bleed: 18, liveFloor: true, x0, x1, on, pressed: false, rip: [], seed: (nextSeed() * 7.1) % 91,
      L: new Spring(on ? x1 : x0, LEAD[0], LEAD[1]), Rr: new Spring(on ? x1 : x0, TRAIL[0], TRAIL[1]),
      floorEl: () => host.current,
      aim: (dirChanged: boolean) => {
        const e = M.pressed ? 7 : 0;
        if (dirChanged) {
          if (M.on) { M.Rr.set(LEAD[0], LEAD[1]); M.L.set(TRAIL[0], TRAIL[1]); } else { M.L.set(LEAD[0], LEAD[1]); M.Rr.set(TRAIL[0], TRAIL[1]); }
        }
        if (M.on) { M.L.t = M.x1 - e; M.Rr.t = M.x1; } else { M.L.t = M.x0; M.Rr.t = M.x0 + e; }
        M.wake && M.wake();
      },
      step: (dt: number, now: number) => { const a = M.L.step(dt), b = M.Rr.step(dt), c = ripplesAlive(M.rip, now); return a || b || c; },
      scene: (w: number, hh: number, B: number) => {
        const l = Math.min(M.L.x, M.Rr.x), r = Math.max(M.L.x, M.Rr.x), len = r - l, y = B + hh / 2;
        const thin = 1 / (1 + len / 24 * 0.55);
        return {
          prims: [[1, B + l, y, B + r, y, 12, 1.0 * thin, 12, 0, 0, 0, 0]],
          k: 6, ripples: M.rip, wobble: 0.25, seed: M.seed, center: [B + (l + r) / 2, y], shadow: 0.9, alpha: pr.current.disabled ? 0.45 : 1
        };
      }
    };
    return M;
  });
  if (M.on !== on) { M.on = on; M.aim(true); }
  const live = useMetal(host, cvs, M, [p.disabled]);
  function flip() {
    if (p.disabled || p.readOnly) return;
    const v = !on;
    if (!ctrl) st[1](v);
    p.onChange && p.onChange(v);
  }
  function setPressed(v: boolean) { if (p.disabled || p.readOnly) return; M.pressed = v; M.aim(false); }
  const btn = R.useRef<HTMLButtonElement>(null), fork = useForkRef(btn, ref);
  // A form reset unchecks the carrier: go back to defaultChecked (uncontrolled) and re-render so they agree again.
  const carrier = R.useRef<HTMLInputElement>(null), bump = R.useState(0)[1];
  useFormReset(carrier, () => { if (!ctrl) st[1](!!p.defaultChecked); bump((n) => n + 1); }, [p.form, p.name, p.required]);
  const rest = omit(p, ['checked', 'defaultChecked', 'onChange', 'children', 'className', 'name', 'value', 'form', 'required', 'invalid', 'readOnly',
    'onClick', 'onPointerDown', 'onPointerUp', 'onPointerLeave', 'onPointerCancel', 'onBlur']);
  const button = h('button', Object.assign(rest, {
    ref: fork, type: 'button', role: 'switch', 'aria-checked': on, disabled: p.disabled,
    'aria-label': p.children ? undefined : p['aria-label'],
    'aria-required': p.required || undefined, 'aria-invalid': p.invalid || p['aria-invalid'] || undefined, 'aria-readonly': p.readOnly || undefined,
    'data-state': on ? 'checked' : 'unchecked', 'data-disabled': p.disabled ? '' : undefined,
    className: cx('ga-toggle', on && 'is-on', p.invalid && 'is-invalid', p.className),
    onClick: chain(flip, p.onClick),
    onPointerDown: chain(() => { setPressed(true); addRipple(M.rip, M.bleed + (on ? M.x1 : M.x0), M.bleed + 16, 1.2); }, p.onPointerDown),
    onPointerUp: chain(() => { setPressed(false); }, p.onPointerUp), onPointerLeave: chain(() => { setPressed(false); }, p.onPointerLeave),
    onPointerCancel: chain(() => { setPressed(false); }, p.onPointerCancel), onBlur: chain(() => { setPressed(false); }, p.onBlur)
  }),
    h('span', { ref: host, className: cx('ga-toggle__track', !live && 'ga-flat') }, metalCanvas(cvs)),
    p.children ? h('span', { className: 'ga-toggle__label' }, p.children) : null
  );
  // A switch is a button, which never submits a value: a visually hidden checkbox carries it (submitted only while on)
  // and takes part in native validation, so a required switch blocks submission while off. When the browser focuses it
  // to report that, focus moves on to the switch.
  if (!p.name && !p.required) return button;
  return h(R.Fragment, null, button,
    h('input', {
      ref: carrier, type: 'checkbox', className: 'ga-vh', tabIndex: -1, 'aria-hidden': true, name: p.name, value: p.value == null ? 'on' : p.value,
      form: p.form, disabled: p.disabled, required: p.required, checked: on, onChange: () => {},
      onFocus: () => { const b = btn.current; b && b.focus(); }
    }));
});
