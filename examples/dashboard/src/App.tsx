import { useEffect, useRef, useState, type JSX } from 'react';
import {
  GalliumProvider,
  Toaster,
  Breadcrumbs,
  TextField,
  Segmented,
  Menu,
  Avatar,
  Popover,
  Button,
  Badge,
  NavList,
  CommandPalette,
  toast,
  type CommandItem
} from '@sheikh566/gallium';
import { batches } from './data';
import { IconBell, IconFlask, IconGrid, IconLayers, IconPlus, IconSearch, IconSliders } from './icons';
import { NewBatchDialog } from './NewBatchDialog';
import { Overview } from './views/Overview';
import { Batches } from './views/Batches';
import { Vessels } from './views/Vessels';
import { Settings, type Density, type SurfaceMode } from './views/Settings';

type View = 'overview' | 'batches' | 'vessels' | 'settings';
type Theme = 'auto' | 'light' | 'dark';

const activeBatches = batches.filter((b) => b.status === 'pouring' || b.status === 'cooling').length;

const nav: { id: View; label: string; icon: JSX.Element; count?: number; countLabel?: string }[] = [
  { id: 'overview', label: 'Overview', icon: <IconGrid /> },
  { id: 'batches', label: 'Batches', icon: <IconLayers />, count: activeBatches, countLabel: 'active' },
  { id: 'vessels', label: 'Vessels', icon: <IconFlask /> },
  { id: 'settings', label: 'Settings', icon: <IconSliders /> }
];

const notifications = [
  { tone: 'brass', badge: 'Warning', title: 'Ladle 4 above range', meta: '34.6 °C · 14:18', unread: true },
  { tone: 'rust', badge: 'Fault', title: 'Mould line sensor offline', meta: 'No reading since 13:02', unread: true },
  { tone: 'patina', badge: 'Done', title: 'Ga-2026-043 passed assay', meta: '99.993 % · 13:55', unread: false }
] as const;

const titles: Record<View, string> = {
  overview: 'Overview',
  batches: 'Batches',
  vessels: 'Vessels',
  settings: 'Settings'
};

const views = Object.keys(titles) as View[];
const hashView = (hash: string) => hash.slice(1).split('?')[0];
const parseView = (hash: string): View => (views.includes(hashView(hash) as View) ? (hashView(hash) as View) : 'overview');
const hashQuery = (hash: string) => new URLSearchParams(hash.includes('?') ? hash.slice(hash.indexOf('?') + 1) : '').get('q') ?? '';

function readPref<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return allowed.includes(v as T) ? (v as T) : fallback;
  } catch {
    return fallback;
  }
}
function savePref(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch {}
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const shortcutHint = isMac ? '⌘ K' : 'Ctrl K';

function useMedia(q: string) {
  const [on, setOn] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const m = matchMedia(q);
    const f = () => setOn(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, [q]);
  return on;
}

function go(v: View) {
  if (parseView(location.hash) !== v) location.hash = v;
}

export function App() {
  const [view, setView] = useState<View>(() => parseView(location.hash));
  const narrow = useMedia('(max-width: 900px)');
  const phone = useMedia('(max-width: 680px)');
  const [theme, setTheme] = useState<Theme>(() => readPref('theme', ['auto', 'light', 'dark'], 'auto'));
  const [surfaceMode, setSurfaceMode] = useState<SurfaceMode>(() => readPref('surface', ['metal', 'flat'], 'metal'));
  const [density, setDensity] = useState<Density>(() => readPref('density', ['comfortable', 'compact'], 'comfortable'));
  const systemDark = useMedia('(prefers-color-scheme: dark)');
  const nightNow = theme === 'dark' || (theme === 'auto' && systemDark);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [newBatchOpen, setNewBatchOpen] = useState(false);
  const main = useRef<HTMLElement>(null);
  const firstView = useRef(true);
  const [query, setQuery] = useState(() => hashQuery(location.hash));
  const [seen, setSeen] = useState(false);
  const unread = seen ? 0 : notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'auto') delete html.dataset.theme;
    else html.dataset.theme = theme;
    savePref('theme', theme);
  }, [theme]);
  useEffect(() => { savePref('surface', surfaceMode); }, [surfaceMode]);
  useEffect(() => { savePref('density', density); }, [density]);

  useEffect(() => {
    if (hashView(location.hash) !== view) history.replaceState(null, '', `#${view}`);
    document.title = `${titles[view]} · Foundry console`;
    window.scrollTo({ top: 0 });
    if (firstView.current) firstView.current = false;
    else main.current?.focus({ preventScroll: true });
  }, [view]);

  useEffect(() => {
    const onHash = () => setView(parseView(location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  function search(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    location.hash = q ? `batches?${new URLSearchParams({ q })}` : 'batches';
  }

  const commands: CommandItem[] = [
    ...nav.map((n) => ({
      id: `go-${n.id}`,
      group: 'Navigate',
      label: n.label,
      description: n.id === view ? 'Current screen' : undefined,
      icon: n.icon,
      keywords: n.id === 'vessels' ? ['sensors', 'crucibles', 'ladles', 'temperature'] : n.id === 'settings' ? ['preferences', 'alerts', 'team'] : [],
      onSelect: () => go(n.id)
    })),
    {
      id: 'new-batch',
      group: 'Actions',
      label: 'New batch',
      description: 'Start a pour from a vessel',
      icon: <IconPlus />,
      keywords: ['start', 'pour', 'create'],
      onSelect: () => setNewBatchOpen(true)
    },
    {
      id: 'theme',
      group: 'Preferences',
      label: nightNow ? 'Switch to Daylight theme' : 'Switch to Night theme',
      keywords: ['theme', 'toggle', 'dark', 'light', 'day', 'night'],
      onSelect: () => setTheme(nightNow ? 'light' : 'dark')
    },
    {
      id: 'surface',
      group: 'Preferences',
      label: surfaceMode === 'metal' ? 'Switch to Flat surfaces' : 'Switch to Metal surfaces',
      description: surfaceMode === 'metal' ? 'Matte controls, no WebGL' : 'Liquid gallium controls',
      keywords: ['toggle', 'mode', 'metal', 'flat', 'matte', 'webgl'],
      onSelect: () => setSurfaceMode(surfaceMode === 'metal' ? 'flat' : 'metal')
    },
    {
      id: 'density',
      group: 'Preferences',
      label: density === 'comfortable' ? 'Switch to Compact density' : 'Switch to Comfortable density',
      keywords: ['toggle', 'density', 'compact', 'comfortable', 'spacing'],
      onSelect: () => setDensity(density === 'comfortable' ? 'compact' : 'comfortable')
    }
  ];

  return (
    <GalliumProvider mode={surfaceMode} density={density}>
      <a className="skip-link" href="#content" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>
        Skip to content
      </a>
      <div className="shell">
        <aside className="sidebar">
          <a className="brand" href="#overview">
            <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
              <circle cx="16" cy="16" r="15" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M16 7c3.6 4.6 6 8.2 6 11a6 6 0 0 1-12 0c0-2.8 2.4-6.4 6-11z" fill="currentColor" />
            </svg>
            <span>
              <span className="brand-name">Foundry</span>
              <span className="brand-sub text-caption">Line 2 · Rotterdam</span>
            </span>
          </a>
          <NavList
            aria-label="Main"
            className="side-nav"
            value={view}
            orientation={narrow ? 'horizontal' : 'vertical'}
            layout={phone ? 'stacked' : 'inline'}
            items={nav.map((n) => ({ value: n.id, label: n.label, href: `#${n.id}`, icon: n.icon, count: n.count, countLabel: n.countLabel }))}
          />
          <div className="sidebar-foot">
            <div className="shift-card">
              <div className="text-label">Shift B</div>
              <div className="text-caption">06:00 to 18:00 · 3 h 20 min left</div>
            </div>
          </div>
        </aside>

        <div className="main">
          <header className="topbar">
            <Breadcrumbs
              className="topbar-crumbs"
              items={[
                { label: 'Rotterdam' },
                ...(view === 'overview' ? [] : [{ label: 'Line 2', href: '#overview' }]),
                { label: titles[view] }
              ]}
            />
            <form className="topbar-search" role="search" onSubmit={search} hidden={view === 'batches'}>
              <TextField
                label={<span className="sr-only">Search batches</span>}
                className="search-field"
                placeholder="Batch, vessel or operator"
                prefix={<IconSearch />}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </form>
            <div className="topbar-actions">
              <Button
                variant="quiet"
                size="sm"
                className="cmd-trigger"
                iconStart={<IconSearch />}
                aria-keyshortcuts="Meta+K Control+K"
                onClick={() => setPaletteOpen(true)}
              >
                <span className="cmd-trigger-label">Commands</span>
                <kbd className="cmd-kbd" aria-hidden="true">{shortcutHint}</kbd>
              </Button>
              <Segmented
                aria-label="Theme"
                size="sm"
                options={[
                  { value: 'auto', label: 'Auto' },
                  { value: 'light', label: 'Day' },
                  { value: 'dark', label: 'Night' }
                ]}
                value={theme}
                onChange={(v) => setTheme(v as Theme)}
              />
              <Popover
                title="Notifications"
                align="end"
                onOpenChange={(open) => { if (!open) setSeen(true); }}
                trigger={
                  <Button variant="quiet" shape="circle" aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'} className="bell">
                    <span className="bell-icon">
                      <IconBell />
                      {unread > 0 && <span className="bell-dot" aria-hidden="true" />}
                    </span>
                  </Button>
                }
              >
                <ul className="notif-list">
                  {notifications.map((n) => (
                    <li key={n.title} className={n.unread && !seen ? 'is-unread' : undefined}>
                      <Badge className="notif-badge" tone={n.tone}>{n.badge}</Badge>
                      <div>
                        <div className="text-body-strong">{n.title}</div>
                        <div className="text-caption">
                          {n.meta}
                          {n.unread && !seen && <span className="sr-only">, unread</span>}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </Popover>
              <Menu
                aria-label="Account"
                align="end"
                trigger={
                  <button type="button" className="avatar-btn" aria-label="Account: Amara Okafor">
                    <Avatar alt="" name="Amara Okafor" size="sm" status="online" />
                  </button>
                }
                items={[
                  { group: 'Amara Okafor · Shift lead' },
                  { label: 'Profile', onSelect: () => toast('Profiles are managed by the plant office') },
                  { label: 'Settings', onSelect: () => go('settings') },
                  { separator: true },
                  { label: 'Hand over shift', onSelect: () => toast.success('Handover note sent to Jonas Weber') },
                  { label: 'Sign out', tone: 'rust', onSelect: () => toast('Sign-out is turned off in this example') },
                  { separator: true },
                  { group: 'This example' },
                  { label: 'View source', onSelect: () => location.assign('https://github.com/Sheikh566/gallium/tree/main/examples/dashboard') },
                  { label: 'Gallium docs', onSelect: () => location.assign('https://galliumui.dev/docs/') }
                ]}
              />
            </div>
          </header>

          <main className="content" id="content" ref={main} tabIndex={-1} aria-label={titles[view]}>
            {view === 'overview' && <Overview onNavigate={go} />}
            {view === 'batches' && <Batches onQueryChange={setQuery} />}
            {view === 'vessels' && <Vessels />}
            {view === 'settings' && (
              <Settings surfaceMode={surfaceMode} onSurfaceModeChange={setSurfaceMode} density={density} onDensityChange={setDensity} />
            )}
          </main>
        </div>
        <CommandPalette
          open={paletteOpen}
          onOpenChange={setPaletteOpen}
          items={commands}
          placeholder="Go to a screen, start a batch, change a preference…"
          footer={<span className="text-caption muted">↑ ↓ to move · Enter to run · Esc to close</span>}
        />
        <NewBatchDialog open={newBatchOpen} onOpenChange={setNewBatchOpen} />
      </div>
      <Toaster placement="top-center" />
    </GalliumProvider>
  );
}
