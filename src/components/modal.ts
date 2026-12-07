// The shell Dialog and Drawer share: a native modal <dialog> (focus trap, Escape, top layer), controlled through open or
// uncontrolled through trigger and defaultOpen. The component draws the surface and decides when a close has finished
// (after a drain or a slide) by calling finish(); the shell then closes the element and returns focus.
import type { ReactElement, ReactNode } from 'react';
import * as React from 'react';
import { h, useLatest, useForkRef, useIdSafe } from '../renderer/hooks';
import { chain, omit } from '../renderer/util';
import type { ModalProps, ModalSlot } from '../types';

const R = React;

/** Dispatched on document after a modal Dialog or Drawer opens, so a Toaster can stay above it. */
export const MODAL_OPEN = 'ga-modal-open';

const OWN = ['open', 'defaultOpen', 'onOpenChange', 'trigger', 'onClose', 'onClosed', 'title', 'description', 'children', 'actions',
  'dismissible', 'alloy', 'className', 'role', 'size', 'surface', 'width', 'side', 'id', 'onPointerDown', 'onClick',
  'aria-label', 'aria-labelledby', 'aria-describedby', 'fref'];

export interface Shell {
  ref: { current: HTMLDialogElement | null };
  /** True while it should be open. */
  open: boolean;
  /** True while open or still closing (draining, sliding out). */
  mounted: boolean;
  /** Asks to close: Escape, the backdrop, a close button or close(). */
  close: () => void;
  /** Ends a close: closes the element, returns focus, calls onClosed. Call it once the exit animation is done. */
  finish: () => void;
  ids: { title: string; desc: string; content: string };
  /** The trigger, cloned with its opening click and ARIA. */
  trigger: ReactNode;
  /** Renders children or actions, which may be a function of close(). */
  slot: (s: ModalSlot | undefined) => ReactNode;
  /** Props for the <dialog>: the user's attributes, ref, labelling, data-state and the backdrop press. */
  attrs: (own: Record<string, any>) => Record<string, any>;
}

function join(...ids: Array<string | null | undefined | false>): string | undefined {
  const s = ids.filter(Boolean).join(' ');
  return s || undefined;
}

export function useModalShell(p: ModalProps & { role?: string }, fref: React.Ref<HTMLDialogElement> | undefined, dismissDefault: boolean): Shell {
  const ref = R.useRef<HTMLDialogElement>(null), pr = useLatest(p), down = R.useRef(false), selfClose = R.useRef(false), returnTo = R.useRef<HTMLElement | null>(null);
  const ctrl = p.open !== undefined;
  const st = R.useState(!!p.defaultOpen), setSt = st[1];
  const open = ctrl ? !!p.open : st[0];
  const openRef = useLatest(open);
  const [mounted, setMounted] = R.useState(open);
  const base = useIdSafe('ga-dlg');
  const id = p.id || base + '-d';
  const ids = { title: base + '-t', desc: base + '-x', content: base + '-c' };

  // Only refs inside, so the listeners registered once below always act on the current props.
  const close = R.useCallback(() => {
    const q = pr.current;
    if (!(q.open !== undefined ? q.open : openRef.current)) return;
    if (q.open === undefined) setSt(false);
    q.onOpenChange && q.onOpenChange(false);
    q.onClose && q.onClose();
  }, []);
  function openFrom(el: HTMLElement | null) {
    const q = pr.current;
    if (openRef.current) return;
    returnTo.current = el;
    if (q.open === undefined) setSt(true);
    q.onOpenChange && q.onOpenChange(true);
  }

  R.useEffect(() => {
    const d = ref.current; if (!d || !open) return;
    if (!returnTo.current) {
      const a = document.activeElement;
      returnTo.current = a instanceof HTMLElement && a !== document.body && !d.contains(a) ? a : null;
    }
    setMounted(true);
    if (!d.open) { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } }
    document.dispatchEvent(new Event(MODAL_OPEN));
  }, [open]);
  R.useEffect(() => {
    const d = ref.current; if (!d) return;
    function onCancel(e: Event) { e.preventDefault(); close(); }
    // Some browsers close the element themselves (a second Escape without user activation): keep the state in step.
    function onNativeClose() {
      // Our own close() queues this event; if onClosed reopened the dialog meanwhile, it must not close it again.
      if (selfClose.current) { selfClose.current = false; return; }
      if (openRef.current) close();
    }
    d.addEventListener('cancel', onCancel);
    d.addEventListener('close', onNativeClose);
    return () => { d.removeEventListener('cancel', onCancel); d.removeEventListener('close', onNativeClose); };
  }, []);

  function finish() {
    if (openRef.current) return; // reopened while it was closing
    const d = ref.current;
    if (d && d.open) { selfClose.current = true; d.close(); }
    setMounted(false);
    // showModal() returns focus on close in current browsers; this covers the rest (and the stand-in in tests).
    const r = returnTo.current; returnTo.current = null;
    const a = document.activeElement;
    if (r && r.isConnected && (!a || a === document.body || (d && d.contains(a)))) r.focus();
    // The opener is gone (a bulk bar that unmounted, say): focus must not stay on a button in the closed dialog,
    // so onClosed sees it on the body and can move it somewhere sensible.
    else if (a && d && d.contains(a)) (a as HTMLElement).blur();
    pr.current.onClosed && pr.current.onClosed();
  }

  const t = p.trigger;
  const trigger = t && R.isValidElement(t) ? R.cloneElement(t as ReactElement<any>, {
    'aria-haspopup': 'dialog', 'aria-expanded': open, 'aria-controls': open ? id : undefined,
    onClick: chain((e: React.MouseEvent<HTMLElement>) => { openFrom(e.currentTarget); }, (t.props as any).onClick)
  }) : null;

  const fork = useForkRef(ref, fref);
  const alert = p.role === 'alertdialog';
  const dismissible = p.dismissible !== undefined ? p.dismissible : dismissDefault && !alert;
  function attrs(own: Record<string, any>) {
    const hasKids = p.children != null && p.children !== false;
    return Object.assign(omit(p, OWN), {
      ref: fork, id, role: alert ? 'alertdialog' : undefined,
      'aria-labelledby': p.title ? ids.title : p['aria-labelledby'], 'aria-label': p.title ? undefined : p['aria-label'],
      'aria-describedby': join(p['aria-describedby'], p.description ? ids.desc : null, alert && hasKids && ids.content),
      'data-state': open ? 'open' : 'closed',
      // Only a press that starts and ends on the backdrop closes it, so dragging a text selection out does not.
      onPointerDown: chain((e: React.PointerEvent) => { down.current = e.target === ref.current; }, p.onPointerDown),
      onClick: chain((e: React.MouseEvent<HTMLDialogElement>) => {
        const hit = e.target === ref.current && down.current;
        down.current = false;
        if (hit && dismissible) close();
      }, p.onClick)
    }, own);
  }
  const slot = (s: ModalSlot | undefined): ReactNode => typeof s === 'function' ? s(close) : s;
  return { ref, open, mounted, close, finish, ids, trigger, slot, attrs };
}

/** The dialog with its trigger before it, when there is one. */
export function withTrigger(shell: Shell, dialog: ReactElement): ReactElement {
  return shell.trigger ? h(R.Fragment, null, shell.trigger, dialog) : dialog;
}
