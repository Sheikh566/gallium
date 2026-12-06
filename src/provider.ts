// App-wide defaults: wrap the app (or part of it) in <GalliumProvider> to set the alloy, the control size and the
// built-in strings once. Props on a component always win; nested providers override their parent's values.
import * as React from 'react';
import type { ReactElement, ReactNode } from 'react';
import type { Alloy } from './types';

const R = React;

/** The words Gallium writes itself. Translate them here. */
export interface GalliumStrings {
  /** Spinner and loading Button name. Default "Loading". */
  loading: string;
  /** Toast close button. Default "Dismiss". */
  dismiss: string;
  /** Drawer, Alert and Popover close buttons. Default "Close". */
  close: string;
  /** The landmark around stacked toasts. Default "Notifications". */
  notifications: string;
  /** NumberInput steppers. Default "Increase" / "Decrease". */
  increase: string;
  decrease: string;
  /** Range Slider thumbs. Default "Minimum" / "Maximum". */
  minimum: string;
  maximum: string;
  /** Textarea counter; {n} is the number left. Default "{n} characters left". */
  charactersLeft: string;
  /** Pagination. Defaults "Pagination", "Previous page", "Next page", "Page {n}". */
  pagination: string;
  previousPage: string;
  nextPage: string;
  page: string;
  /** Breadcrumbs landmark and its collapsed-levels button. Defaults "Breadcrumb", "Show {n} more levels". */
  breadcrumb: string;
  showMore: string;
  /** Stepper: read after a finished step. Default "completed". */
  completed: string;
  /** Avatar status dots. */
  online: string;
  away: string;
  busy: string;
  offline: string;
}

/** Fills {n} in a string from GalliumStrings. */
export function fill(s: string, n: number): string {
  return s.replace(/\{n\}/g, String(n));
}

export interface GalliumDefaults {
  alloy?: Alloy;
  size?: 'sm' | 'md' | 'lg';
  strings?: Partial<GalliumStrings>;
}

export interface GalliumProviderProps extends GalliumDefaults {
  children?: ReactNode;
}

interface Resolved { alloy?: Alloy; size?: 'sm' | 'md' | 'lg'; strings: GalliumStrings }

const STRINGS: GalliumStrings = {
  loading: 'Loading', dismiss: 'Dismiss', close: 'Close', notifications: 'Notifications',
  increase: 'Increase', decrease: 'Decrease', minimum: 'Minimum', maximum: 'Maximum', charactersLeft: '{n} characters left',
  pagination: 'Pagination', previousPage: 'Previous page', nextPage: 'Next page', page: 'Page {n}',
  breadcrumb: 'Breadcrumb', showMore: 'Show {n} more levels', completed: 'completed',
  online: 'Online', away: 'Away', busy: 'Busy', offline: 'Offline'
};
const Ctx = R.createContext<Resolved>({ strings: STRINGS });

/** Sets defaults for every Gallium component inside it. */
export function GalliumProvider(p: GalliumProviderProps): ReactElement {
  const parent = R.useContext(Ctx);
  const s = p.strings;
  const value = R.useMemo<Resolved>(() => ({
    alloy: p.alloy || parent.alloy,
    size: p.size || parent.size,
    strings: s ? Object.assign({}, parent.strings, s) : parent.strings
  }), [parent, p.alloy, p.size, s && JSON.stringify(s)]);
  return R.createElement(Ctx.Provider, { value }, p.children);
}

/** The nearest provider's defaults (or the built-in ones). */
export function useGallium(): Resolved {
  return R.useContext(Ctx);
}
