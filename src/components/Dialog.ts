import type { ReactElement, ReactNode } from 'react';
import * as React from 'react';
import { h, useConst, useLatest, useMetal, metalCanvas, animating, useIdSafe } from '../renderer/hooks';
import { Spring, addRipple, ripplesAlive } from '../renderer/spring';
import { RM } from '../renderer/motion';
import { cx, nextSeed } from '../renderer/util';
import type { DialogProps } from '../types';

const R = React;

// A native <dialog> (focus trap, Escape, top layer). The gallium surface pours open from a drop at its centre and drains
// back on close; the matte surface is for longer content, because body copy never sits on metal.

interface Shell {
  ref: { current: HTMLDialogElement | null };
  open: boolean;
  mounted: boolean;
  finish: () => void;
  downOnBackdrop: { current: boolean };
  titleId?: string;
}

function useDialogShell(p: DialogProps, onDrained?: () => void): Shell {
  const ref = R.useRef<HTMLDialogElement>(null), pr = useLatest(p), downOnBackdrop = R.useRef(false);
  const open = !!p.open;
  const [mounted, setMounted] = R.useState(open);
  R.useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open) { setMounted(true); if (!d.open) { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } } }
  }, [open]);
  R.useEffect(() => {
    const d = ref.current; if (!d) return;
    function onCancel(e: Event) { e.preventDefault(); pr.current.onClose && pr.current.onClose(); }
    d.addEventListener('cancel', onCancel);
    return () => { d.removeEventListener('cancel', onCancel); };
  }, []);
  function finish() {
    const d = ref.current;
    if (d && d.open) d.close();
    setMounted(false);
    onDrained && onDrained();
    p.onClosed && p.onClosed();
  }
  return { ref, open, mounted, finish, downOnBackdrop };
}

function dialogFrame(p: DialogProps, shell: Shell, surface: ReactNode): ReactElement {
  return h('dialog', {
    ref: shell.ref as React.Ref<HTMLDialogElement>, className: cx('ga-dialog', shell.open && 'is-open', p.className),
    'aria-labelledby': p.title ? shell.titleId : undefined, 'aria-label': p.title ? undefined : p['aria-label'],
    // Only a press that starts and ends on the backdrop closes it, so dragging a text selection out does not.
    onPointerDown: (e: React.PointerEvent) => { shell.downOnBackdrop.current = e.target === shell.ref.current; },
    onClick: (e: React.MouseEvent) => {
      const hit = e.target === shell.ref.current && shell.downOnBackdrop.current;
      shell.downOnBackdrop.current = false;
      if (hit && p.dismissible !== false) p.onClose && p.onClose();
    }
  }, surface);
}

function dialogBody(p: DialogProps, titleId: string): ReactElement {
  return h('div', { className: 'ga-dialog__body' },
    p.title ? h('h2', { id: titleId, className: 'ga-dialog__title' }, p.title) : null,
    p.children ? h('div', { className: 'ga-dialog__content' }, p.children) : null,
    p.actions ? h('div', { className: 'ga-dialog__actions' }, p.actions) : null);
}

function LiquidDialog(p: DialogProps): ReactElement {
  const titleId = useIdSafe('ga-dlg') + '-t';
  const host = R.useRef<HTMLDivElement>(null), cvs = R.useRef<HTMLCanvasElement>(null), pr = useLatest(p);
  const shell = useDialogShell(p);
  shell.titleId = titleId;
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
          k: 8, ripples: M.rip, wobble: 1.3, seed: M.seed, sag: 0.00005, center: [cx0, cy0], alloy: pr.current.alloy
        };
      }
    };
    return M;
  });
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
  const live = useMetal(host, cvs, M, [p.alloy]);
  // Without a running renderer there is no drain to wait for: close at once.
  R.useEffect(() => {
    if (!shell.open && shell.mounted && !animating(live)) { M.closing = false; M.spread.snap(0); fin.current(); }
  }, [shell.open, shell.mounted, live]);
  return dialogFrame(p, shell, h('div', { ref: host, className: cx('ga-dialog__surface', 'ga-dialog__surface--liquid', !live && 'ga-flat'), style: p.width ? { width: p.width } : undefined },
    metalCanvas(cvs), dialogBody(p, titleId)));
}

function MatteDialog(p: DialogProps): ReactElement {
  const titleId = useIdSafe('ga-dlg') + '-t';
  const shell = useDialogShell(p);
  shell.titleId = titleId;
  const fin = useLatest(shell.finish);
  R.useEffect(() => {
    if (!shell.open && shell.mounted) { const t = setTimeout(() => { fin.current(); }, RM ? 0 : 220); return () => { clearTimeout(t); }; }
  }, [shell.open]);
  return dialogFrame(p, shell, h('div', { className: 'ga-dialog__surface ga-dialog__surface--matte', style: p.width ? { width: p.width } : undefined }, dialogBody(p, titleId)));
}

/** A native modal <dialog>. The liquid surface pours open from a drop; surface="matte" is for longer content. */
export function Dialog(p: DialogProps): ReactElement {
  return p.surface === 'matte' ? h(MatteDialog, p) : h(LiquidDialog, p);
}
