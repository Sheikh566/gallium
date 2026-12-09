import * as React from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { h } from '../renderer/domHooks';
import { cx, omit } from '../renderer/util';
import { useGallium } from '../provider';

const R = React;

export interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
  /** Navigation content for the sidebar: a NavList, a brand, links. */
  sidebar?: ReactNode;
  /** Pinned to the top of the sidebar (a brand); the collapse toggle sits beside it. */
  sidebarHeader?: ReactNode;
  /** Pinned to the bottom of the sidebar (an account, settings). */
  sidebarFooter?: ReactNode;
  /** The sidebar landmark's accessible name. Default the provider's strings.sidebar, "Sidebar". */
  sidebarLabel?: string;
  /** The top bar: breadcrumbs, a search or command trigger, an account menu. */
  header?: ReactNode;
  /** A bottom tab bar shown instead of the sidebar below 768px, e.g. a stacked horizontal NavList. */
  mobileNav?: ReactNode;
  /** Shows a toggle that collapses the sidebar to a rail on wide screens. */
  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** The collapse toggle's accessible name. Default the provider's strings.toggleSidebar, "Toggle sidebar". */
  collapseLabel?: string;
  /** The skip link's text. Default the provider's strings.skipToMain, "Skip to main content". */
  skipLabel?: string;
  /** The id of the main landmark, the skip link's target. Default 'ga-main'. */
  mainId?: string;
  /** Default 248 (px for a number). */
  sidebarWidth?: number | string;
  /** Default 68 (px for a number). */
  collapsedWidth?: number | string;
  children?: ReactNode;
}

function len(v: number | string): string { return typeof v === 'number' ? v + 'px' : v; }

function Chevron(): React.ReactElement {
  return h('svg', { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true, focusable: 'false' },
    h('path', { d: 'M10 3.5 5.5 8l4.5 4.5', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }));
}

/**
 * AppShell: the matte frame of a dashboard. A skip link, a sidebar (complementary landmark) that can collapse to a rail,
 * a sticky top bar (banner), the main landmark, and an optional bottom tab bar that replaces the sidebar on phones.
 * No metal and no WebGL: the metal belongs to the controls inside it. ref reaches the root element.
 */
export const AppShell = R.forwardRef<HTMLDivElement, AppShellProps>(function AppShell(p, ref) {
  const strings = useGallium().strings;
  const ctrl = p.collapsed !== undefined;
  const [own, setOwn] = R.useState(!!p.defaultCollapsed);
  const collapsible = !!p.collapsible;
  const collapsed = collapsible && (ctrl ? !!p.collapsed : own);
  const mainId = p.mainId || 'ga-main';
  const sideId = R.useId() + 'side';
  const mainRef = R.useRef<HTMLElement>(null);
  const hasSidebar = p.sidebar != null || p.sidebarHeader != null || p.sidebarFooter != null;
  const hasMobile = p.mobileNav != null && p.mobileNav !== false;

  function toggle() {
    const next = !collapsed;
    if (!ctrl) setOwn(next);
    if (p.onCollapsedChange) p.onCollapsedChange(next);
  }

  const style: React.CSSProperties = Object.assign({
    '--ga-shell-sidebar-width': len(p.sidebarWidth != null ? p.sidebarWidth : 248),
    '--ga-shell-collapsed-width': len(p.collapsedWidth != null ? p.collapsedWidth : 68)
  } as React.CSSProperties, p.style);

  const rest = omit(p, ['sidebar', 'sidebarHeader', 'sidebarFooter', 'sidebarLabel', 'header', 'mobileNav', 'collapsible', 'collapsed',
    'defaultCollapsed', 'onCollapsedChange', 'collapseLabel', 'skipLabel', 'mainId', 'sidebarWidth', 'collapsedWidth', 'children',
    'className', 'style']);

  const toggleBtn = collapsible ? h('button', {
    type: 'button', className: 'ga-shell__collapse', 'aria-label': p.collapseLabel || strings.toggleSidebar,
    'aria-expanded': !collapsed, 'aria-controls': sideId, onClick: toggle
  }, h(Chevron)) : null;

  const aside = hasSidebar ? h('aside', { id: sideId, className: 'ga-shell__sidebar', 'aria-label': p.sidebarLabel || strings.sidebar },
    p.sidebarHeader != null || toggleBtn ? h('div', { className: 'ga-shell__sidebar-header' },
      p.sidebarHeader != null ? h('div', { className: 'ga-shell__brand' }, p.sidebarHeader) : null, toggleBtn) : null,
    h('div', { className: 'ga-shell__sidebar-body' }, p.sidebar),
    p.sidebarFooter != null ? h('div', { className: 'ga-shell__sidebar-footer' }, p.sidebarFooter) : null) : null;

  return h('div', Object.assign(rest, {
    ref, style,
    className: cx('ga-shell', !hasSidebar && 'ga-shell--no-sidebar', hasMobile && 'ga-shell--mobile-nav', p.className),
    'data-collapsed': collapsed ? '' : undefined
  }),
    h('a', { className: 'ga-shell__skip', href: '#' + mainId, onClick: () => { if (mainRef.current) mainRef.current.focus(); } },
      p.skipLabel || strings.skipToMain),
    aside,
    h('div', { className: 'ga-shell__body' },
      p.header != null ? h('header', { className: 'ga-shell__header' }, p.header) : null,
      h('main', { ref: mainRef, id: mainId, tabIndex: -1, className: 'ga-shell__main' }, p.children)),
    hasMobile ? h('div', { className: 'ga-shell__mobile-nav' }, p.mobileNav) : null);
});
