import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, useIsoLayoutEffect, useForkRef, useFormReset } from '../renderer/hooks';
import { Spring, addRipple, ripplesAlive } from '../renderer/spring';
import { cx, localPoint, nextSeed, normOpts, omit, chain } from '../renderer/util';
import { useGallium } from '../provider';
import type { ToggleGroupOption, ToggleGroupProps } from '../types';

const R = React;
/** The renderer draws at most eight primitives per surface: pressed options past the eighth get a matte fill. */
const MAX_METAL = 8;

// Each pressed option holds its own gallium puddle, which swells up from the centre when pressed and drains when
// released. The options sit 4px apart, inside the smooth-union radius, so neighbouring puddles grow a neck and read as
// one body of liquid.
/** A row of toggle buttons (aria-pressed): several pressed at once, or at most one with type "single". */
export const ToggleGroup = R.forwardRef<HTMLDivElement, ToggleGroupProps>(function ToggleGroup(p, ref) {
  const g = useGallium();
  const opts = normOpts<ToggleGroupOption>(p.options).map((o) => p.disabled ? Object.assign({}, o, { disabled: true }) : o);
  const single = p.type === 'single';
  const clean = (v: string[] | undefined): string[] => {
    const out: string[] = [];
    (v || []).forEach((x) => { if (out.indexOf(x) < 0) out.push(x); });
    return single ? out.slice(0, 1) : out;
  };
  const ctrl = p.value !== undefined;
  const st = R.useState<string[]>(() => clean(p.defaultValue));
  const vals = clean(ctrl ? p.value : st[0]);
  const pressed = opts.map((o) => vals.indexOf(o.value) >= 0);
  let count = 0;
  const metal = pressed.map((on) => on && count++ < MAX_METAL);
  const [focusIdx, setFocusIdx] = R.useState(-1);
  const firstOn = opts.findIndex((o) => !o.disabled);
  const firstPressed = opts.findIndex((o, i) => pressed[i] && !o.disabled);
  // One tab stop: the option last focused, else the first pressed one, else the first enabled one.
  const stop = focusIdx >= 0 && opts[focusIdx] && !opts[focusIdx].disabled ? focusIdx : firstPressed >= 0 ? firstPressed : firstOn;
  const alloy = p.alloy || g.alloy;
  const host = R.useRef<HTMLDivElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), btns = R.useRef<Array<HTMLButtonElement | null>>([]);
  const pr = useLatest({ alloy, disabled: !!p.disabled });
  const dflt = useLatest(p.defaultValue), bump = R.useState(0)[1];
  useFormReset(host, () => { if (!ctrl) st[1](clean(dflt.current)); bump((n) => n + 1); }, [p.form, p.name], p.form);
  const M = useConst(() => {
    const M: any = {
      bleed: 20, rip: [], seed: (nextSeed() * 5.9) % 71, init: false, key: '',
      order: [] as string[], // No prototype: an option value such as "__proto__" or "constructor" is an ordinary key here.
      g: Object.create(null) as Record<string, Spring>, rects: Object.create(null) as Record<string, number[]>, metal: Object.create(null) as Record<string, boolean>,
      measure: () => {
        M.order.forEach((v: string, i: number) => {
          const b = btns.current[i]; if (b) M.rects[v] = [b.offsetLeft, b.offsetTop, b.offsetWidth, b.offsetHeight];
        });
      },
      onResize: () => { M.measure(); },
      step: (dt: number, now: number) => {
        let a = false;
        for (const v in M.g) a = M.g[v].step(dt) || a;
        return ripplesAlive(M.rip, now) || a;
      },
      scene: (w: number, hh: number, B: number) => {
        // Puddles for pressed options first, then any still draining, so a drain never takes a pressed option's slot.
        const held: number[][] = [], draining: number[][] = [];
        M.order.forEach((v: string) => {
          const s = M.g[v], r = M.rects[v];
          if (!s || !r) return;
          const e = Math.max(0, s.x);
          if (e < 0.02) return;
          const hw = r[2] / 2, hy = r[3] / 2 * Math.min(e, 1.06), hx = Math.max(hy, hw * Math.min(e, 1.03));
          (M.metal[v] ? held : draining).push([0, B + r[0] + hw, B + r[1] + r[3] / 2, hx, hy, hy, 0.9, Math.min(12, hy), 0, 0.08, 0, 0]);
        });
        return {
          prims: held.concat(draining).slice(0, MAX_METAL), k: 16, ripples: M.rip, wobble: 0.4, seed: M.seed, sag: 0.0002,
          center: [B + w / 2, B + hh / 2], shadow: 0.8, alloy: pr.current.alloy, alpha: pr.current.disabled ? 0.45 : 1
        };
      }
    };
    return M;
  });
  useIsoLayoutEffect(() => {
    const first = !M.init; M.init = true;
    M.order = opts.map((o) => o.value);
    for (const k in M.g) if (M.order.indexOf(k) < 0) { delete M.g[k]; delete M.rects[k]; delete M.metal[k]; }
    M.measure();
    opts.forEach((o, i) => {
      const want = metal[i] ? 1 : 0;
      M.metal[o.value] = metal[i];
      let s: Spring = M.g[o.value];
      if (!s) s = M.g[o.value] = new Spring(first ? want : 0, 260, 0.4);
      if (s.t !== want) s.t = want;
    });
    const key = JSON.stringify([M.order, M.order.map((v: string) => M.rects[v]), metal]);
    if (key !== M.key) { M.key = key; M.wake && M.wake(); }
  });
  const live = useMetal(host, cvs, M, [alloy, p.disabled]);

  function toggle(i: number) {
    const o = opts[i]; if (!o || o.disabled) return;
    const on = pressed[i];
    let nextVals: string[];
    if (single) nextVals = on ? [] : [o.value];
    else nextVals = opts.filter((x, k) => k === i ? !on : pressed[k]).map((x) => x.value);
    if (!ctrl) st[1](nextVals);
    p.onChange && p.onChange(nextVals);
  }
  // The next enabled option from `from` in direction d, wrapping; -1 when none is enabled.
  function next(from: number, d: number) {
    const n = opts.length;
    for (let k = 1; k <= n; k++) { const i = ((from + d * k) % n + n) % n; if (!opts[i].disabled) return i; }
    return -1;
  }
  function onKey(e: React.KeyboardEvent) {
    const i = btns.current.indexOf(e.target as HTMLButtonElement);
    if (i < 0) return;
    const rtl = !!host.current && getComputedStyle(host.current).direction === 'rtl';
    let to: number;
    if (e.key === 'ArrowDown' || e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) to = next(i, 1);
    else if (e.key === 'ArrowUp' || e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) to = next(i, -1);
    else if (e.key === 'Home') to = next(-1, 1);
    else if (e.key === 'End') to = next(opts.length, -1);
    else return;
    e.preventDefault();
    if (to >= 0 && btns.current[to]) btns.current[to]!.focus();
  }

  const size = (p.size || g.size) === 'sm' ? 'sm' : 'md';
  const fork = useForkRef(host, ref);
  const rest = omit(p, ['options', 'type', 'value', 'defaultValue', 'onChange', 'size', 'disabled', 'alloy', 'name', 'form', 'className', 'onKeyDown']);
  return h('div', Object.assign(rest, {
    ref: fork, role: 'group', onKeyDown: chain(onKey, p.onKeyDown), 'aria-disabled': p.disabled || undefined,
    'data-disabled': p.disabled ? '' : undefined,
    className: cx('ga-tgroup', size === 'sm' && 'ga-tgroup--sm', !live && 'ga-flat', p.className)
  }), metalCanvas(cvs),
    // A button never submits a value: one hidden input per pressed value carries it, all under the same name.
    p.name ? vals.map((v) => h('input', { key: 'v:' + v, type: 'hidden', name: p.name, form: p.form, value: v, disabled: p.disabled })) : null,
    opts.map((o, i) => h('button', {
      key: String(o.value), type: 'button', 'aria-pressed': pressed[i], 'aria-label': o['aria-label'],
      tabIndex: i === stop ? 0 : -1, disabled: o.disabled,
      'data-state': pressed[i] ? 'on' : 'off', 'data-disabled': o.disabled ? '' : undefined,
      ref: (el: HTMLButtonElement | null): void => { btns.current[i] = el; },
      className: cx('ga-tgroup__opt', pressed[i] && 'is-pressed', pressed[i] && !metal[i] && 'is-matte'),
      onFocus: () => { if (focusIdx !== i) setFocusIdx(i); },
      onPointerDown: (e: React.PointerEvent) => {
        if (o.disabled || !host.current) return;
        const l = localPoint(host.current, e); addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, pressed[i] ? 1.4 : 0.8); M.wake && M.wake();
      },
      onClick: () => { toggle(i); }
    }, o.label)));
});
