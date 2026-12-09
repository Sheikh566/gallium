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
  /** DataTable. Defaults "Select all rows", "Select row {n}" ({n} is the row id), "No results", "Loading". */
  selectAllRows: string;
  selectRow: string;
  noResults: string;
  loadingTable: string;
  /** Combobox. Defaults "Clear selection", "Remove {item}", "No matching options", "Select an option." (required and empty). */
  clearSelection: string;
  removeItem: string;
  noOptions: string;
  selectOption: string;
  /** DateRangePicker month arrows. Defaults "Previous month", "Next month". */
  previousMonth: string;
  nextMonth: string;
  /** DateRangePicker trigger placeholders. Defaults "Choose a date", "Choose a date range". */
  chooseDate: string;
  chooseDateRange: string;
  /** DateRangePicker status while a range is picked. Defaults "Choose a start date", "Choose an end date". */
  chooseStartDate: string;
  chooseEndDate: string;
  /** DateRangePicker presets: the group's name and the built-in ones. */
  datePresets: string;
  presetToday: string;
  presetYesterday: string;
  presetLast7Days: string;
  presetLast30Days: string;
  presetThisMonth: string;
  /** DateRangePicker clear button. Default "Clear". */
  clearDate: string;
  /** DateRangePicker form messages for a value outside min or max; {date} is the bound. */
  dateTooEarly: string;
  dateTooLate: string;
  /** CommandPalette. Defaults "Command palette", "Type a command or search…", "No matching commands". */
  commandPalette: string;
  searchCommands: string;
  noCommands: string;
  /** AppShell. Defaults "Skip to main content", "Sidebar", "Toggle sidebar". */
  skipToMain: string;
  sidebar: string;
  toggleSidebar: string;
  /** NumberInput, while the text is not a number. Default "Enter a valid number". */
  invalidNumber: string;
}

export function fill(s: string, n: number): string {
  return s.replace(/\{n\}/g, String(n));
}

export function fillToken(s: string, key: string, value: string | number): string {
  return s.split('{' + key + '}').join(String(value));
}

export interface GalliumDefaults {
  /**
   * The alloy of every component inside that takes an alloy prop, when it sets none. Any built-in alloy, or one your
   * tokens define with --<name>-f0. Without it, those components and the ones with no alloy prop (Toggle, Slider,
   * Checkbox and the rest) follow the scope's --alloy, else gallium.
   */
  alloy?: Alloy;
  size?: 'sm' | 'md' | 'lg';
  strings?: Partial<GalliumStrings>;
  /**
   * "metal" (default) draws surfaces with the WebGL2 renderer; "flat" gives every surface inside its matte CSS look and
   * never starts WebGL. A nested provider can switch back, e.g. one metal call to action inside a flat page.
   */
  mode?: 'metal' | 'flat';
  /** False stops surfaces inside from redrawing as the pointer moves the reflected room. Default true. */
  roomTracking?: boolean;
  /**
   * Spacing for the components inside, read from useGallium(). Default "comfortable". When set, the provider also wraps
   * its children in a display: contents element with data-density, so the [data-density] CSS follows it.
   */
  density?: 'comfortable' | 'compact';
}

export interface GalliumProviderProps extends GalliumDefaults {
  children?: ReactNode;
}

interface Resolved {
  alloy?: Alloy;
  size?: 'sm' | 'md' | 'lg';
  strings: GalliumStrings;
  mode: 'metal' | 'flat';
  roomTracking: boolean;
  density: 'comfortable' | 'compact';
}

const STRINGS: GalliumStrings = {
  loading: 'Loading', dismiss: 'Dismiss', close: 'Close', notifications: 'Notifications',
  increase: 'Increase', decrease: 'Decrease', minimum: 'Minimum', maximum: 'Maximum', charactersLeft: '{n} characters left',
  pagination: 'Pagination', previousPage: 'Previous page', nextPage: 'Next page', page: 'Page {n}',
  breadcrumb: 'Breadcrumb', showMore: 'Show {n} more levels', completed: 'completed',
  online: 'Online', away: 'Away', busy: 'Busy', offline: 'Offline',
  selectAllRows: 'Select all rows', selectRow: 'Select row {n}', noResults: 'No results', loadingTable: 'Loading',
  clearSelection: 'Clear selection', removeItem: 'Remove {item}', noOptions: 'No matching options', selectOption: 'Select an option.',
  previousMonth: 'Previous month', nextMonth: 'Next month', chooseDate: 'Choose a date', chooseDateRange: 'Choose a date range',
  chooseStartDate: 'Choose a start date', chooseEndDate: 'Choose an end date', datePresets: 'Presets',
  presetToday: 'Today', presetYesterday: 'Yesterday', presetLast7Days: 'Last 7 days', presetLast30Days: 'Last 30 days',
  presetThisMonth: 'This month', clearDate: 'Clear', dateTooEarly: 'Choose {date} or later.', dateTooLate: 'Choose {date} or earlier.',
  commandPalette: 'Command palette', searchCommands: 'Type a command or search…', noCommands: 'No matching commands',
  skipToMain: 'Skip to main content', sidebar: 'Sidebar', toggleSidebar: 'Toggle sidebar', invalidNumber: 'Enter a valid number'
};
const Ctx = R.createContext<Resolved>({ strings: STRINGS, mode: 'metal', roomTracking: true, density: 'comfortable' });

/** Sets defaults for every Gallium component inside it. */
export function GalliumProvider(p: GalliumProviderProps): ReactElement {
  const parent = R.useContext(Ctx);
  const s = p.strings;
  const value = R.useMemo<Resolved>(() => ({
    alloy: p.alloy || parent.alloy,
    size: p.size || parent.size,
    strings: s ? Object.assign({}, parent.strings, s) : parent.strings,
    mode: p.mode || parent.mode,
    roomTracking: p.roomTracking == null ? parent.roomTracking : p.roomTracking,
    density: p.density || parent.density
  }), [parent, p.alloy, p.size, s && JSON.stringify(s), p.mode, p.roomTracking, p.density]);
  const children = p.density
    ? R.createElement('div', { 'data-density': p.density, style: { display: 'contents' } }, p.children)
    : p.children;
  return R.createElement(Ctx.Provider, { value }, children);
}

/** The nearest provider's defaults (or the built-in ones). */
export function useGallium(): Resolved {
  return R.useContext(Ctx);
}
