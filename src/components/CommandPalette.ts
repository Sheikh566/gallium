import type { HTMLAttributes, ReactNode } from 'react';
import * as React from 'react';
import { h, useForkRef, useLatest, useIsoLayoutEffect, useMetal, metalCanvas } from '../renderer/hooks';
import { cx, omit, chain } from '../renderer/util';
import { trackModal, releaseModal } from './modal';
import { useGallium } from '../provider';
import { useRowBead } from './rowBead';
import type { Alloy } from '../types';
import { useSurfaceAlloy } from './surfaceAlloy';

const R = React;

export interface CommandItem {
  id: string;
  label: string;
  description?: string;
  /** Items with the same group are listed together under its name, in the order groups first appear. */
  group?: string;
  /** Extra words that find the item. */
  keywords?: string[];
  /** A hint such as "⌘ S", shown at the end. */
  shortcut?: string;
  icon?: ReactNode;
  disabled?: boolean;
  onSelect: () => void;
}

export interface CommandPaletteProps extends Omit<HTMLAttributes<HTMLDialogElement>, 'children' | 'onSelect'> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  items: CommandItem[];
  /** Toggles it with Cmd+K or Ctrl+K anywhere on the page. Default true. */
  shortcut?: boolean;
  /** Default: the provider's searchCommands string ("Type a command or search…"). */
  placeholder?: string;
  /** Shown when nothing matches. Default: the provider's noCommands string ("No matching commands"). */
  emptyText?: ReactNode;
  /** Names the palette. Default: the provider's commandPalette string. */
  label?: string;
  /** Controls the search text. */
  query?: string;
  onQueryChange?: (q: string) => void;
  /** Which items match. Default: every word of the query appears in the label, description, keywords or group. false shows every item (server-side search). */
  filter?: ((item: CommandItem, query: string) => boolean) | false;
  footer?: ReactNode;
  /** The alloy of the bead under the active command. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
  alloy?: Alloy;
}

const OWN = ['open', 'defaultOpen', 'onOpenChange', 'items', 'shortcut', 'placeholder', 'emptyText', 'label', 'query', 'onQueryChange',
  'filter', 'footer', 'alloy', 'className', 'aria-label'];

const SEARCH = h('svg', { viewBox: '0 0 20 20', width: 18, height: 18, fill: 'none', 'aria-hidden': true, focusable: 'false' },
  h('circle', { cx: 9, cy: 9, r: 5.5, stroke: 'currentColor', strokeWidth: 1.5 }),
  h('path', { d: 'M13 13l3.5 3.5', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }));

export function matchCommand(it: CommandItem, q: string): boolean {
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = [it.label, it.description || '', it.group || ''].concat(it.keywords || []).join(' ').toLowerCase();
  return words.every((w) => hay.indexOf(w) >= 0);
}

/**
 * A command palette on a native modal <dialog>: a search input over a grouped list of commands. Cmd+K or Ctrl+K
 * toggles it; arrow keys, Home and End move the highlight, Enter runs the command and closes, Escape closes and returns
 * focus. The surface is matte, for reading and typing; one gallium bead follows the active command. ref reaches the <dialog>.
 */
export const CommandPalette = R.forwardRef<HTMLDialogElement, CommandPaletteProps>(function CommandPalette(p, ref) {
  const g = useGallium();
  const ctrl = p.open !== undefined;
  const st = R.useState(!!p.defaultOpen);
  const open = ctrl ? !!p.open : st[0];
  const openRef = useLatest(open), pr = useLatest(p);
  const qCtrl = p.query !== undefined;
  const [qSt, setQSt] = R.useState('');
  const query = qCtrl ? p.query || '' : qSt;
  const [active, setActive] = R.useState(-1);

  const auto = R.useId();
  const listId = auto + '-list', inputId = auto + '-input';
  const dlg = R.useRef<HTMLDialogElement>(null), input = R.useRef<HTMLInputElement>(null), list = R.useRef<HTMLDivElement>(null);
  const rows = R.useRef<Record<string, HTMLDivElement | null>>({}), returnTo = R.useRef<HTMLElement | null>(null), down = R.useRef(false);
  const surface = R.useRef<HTMLDivElement>(null), cvs = R.useRef<HTMLCanvasElement>(null);
  const bead = useRowBead(surface, list);
  const alloy = useSurfaceAlloy(p.alloy, bead);

  const setOpen = R.useCallback((v: boolean) => {
    if (v === openRef.current) return;
    const q = pr.current;
    if (v) { const a = document.activeElement; returnTo.current = a instanceof HTMLElement && a !== document.body ? a : null; }
    if (q.open === undefined) st[1](v);
    q.onOpenChange && q.onOpenChange(v);
  }, []);

  function setQuery(v: string) {
    if (!qCtrl) setQSt(v);
    const c = pr.current.onQueryChange; c && c(v);
  }

  const f = p.filter;
  const { groups, flat, sig } = R.useMemo(() => {
    const matched = (p.items || []).filter((it) => f === false || (f ? f(it, query) : matchCommand(it, query)));
    const groups: Array<{ name: string; items: CommandItem[] }> = [];
    const byName: Record<string, { name: string; items: CommandItem[] }> = {};
    matched.forEach((it) => {
      const name = it.group || '';
      if (!byName[name]) { byName[name] = { name, items: [] }; if (name) groups.push(byName[name]); else groups.unshift(byName[name]); }
      byName[name].items.push(it);
    });
    const flat: CommandItem[] = [];
    groups.forEach((gr) => { gr.items.forEach((it) => { flat.push(it); }); });
    return { groups, flat, sig: query + '\u0000' + flat.map((it) => it.id).join('\u0000') };
  }, [p.items, f, query]);
  const ok = (i: number) => !!flat[i] && !flat[i].disabled;
  function step(from: number, d: number) { for (let i = from + d; i >= 0 && i < flat.length; i += d) if (ok(i)) return i; return ok(from) ? from : -1; }
  const first = () => step(-1, 1), last = () => step(flat.length, -1);

  useIsoLayoutEffect(() => { setActive(open ? first() : -1); }, [sig, open]);

  useIsoLayoutEffect(() => {
    const d = dlg.current; if (!d) return;
    if (open) {
      if (!returnTo.current) { const a = document.activeElement; returnTo.current = a instanceof HTMLElement && a !== document.body && !d.contains(a) ? a : null; }
      if (!d.open) { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } }
      trackModal(d);
      if (!qCtrl) setQSt('');
      input.current && input.current.focus();
    } else if (d.open || d.hasAttribute('open')) {
      d.close();
      releaseModal(d);
      const r = returnTo.current; returnTo.current = null;
      const a = document.activeElement;
      if (r && r.isConnected && (!a || a === document.body || d.contains(a))) r.focus();
    }
  }, [open]);
  R.useEffect(() => {
    const d = dlg.current; if (!d) return;
    function onCancel(e: Event) { e.preventDefault(); setOpen(false); }
    function onClose() { releaseModal(d); if (openRef.current) setOpen(false); }
    d.addEventListener('cancel', onCancel);
    d.addEventListener('close', onClose);
    return () => { d.removeEventListener('cancel', onCancel); d.removeEventListener('close', onClose); releaseModal(d); };
  }, []);
  R.useEffect(() => {
    if (p.shortcut === false) return;
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); setOpen(!openRef.current); }
    }
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); };
  }, [p.shortcut]);

  const activeItem = flat[active];
  useIsoLayoutEffect(() => {
    const sc = list.current, el = activeItem ? rows.current[activeItem.id] : null;
    if (!sc || !el) return;
    if (el.offsetTop < sc.scrollTop) sc.scrollTop = el.offsetTop;
    else if (el.offsetTop + el.offsetHeight > sc.scrollTop + sc.clientHeight) sc.scrollTop = el.offsetTop + el.offsetHeight - sc.clientHeight;
  }, [active]);
  useIsoLayoutEffect(() => {
    if (!open) bead.hide();
    else bead.follow(activeItem ? activeItem.id : null, activeItem ? rows.current[activeItem.id] : null);
  });
  const live = useMetal(surface, cvs, bead, [alloy]);

  function run(it: CommandItem | undefined) {
    if (!it || it.disabled) return;
    setOpen(false);
    it.onSelect();
  }
  function onKey(e: React.KeyboardEvent<HTMLInputElement>) {
    const k = e.key;
    if (k === 'ArrowDown') { e.preventDefault(); setActive(active < 0 ? first() : step(active, 1)); }
    else if (k === 'ArrowUp') { e.preventDefault(); setActive(active < 0 ? last() : step(active, -1)); }
    else if (k === 'Home' && flat.length) { e.preventDefault(); setActive(first()); }
    else if (k === 'End' && flat.length) { e.preventDefault(); setActive(last()); }
    else if (k === 'Enter') { e.preventDefault(); run(activeItem); }
    else if (k === 'Escape') { e.preventDefault(); setOpen(false); }
  }

  const fork = useForkRef(dlg, ref);
  const name = p['aria-label'] || p.label || g.strings.commandPalette;
  const rest = omit(p, OWN);
  let n = -1;
  const body = open ? h('div', { ref: surface, className: cx('ga-cmd__surface', !live && 'ga-flat') },
    metalCanvas(cvs),
    h('div', { className: 'ga-cmd__search' },
      h('span', { className: 'ga-cmd__search-icon', 'aria-hidden': true }, SEARCH),
      h('input', {
        ref: input, id: inputId, type: 'text', className: 'ga-cmd__input', role: 'combobox', value: query,
        placeholder: p.placeholder || g.strings.searchCommands, autoComplete: 'off', spellCheck: false,
        'aria-label': name, 'aria-autocomplete': 'list', 'aria-expanded': true, 'aria-controls': listId,
        'aria-activedescendant': activeItem ? auto + '-' + activeItem.id : undefined,
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => { setQuery(e.target.value); },
        onKeyDown: onKey
      })),
    h('div', { ref: list, id: listId, role: 'listbox', 'aria-label': name, className: 'ga-cmd__list', onScroll: bead.refresh },
      groups.map((gr) => {
        const items = gr.items.map((it) => {
          const i = ++n, on = i === active;
          return h('div', {
            key: it.id, id: auto + '-' + it.id, role: 'option', 'aria-selected': on, 'aria-disabled': it.disabled || undefined,
            'data-disabled': it.disabled ? '' : undefined,
            ref: (el: HTMLDivElement | null): void => { rows.current[it.id] = el; },
            className: cx('ga-cmd__item', on && 'is-active'),
            onPointerMove: () => { if (!on && ok(i)) setActive(i); },
            onMouseDown: (e: React.MouseEvent) => { e.preventDefault(); },
            onClick: () => { run(it); }
          },
            it.icon ? h('span', { className: 'ga-cmd__icon', 'aria-hidden': true }, it.icon) : null,
            h('span', { className: 'ga-cmd__text' },
              h('span', { className: 'ga-cmd__label' }, it.label),
              it.description ? h('span', { className: 'ga-cmd__desc' }, it.description) : null),
            it.shortcut ? h('kbd', { className: 'ga-cmd__shortcut' }, it.shortcut) : null);
        });
        if (!gr.name) return h(R.Fragment, { key: '__ungrouped' }, items);
        const gid = auto + '-g-' + gr.name.replace(/\s+/g, '-');
        return h('div', { key: 'g:' + gr.name, role: 'group', 'aria-labelledby': gid, className: 'ga-cmd__group' },
          h('div', { id: gid, className: 'ga-cmd__group-label' }, gr.name),
          items);
      })),
    !flat.length ? h('div', { className: 'ga-cmd__empty', role: 'status' }, p.emptyText != null ? p.emptyText : g.strings.noCommands) : null,
    p.footer != null ? h('div', { className: 'ga-cmd__footer' }, p.footer) : null) : null;

  return h('dialog', Object.assign(rest, {
    ref: fork, className: cx('ga-cmd', open && 'is-open', p.className), 'aria-label': name, 'data-state': open ? 'open' : 'closed',
    onPointerDown: chain((e: React.PointerEvent) => { down.current = e.target === dlg.current; }, p.onPointerDown),
    onClick: chain((e: React.MouseEvent) => { const hit = e.target === dlg.current && down.current; down.current = false; if (hit) setOpen(false); }, p.onClick)
  }), body);
});
