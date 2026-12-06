import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, useIsoLayoutEffect, useIdSafe, hoverPointer } from '../renderer/hooks';
import { Spring, addRipple, ripplesAlive } from '../renderer/spring';
import { cx, nextSeed, omit, chain } from '../renderer/util';
import { useGallium } from '../provider';
import type { AccordionProps, Alloy } from '../types';

const R = React;

interface BeadApi { poke?: () => void }

// The open/closed indicator: a small gallium bead at the end of each header. Opening lets it run down into a short
// drip (a thread and a hanging drop, joined by the smooth union); closing draws the drip back into the bead. Hovering
// the header jiggles it. One small surface per header.
function Bead(p: { open: boolean; disabled?: boolean; alloy?: Alloy; api: BeadApi }) {
  const host = R.useRef<HTMLSpanElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), pr = useLatest(p);
  const M = useConst(() => {
    const M: any = {
      bleed: 14, open: p.open, rip: [], seed: (nextSeed() * 2.9) % 37,
      drip: new Spring(p.open ? 1 : 0, 190, 0.34),
      step: (dt: number, now: number) => { const a = M.drip.step(dt), b = ripplesAlive(M.rip, now); return a || b; },
      scene: (w: number, hh: number, B: number) => {
        const d = Math.max(-0.3, Math.min(1.4, M.drip.x)), e = Math.max(0, Math.min(1, d));
        const x = B + w / 2, top = B + hh / 2 - 5 * e, rTop = 5.6 - 1 * e;
        const prims = [[1, x, top, x, top, rTop, 1, rTop, 0, 0, 0, 0]];
        if (d > 0.03) {
          const y2 = top + 14 * d, rd = 4 * Math.min(1, d * 1.6);
          prims.push([1, x, top, x, y2, 1.8, 0.85, 1.8, 0, 0, 0, 0], [1, x, y2, x, y2, rd, 1, rd, 0, 0, 0, 0]);
        }
        return {
          prims, k: 3, ripples: M.rip, seed: M.seed, shadow: 0.5, small: true, center: [x, top + 6 * e],
          alpha: pr.current.disabled ? 0.45 : 1, alloy: pr.current.alloy
        };
      }
    };
    return M;
  });
  useIsoLayoutEffect(() => {
    if (M.open === p.open) return;
    M.open = p.open; M.drip.t = p.open ? 1 : 0;
    const el = host.current;
    if (el) addRipple(M.rip, M.bleed + el.offsetWidth / 2, M.bleed + el.offsetHeight / 2, 0.6);
    M.wake && M.wake();
  });
  p.api.poke = () => { if (!pr.current.disabled) { M.drip.v += 1.4; M.wake && M.wake(); } };
  const live = useMetal(host, cvs, M, [p.disabled, p.alloy]);
  return h('span', { ref: host, className: cx('ga-acc__bead', !live && 'ga-flat'), 'aria-hidden': true }, metalCanvas(cvs));
}

/** Accordion: stacked headers that show and hide their sections (WAI-ARIA Accordion pattern). */
export const Accordion = R.forwardRef<HTMLDivElement, AccordionProps>(function Accordion(p, ref) {
  const g = useGallium();
  const items = p.items || [];
  const multi = p.type === 'multiple';
  const collapsible = p.collapsible !== false;
  const clean = (v: string[] | undefined): string[] => {
    const out: string[] = [];
    (v || []).forEach((x) => { if (out.indexOf(x) < 0) out.push(x); });
    return multi ? out : out.slice(0, 1);
  };
  const ctrl = p.value !== undefined;
  const st = R.useState<string[]>(() => clean(p.defaultValue));
  const open = clean(ctrl ? p.value : st[0]);
  const level = p.headingLevel && p.headingLevel >= 2 && p.headingLevel <= 6 ? p.headingLevel : 3;
  const alloy = p.alloy || g.alloy;
  const base = useIdSafe('ga-acc');
  const btns = R.useRef<Array<HTMLButtonElement | null>>([]), apis = R.useRef<Record<string, BeadApi>>({});

  function toggle(i: number) {
    const it = items[i]; if (!it || it.disabled) return;
    const isOpen = open.indexOf(it.value) >= 0;
    let nextVals: string[];
    if (multi) nextVals = items.filter((x) => x.value === it.value ? !isOpen : open.indexOf(x.value) >= 0).map((x) => x.value);
    else {
      if (isOpen && !collapsible) return;
      nextVals = isOpen ? [] : [it.value];
    }
    if (!ctrl) st[1](nextVals);
    p.onChange && p.onChange(nextVals);
  }
  function next(from: number, d: number) {
    const n = items.length;
    for (let k = 1; k <= n; k++) { const i = ((from + d * k) % n + n) % n; if (!items[i].disabled) return i; }
    return -1;
  }
  function onKey(e: React.KeyboardEvent) {
    const i = btns.current.indexOf(e.target as HTMLButtonElement);
    if (i < 0) return;
    let to: number;
    if (e.key === 'ArrowDown') to = next(i, 1);
    else if (e.key === 'ArrowUp') to = next(i, -1);
    else if (e.key === 'Home') to = next(-1, 1);
    else if (e.key === 'End') to = next(items.length, -1);
    else return;
    e.preventDefault();
    if (to >= 0 && btns.current[to]) btns.current[to]!.focus();
  }

  const rest = omit(p, ['items', 'type', 'collapsible', 'value', 'defaultValue', 'onChange', 'headingLevel', 'alloy', 'className', 'onKeyDown']);
  return h('div', Object.assign(rest, { ref, onKeyDown: chain(onKey, p.onKeyDown), className: cx('ga-acc', p.className) }), items.map((it, i) => {
    const isOpen = open.indexOf(it.value) >= 0, hid = base + '-h-' + i, pid = base + '-p-' + i;
    const api = apis.current[it.value] || (apis.current[it.value] = {});
    // A single, non-collapsible accordion cannot close its open section: say so with aria-disabled (it stays focusable).
    const locked = isOpen && !multi && !collapsible;
    const state = isOpen ? 'open' : 'closed';
    return h('div', { key: it.value, className: 'ga-acc__item', 'data-state': state, 'data-disabled': it.disabled ? '' : undefined },
      h('h' + level, { className: 'ga-acc__heading' },
        h('button', {
          id: hid, type: 'button', 'aria-expanded': isOpen, 'aria-controls': pid, disabled: it.disabled,
          'aria-disabled': locked || undefined, 'data-state': state,
          ref: (el: HTMLButtonElement | null): void => { btns.current[i] = el; },
          className: 'ga-acc__trigger',
          onClick: () => { toggle(i); },
          onPointerEnter: (e: React.PointerEvent) => { if (hoverPointer(e) && api.poke) api.poke(); }
        },
          h('span', { className: 'ga-acc__title' }, it.title),
          h(Bead, { open: isOpen, disabled: it.disabled, alloy, api }))),
      h('div', {
        id: pid, role: 'region', 'aria-labelledby': hid, hidden: !isOpen, 'data-state': state, className: 'ga-acc__panel'
      }, it.content));
  }));
});
