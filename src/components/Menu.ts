import type { ReactElement } from 'react';
import * as React from 'react';
import { h, useConst, useMetal, metalCanvas, useIsoLayoutEffect, useIdSafe } from '../renderer/hooks';
import { Spring, LEAD, TRAIL, addRipple, ripplesAlive } from '../renderer/spring';
import { RM } from '../renderer/motion';
import { cx, nextSeed } from '../renderer/util';
import { Button } from './Button';
import type { ButtonProps, MenuItem, MenuProps } from '../types';

const R = React;

// A matte panel of items with one gallium bead under the active item. The bead's top and bottom edges ride lead and
// trail springs, so it stretches as it slides from item to item.
/** A menu button. Arrow keys, Home and End skip separators and disabled items; Escape closes and refocuses the trigger. */
export function Menu(p: MenuProps): ReactElement {
  const items: MenuItem[] = p.items || [];
  const [open, setOpen] = R.useState(false);
  const [active, setActive] = R.useState(-1);
  const baseId = useIdSafe('ga-menu');
  const wrap = R.useRef<HTMLDivElement>(null), trig = R.useRef<HTMLSpanElement>(null), host = R.useRef<HTMLDivElement>(null), cvs = R.useRef<HTMLCanvasElement>(null);
  const rows = R.useRef<Array<HTMLDivElement | null>>([]), picking = R.useRef<any>(0);
  const M = useConst(() => {
    const M: any = {
      bleed: 12, rip: [], seed: (nextSeed() * 2.3) % 41, idx: -1,
      top: new Spring(0, LEAD[0], LEAD[1]), bot: new Spring(0, TRAIL[0], TRAIL[1]), grow: new Spring(0, 300, 0.45),
      x0: 6, x1: 100,
      floorEl: () => host.current,
      aim: (i: number, snap: boolean) => {
        const el = rows.current[i];
        if (!el) { M.grow.t = 0; M.wake && M.wake(); return; }
        const t = el.offsetTop, b = t + el.offsetHeight;
        M.x0 = el.offsetLeft; M.x1 = el.offsetLeft + el.offsetWidth;
        if (snap || M.grow.x < 0.05) { M.top.snap(t); M.bot.snap(b); }
        else if (t > M.top.t) { M.bot.set(LEAD[0], LEAD[1]); M.top.set(TRAIL[0], TRAIL[1]); M.top.t = t; M.bot.t = b; }
        else { M.top.set(LEAD[0], LEAD[1]); M.bot.set(TRAIL[0], TRAIL[1]); M.top.t = t; M.bot.t = b; }
        M.grow.t = 1;
        M.wake && M.wake();
      },
      step: (dt: number, now: number) => { const a = M.top.step(dt), b = M.bot.step(dt), c = M.grow.step(dt), d = ripplesAlive(M.rip, now); return a || b || c || d; },
      scene: (w: number, hh: number, B: number) => {
        const g = Math.max(0, M.grow.x);
        if (g < 0.02) return { prims: [] };
        const t = Math.min(M.top.x, M.bot.x), b = Math.max(M.top.x, M.bot.x), cy = B + (t + b) / 2, hy = (b - t) / 2 * Math.min(g, 1.1), hx = (M.x1 - M.x0) / 2 * Math.min(1, 0.6 + 0.4 * g);
        const rest = (rows.current[M.idx] ? rows.current[M.idx]!.offsetHeight : 36) / 2, thin = Math.sqrt(Math.min(1, rest / Math.max(hy, 1)));
        return { prims: [[0, B + (M.x0 + M.x1) / 2, cy, hx, hy, Math.min(hy, 14), 0.9 * Math.max(0.6, thin), 10, 0, 0, 0, 0]], k: 4, ripples: M.rip, seed: M.seed, center: [B + w / 2, cy], shadow: 0.7 };
      }
    };
    return M;
  });
  useIsoLayoutEffect(() => {
    if (!open) { M.idx = -1; M.grow.snap(0); return; }
    if (M.idx !== active) { const first = M.idx < 0; M.idx = active; M.aim(active, first); }
  });
  R.useEffect(() => {
    if (!open) return;
    function onDoc(e: PointerEvent) { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); }
    document.addEventListener('pointerdown', onDoc);
    return () => { document.removeEventListener('pointerdown', onDoc); };
  }, [open]);
  R.useEffect(() => { if (open && active >= 0 && rows.current[active]) rows.current[active]!.focus(); }, [open, active]);
  R.useEffect(() => () => { clearTimeout(picking.current); }, []);
  const live = useMetal(host, cvs, M);
  function enabled(i: number) { const it = items[i] as any; return !!it && !it.separator && !it.disabled; }
  function move(from: number, d: number) { const n = items.length; for (let k = 1; k <= n; k++) { const i = (from + d * k + n * 4) % n; if (enabled(i)) return i; } return enabled(from) ? from : -1; }
  function openWith(i: number) { setOpen(true); setActive(i); }
  function close(refocus: boolean) { setOpen(false); setActive(-1); const b = refocus && trig.current && trig.current.querySelector('button'); if (b) b.focus(); }
  function pick(i: number) {
    if (!enabled(i) || picking.current) return;
    const el = rows.current[i];
    if (el) { addRipple(M.rip, M.bleed + el.offsetLeft + el.offsetWidth / 2, M.bleed + el.offsetTop + el.offsetHeight / 2, 1.6); M.wake && M.wake(); }
    const it = items[i] as Exclude<MenuItem, { separator: true }>;
    picking.current = setTimeout(() => { picking.current = 0; close(true); it.onSelect && it.onSelect(); }, RM ? 0 : 140);
  }
  function onTrigKey(e: React.KeyboardEvent) {
    if (e.key === 'Escape' && open) { e.preventDefault(); close(true); }
    else if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openWith(move(-1, 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); openWith(move(0, -1)); }
  }
  function onMenuKey(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(move(active, 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(move(active, -1)); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(move(-1, 1)); }
    else if (e.key === 'End') { e.preventDefault(); setActive(move(0, -1)); }
    else if (e.key === 'Escape') { e.preventDefault(); close(true); }
    else if (e.key === 'Tab') { close(false); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(active); }
  }
  const trigger = h(Button, {
    variant: p.variant || 'liquid', size: p.size,
    'aria-haspopup': 'menu', 'aria-expanded': open, 'aria-controls': baseId,
    onClick: () => { if (open) close(false); else openWith(-1); },
    onKeyDown: onTrigKey
  } as Omit<ButtonProps, 'children'> as ButtonProps, p.label);
  return h('div', { ref: wrap, className: cx('ga-menu', p.align === 'end' && 'ga-menu--end', p.className) },
    h('span', { ref: trig, className: 'ga-menu__trigger' }, trigger),
    h('div', {
      ref: host, id: baseId, role: 'menu', 'aria-label': typeof p.label === 'string' ? p.label : p['aria-label'],
      hidden: !open, className: cx('ga-menu__panel', !live && 'ga-flat'), onKeyDown: onMenuKey
    }, metalCanvas(cvs), items.map((it: any, i) => {
      if (it.separator) return h('div', { key: 'sep' + i, role: 'separator', className: 'ga-menu__sep' });
      return h('div', {
        key: i, role: 'menuitem', tabIndex: -1, 'aria-disabled': it.disabled || undefined,
        ref: (el: HTMLDivElement | null): void => { rows.current[i] = el; },
        className: cx('ga-menu__item', i === active && 'is-active', it.tone === 'rust' && 'ga-menu__item--rust'),
        onPointerMove: () => { if (i !== active && enabled(i)) setActive(i); },
        onClick: () => { pick(i); }
      }, h('span', null, it.label), it.hint ? h('span', { className: 'ga-menu__hint' }, it.hint) : null);
    })));
}
