import * as React from 'react';
import { createPortal } from 'react-dom';
import { h, useIsoLayoutEffect, useForkRef } from '../renderer/hooks';
import { MODAL_OPEN, MODAL_CLOSE, getActiveModal } from './modal';
import { cx, omit } from '../renderer/util';
import { useGallium } from '../provider';
import { Toast } from './Toast';
import { Button } from './Button';
import { subscribe, getToasts, getServerToasts, setMaxShown, dismiss, remove, durationFor } from './toastStore';
import type { ToasterProps } from '../types';

const R = React;

export { toast } from './toastStore';

/**
 * The fixed region that shows the toasts queued with toast(). Mount one per app, near the root. Up to max toasts show
 * at once, newest nearest the edge; the rest wait and appear as earlier ones drain away.
 *
 * While a modal Dialog or Drawer is open, the region renders inside that <dialog> (through a portal): showModal() makes
 * everything outside it inert, so a toast's action and dismiss buttons would not take clicks or focus otherwise.
 */
export const Toaster = R.forwardRef<HTMLElement, ToasterProps>(function Toaster(p, ref) {
  const g = useGallium();
  const list = R.useSyncExternalStore(subscribe, getToasts, getServerToasts);
  const max = Math.max(1, Math.floor(p.max == null ? 3 : p.max));
  const placement = p.placement || 'bottom-end';
  useIsoLayoutEffect(() => { setMaxShown(max); }, [max]);
  R.useEffect(() => () => { setMaxShown(0); }, []);
  // The top layer: as a manual popover the region shows above a modal Dialog or Drawer (which sit in the top layer, above
  // any z-index). A modal opened later goes above it, so the shell announces each opening and the region re-raises.
  const sec = R.useRef<HTMLElement>(null), fork = useForkRef<HTMLElement>(sec, ref);
  const [modal, setModal] = R.useState<HTMLDialogElement | null>(null);
  useIsoLayoutEffect(() => {
    const sync = () => { setModal(getActiveModal()); };
    sync();
    document.addEventListener(MODAL_OPEN, sync);
    document.addEventListener(MODAL_CLOSE, sync);
    return () => { document.removeEventListener(MODAL_OPEN, sync); document.removeEventListener(MODAL_CLOSE, sync); };
  }, []);
  useIsoLayoutEffect(() => {
    const el = sec.current as (HTMLElement & { showPopover?: () => void; hidePopover?: () => void }) | null;
    if (!el || typeof el.showPopover !== 'function') return;
    el.setAttribute('popover', 'manual');
    const raise = () => { try { if (el.matches(':popover-open')) el.hidePopover!(); el.showPopover!(); } catch (e) {} };
    raise();
    document.addEventListener(MODAL_OPEN, raise);
    return () => { document.removeEventListener(MODAL_OPEN, raise); try { el.hidePopover!(); } catch (e) {} };
  }, [modal]);
  const shown = list.slice(0, max);
  R.useEffect(() => { getToasts().slice(max).forEach((r) => { if (!r.open) remove(r.id); }); }, [list, max]);
  const rest = omit(p, ['placement', 'max', 'gap', 'alloy', 'className', 'style']);
  const region = h('section', Object.assign(rest, {
    ref: fork, 'aria-label': p['aria-label'] || g.strings.notifications, 'data-placement': placement,
    className: cx('ga-toaster', 'ga-toaster--' + placement, p.className),
    style: Object.assign({ '--ga-toaster-gap': (p.gap == null ? 12 : p.gap) + 'px' }, p.style)
  }),
    h('ol', { className: 'ga-toaster__list' }, shown.map((r) => h('li', { key: r.id, className: 'ga-toaster__item', 'data-toast-id': r.id },
      h(Toast, {
        children: r.message, open: r.open, tone: r.tone, duration: durationFor(r), alloy: p.alloy, dismissible: r.dismissible,
        onDismiss: () => dismiss(r.id), onClosed: () => remove(r.id),
        action: r.action ? h(Button, {
          variant: 'quiet', size: 'sm', className: 'ga-toast__action', children: r.action.label,
          onClick: () => { const a = r.action; a && a.onClick(); dismiss(r.id); }
        }) : null
      })))));
  return modal && modal.isConnected ? createPortal(region, modal) : region;
});
