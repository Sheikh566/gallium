import type { ReactElement, ReactNode } from 'react';
import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, animating } from '../renderer/hooks';
import { Spring, addRipple, ripplesAlive } from '../renderer/spring';
import { RM } from '../renderer/motion';
import { cx, nextSeed } from '../renderer/util';
import { useGallium } from '../provider';
import { useModalShell, withTrigger, type Shell } from './modal';
import type { DialogProps } from '../types';

const R = React;

// A native <dialog> (focus trap, Escape, top layer). The gallium surface pours open from a drop at its centre and drains
// back on close; the matte surface is for longer content, because body copy never sits on metal.

type Inner = DialogProps & { fref?: React.Ref<HTMLDialogElement> };

function dialogFrame(p: DialogProps, shell: Shell, surface: ReactNode): ReactElement {
  const size = p.size || 'md';
  return withTrigger(shell, h('dialog', shell.attrs({
    className: cx('ga-dialog', 'ga-dialog--' + size, shell.open && 'is-open', p.className), 'data-size': size
  }), surface));
}

function surfaceStyle(p: DialogProps) { return p.width != null ? { width: p.width } : undefined; }

function dialogBody(p: DialogProps, shell: Shell): ReactElement {
  const ids = shell.ids;
  return h('div', { className: 'ga-dialog__body' },
    p.title ? h('h2', { id: ids.title, className: 'ga-dialog__title' }, p.title) : null,
    p.description ? h('p', { id: ids.desc, className: 'ga-dialog__desc' }, p.description) : null,
    p.children != null && p.children !== false ? h('div', {
      id: ids.content, className: 'ga-dialog__content',
      // Marks scrolled content for the hairline under the title (matte). Set on the element, so scrolling never re-renders.
      onScroll: (e: React.UIEvent<HTMLDivElement>) => e.currentTarget.toggleAttribute('data-scrolled', e.currentTarget.scrollTop > 0)
    }, shell.slot(p.children)) : null,
    p.actions ? h('div', { className: 'ga-dialog__actions' }, shell.slot(p.actions)) : null);
}

function LiquidDialog(p: Inner): ReactElement {
  const g = useGallium();
  const host = R.useRef<HTMLDivElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), pr = useLatest(p);
  const shell = useModalShell(p, p.fref, true);
  const fin = useLatest(shell.finish);
  const M = useConst(() => {
    const M: any = {
      bleed: 30, rip: [], seed: (nextSeed() * 5.9) % 43, open: false, closing: false,
      spread: new Spring(0, 140, 0.5),
      pending: () => M.closing,
      step: (dt: number, now: number) => {
        const a = M.spread.step(dt), b = ripplesAlive(M.rip, now);
        if (M.closing && !a && M.spread.x <= 0.001) { M.closing = false; setTimeout(() => { fin.current(); }, 0); }
        return a || b;
      },
      scene: (w: number, hh: number, B: number) => {
        const e = Math.max(0, M.spread.x), e1 = Math.min(e, 1), r0 = 10 * Math.min(1, e * 6);
        if (r0 < 0.3) return { prims: [] };
        const hx = r0 + (w / 2 - r0) * e, hy = r0 + (hh / 2 - r0) * Math.min(e, 1.04), cx0 = B + w / 2, cy0 = B + hh / 2;
        return {
          prims: [[0, cx0, cy0, hx, hy, Math.min(28, hy) * (0.6 + 0.4 * e1) + (1 - e1) * r0, 0.85, 16, 0, 0.16, 0, 0]],
          k: 8, ripples: M.rip, wobble: 1.3, seed: M.seed, sag: 0.00005, center: [cx0, cy0], alloy: pr.current.alloy || M.alloy
        };
      }
    };
    return M;
  });
  M.alloy = g.alloy;
  if (M.open !== shell.open) {
    M.open = shell.open;
    M.closing = !shell.open && shell.mounted;
    M.spread.t = shell.open ? 1 : 0;
    if (!shell.open && !shell.mounted) M.spread.snap(0);
    M.wake && M.wake();
  }
  R.useEffect(() => {
    if (shell.open && host.current && M.spread.x < 0.01) {
      addRipple(M.rip, M.bleed + host.current.offsetWidth / 2, M.bleed + host.current.offsetHeight / 2, 2.6);
      M.spread.t = 1; M.wake && M.wake();
    }
  }, [shell.open]);
  const live = useMetal(host, cvs, M, [p.alloy || g.alloy, p.size, p.width]);
  // Without a running renderer there is no drain to wait for: close at once.
  R.useEffect(() => {
    if (!shell.open && shell.mounted && !animating(live)) { M.closing = false; M.spread.snap(0); fin.current(); }
  }, [shell.open, shell.mounted, live]);
  return dialogFrame(p, shell, h('div', { ref: host, className: cx('ga-dialog__surface', 'ga-dialog__surface--liquid', !live && 'ga-flat'), style: surfaceStyle(p) },
    metalCanvas(cvs), dialogBody(p, shell)));
}

function MatteDialog(p: Inner): ReactElement {
  const shell = useModalShell(p, p.fref, true);
  const fin = useLatest(shell.finish);
  R.useEffect(() => {
    if (!shell.open && shell.mounted) { const t = setTimeout(() => { fin.current(); }, RM ? 0 : 220); return () => { clearTimeout(t); }; }
  }, [shell.open]);
  return dialogFrame(p, shell, h('div', { className: 'ga-dialog__surface ga-dialog__surface--matte', style: surfaceStyle(p) }, dialogBody(p, shell)));
}

/**
 * A native modal <dialog>. The liquid surface pours open from a drop; surface="matte" is for longer content.
 * Controlled with open, or uncontrolled with trigger and defaultOpen. ref reaches the <dialog>.
 */
export const Dialog = R.forwardRef<HTMLDialogElement, DialogProps>(function Dialog(p, ref) {
  const inner = Object.assign({}, p, { fref: ref }) as Inner;
  return p.surface === 'matte' ? h(MatteDialog, inner) : h(LiquidDialog, inner);
});
