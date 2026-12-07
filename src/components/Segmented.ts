import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, useIsoLayoutEffect, useForkRef, useFormReset } from '../renderer/hooks';
import { Spring, LEAD, TRAIL, addRipple, ripplesAlive } from '../renderer/spring';
import { cx, localPoint, nextSeed, normOpts, omit, chain } from '../renderer/util';
import type { SegmentedOption, SegmentedProps } from '../types';

const R = React;

/** A radio group drawn as one bead that flows between options. Arrow keys, Home and End skip disabled options. */
export const Segmented = R.forwardRef<HTMLDivElement, SegmentedProps>(function Segmented(p, ref) {
  const opts = normOpts<SegmentedOption>(p.options).map((o) => p.disabled ? Object.assign({}, o, { disabled: true }) : o);
  const firstOn = opts.find((o) => !o.disabled);
  const ctrl = p.value !== undefined;
  const st = R.useState(p.defaultValue !== undefined ? p.defaultValue : (firstOn || opts[0] || { value: undefined }).value);
  const val = ctrl ? p.value : st[0];
  const found = opts.findIndex((o) => o.value === val);
  // With no match, the bead and the one tab stop go to the first enabled option, never to a disabled one.
  const idx = found >= 0 ? found : Math.max(0, opts.indexOf(firstOn as SegmentedOption));
  // The one tab stop: the selected option, unless it has become disabled; then the first enabled one.
  const stop = opts[idx] && !opts[idx].disabled ? idx : opts.indexOf(firstOn as SegmentedOption);
  const host = R.useRef<HTMLDivElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), btns = R.useRef<Array<HTMLButtonElement | null>>([]);
  const M = useConst(() => {
    const M: any = {
      bleed: 18, rip: [], seed: (nextSeed() * 5.3) % 89, idx: -1, cy: 22, r: 18, rest: 1,
      L: new Spring(0, LEAD[0], LEAD[1]), Rr: new Spring(0, TRAIL[0], TRAIL[1]),
      measure: (snap: boolean) => {
        const b = btns.current[M.idx]; if (!b) return;
        M.r = b.offsetHeight / 2; M.cy = b.offsetTop + M.r;
        const l = b.offsetLeft + M.r, r = b.offsetLeft + b.offsetWidth - M.r;
        M.rest = Math.max(1, r - l);
        if (snap) { M.L.snap(l); M.Rr.snap(r); }
        else {
          if (l > M.L.x) { M.Rr.set(LEAD[0], LEAD[1]); M.L.set(TRAIL[0], TRAIL[1]); } else { M.L.set(LEAD[0], LEAD[1]); M.Rr.set(TRAIL[0], TRAIL[1]); }
          M.L.t = l; M.Rr.t = r;
        }
        M.wake && M.wake();
      },
      onResize: () => { M.measure(true); },
      step: (dt: number, now: number) => { const a = M.L.step(dt), b = M.Rr.step(dt), c = ripplesAlive(M.rip, now); return a || b || c; },
      scene: (w: number, hh: number, B: number) => {
        const l = M.L.x, r = Math.max(M.Rr.x, l), len = r - l + 2 * M.r, rest = M.rest + 2 * M.r;
        const thin = Math.sqrt(Math.min(1, rest / Math.max(len, 1)));
        return {
          prims: [[1, B + l, B + M.cy, B + r, B + M.cy, M.r, 0.9 * Math.max(0.55, thin), 12, 0, 0.1, 0, 0]],
          k: 6, ripples: M.rip, wobble: 0.5, seed: M.seed, sag: 0.0002, center: [B + (l + r) / 2, B + M.cy], shadow: 0.8
        };
      }
    };
    return M;
  });
  useIsoLayoutEffect(() => {
    const first = M.idx < 0;
    if (M.idx !== idx || first) { M.idx = idx; M.measure(first); }
  });
  const live = useMetal(host, cvs, M);
  function choose(i: number, focus: boolean) {
    const o = opts[i]; if (!o || o.disabled) return;
    if (!ctrl) st[1](o.value);
    p.onChange && p.onChange(o.value);
    if (focus && btns.current[i]) btns.current[i]!.focus();
  }
  // The next enabled option from `from` in direction d, wrapping; -1 when none is enabled.
  function next(from: number, d: number) {
    const n = opts.length;
    for (let k = 1; k <= n; k++) { const i = ((from + d * k) % n + n) % n; if (!opts[i].disabled) return i; }
    return -1;
  }
  function onKey(e: React.KeyboardEvent) {
    const d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
    let to = -1;
    if (e.key === 'Home') to = next(-1, 1);
    else if (e.key === 'End') to = next(opts.length, -1);
    else if (d) to = next(stop >= 0 ? stop : idx, d); // from the tab stop, never from a selection that became disabled
    else return;
    e.preventDefault();
    if (to >= 0) choose(to, true);
  }
  const fork = useForkRef(host, ref);
  const dflt = useLatest(p.defaultValue !== undefined ? p.defaultValue : (firstOn || opts[0] || { value: undefined }).value), bump = R.useState(0)[1];
  useFormReset(host, () => { if (!ctrl) st[1](dflt.current); bump((n) => n + 1); }, [p.form, p.name], p.form);
  const rest = omit(p, ['options', 'value', 'defaultValue', 'onChange', 'size', 'className', 'name', 'form', 'required', 'invalid', 'disabled', 'onKeyDown']);
  return h('div', Object.assign(rest, {
    ref: fork, role: 'radiogroup', onKeyDown: chain(onKey, p.onKeyDown), 'aria-disabled': p.disabled || undefined,
    'aria-required': p.required || undefined, 'aria-invalid': p.invalid || p['aria-invalid'] || undefined,
    'data-disabled': p.disabled ? '' : undefined,
    className: cx('ga-seg', !live && 'ga-flat', p.size === 'sm' && 'ga-seg--sm', p.invalid && 'is-invalid', p.className)
  }), metalCanvas(cvs), p.name || p.required ? h('input', {
    // A visually hidden text input, not type="hidden", so required takes part in native validation. Never focused by Tab;
    // when the browser focuses it to report a missing value, focus goes on to the option a person would choose from.
    className: 'ga-vh', tabIndex: -1, 'aria-hidden': true, name: p.name, form: p.form, required: p.required, disabled: p.disabled,
    value: found >= 0 && val != null ? String(val) : '', onChange: () => {},
    onFocus: () => { const b = btns.current[stop >= 0 ? stop : 0]; b && b.focus(); }
  }) : null, opts.map((o, i) => {
    const sel = i === idx && found >= 0;
    return h('button', {
      key: String(o.value), type: 'button', role: 'radio', 'aria-checked': sel, tabIndex: i === stop ? 0 : -1, disabled: o.disabled,
      'data-state': sel ? 'on' : 'off',
      ref: (el: HTMLButtonElement | null): void => { btns.current[i] = el; },
      className: cx('ga-seg__opt', sel && 'is-selected'),
      onPointerDown: (e: React.PointerEvent) => { const l = localPoint(host.current!, e); addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, sel ? 1.6 : 0.9); M.wake && M.wake(); },
      onClick: () => { choose(i, false); }
    }, o.label);
  }));
});
