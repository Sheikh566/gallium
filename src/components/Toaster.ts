import * as React from 'react';
import { h, useIsoLayoutEffect, useForkRef } from '../renderer/hooks';
import { MODAL_OPEN } from './modal';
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
  useIsoLayoutEffect(() => {
    const el = sec.current as (HTMLElement & { showPopover?: () => void; hidePopover?: () => void }) | null;
    if (!el || typeof el.showPopover !== 'function') return;
    el.setAttribute('popover', 'manual');
    const raise = () => { try { if (el.matches(':popover-open')) el.hidePopover!(); el.showPopover!(); } catch (e) {} };
    raise();
    document.addEventListener(MODAL_OPEN, raise);
    return () => { document.removeEventListener(MODAL_OPEN, raise); try { el.hidePopover!(); } catch (e) {} };
  }, []);
  const shown = list.slice(0, max);
  // A toast that was draining when a lower max pushed it out of view would come back already closed and never finish:
  // drop it now. Draining toasts in view finish as usual.
  R.useEffect(() => { getToasts().slice(max).forEach((r) => { if (!r.open) remove(r.id); }); }, [list, max]);
  const rest = omit(p, ['placement', 'max', 'gap', 'alloy', 'className', 'style']);
  return h('section', Object.assign(rest, {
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
});
