import { useEffect, useRef, useState } from 'react';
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
  toast
} from '@sheikh566/gallium';
import { batches } from './data';
import { IconBell, IconFlask, IconGrid, IconLayers, IconSearch, IconSliders } from './icons';
import { Overview } from './views/Overview';
import { Batches } from './views/Batches';
import { Vessels } from './views/Vessels';
import { Settings } from './views/Settings';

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
const parseView = (hash: string): View => (views.includes(hash.slice(1) as View) ? (hash.slice(1) as View) : 'overview');

function readTheme(): Theme {
  try {
    const t = localStorage.getItem('theme');
    return t === 'light' || t === 'dark' ? t : 'auto';
  } catch {
    return 'auto';
  }
}

/** True while the media query matches. */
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

// Navigation goes through the hash, so Back and Forward step through the views.
function go(v: View) {
  if (location.hash !== `#${v}`) location.hash = v;
}

export function App() {
  const [view, setView] = useState<View>(() => parseView(location.hash));
  const narrow = useMedia('(max-width: 900px)');
  const phone = useMedia('(max-width: 680px)');
  const [theme, setTheme] = useState<Theme>(readTheme);
  const main = useRef<HTMLElement>(null);
  const firstView = useRef(true);
  const [query, setQuery] = useState('');
  const [seen, setSeen] = useState(false);
  const unread = seen ? 0 : notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'auto') delete html.dataset.theme;
    else html.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch { /* private mode: the choice lasts for this visit */ }
  }, [theme]);

  useEffect(() => {
    // An unknown hash (#foo) becomes #overview without adding a history entry.
    if (location.hash.slice(1) !== view) history.replaceState(null, '', `#${view}`);
    document.title = `${titles[view]} · Foundry console`;
    window.scrollTo({ top: 0 });
    // After a view change, focus goes to the new content so keyboard and screen-reader users start there.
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
    go('batches');
  }

  return (
    <GalliumProvider>
      <a className="skip-link" href="#content" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>
        Skip to content
      </a>
      <div className="shell">
        <aside className="sidebar">
          <a className="brand" href="#overview">
            {/* Matte: a flat mark at 32px. Gallium's metal glyphs start at 48px. */}
            <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
              <circle cx="16" cy="16" r="15" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M16 7c3.6 4.6 6 8.2 6 11a6 6 0 0 1-12 0c0-2.8 2.4-6.4 6-11z" fill="currentColor" />
            </svg>
            <span>
              <span className="brand-name">Foundry</span>
              <span className="brand-sub text-caption">Line 2 · Rotterdam</span>
            </span>
          </a>
          {/* A column in the sidebar, a row in the top band on tablets, and a tab bar along the bottom on phones. */}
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
              items={[
                { label: 'Rotterdam' },
                ...(view === 'overview' ? [] : [{ label: 'Line 2', href: '#overview' }]),
                { label: titles[view] }
              ]}
            />
            {/* Batches has its own search field over the same query, so the top bar's steps aside there. */}
            <form className="topbar-search" role="search" onSubmit={search} hidden={view === 'batches'}>
              <TextField
                label="Search batches"
                className="search-field"
                placeholder="Batch, vessel or operator"
                prefix={<IconSearch />}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </form>
            <div className="topbar-actions">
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
                      <Badge tone={n.tone}>{n.badge}</Badge>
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
                  { label: 'Sign out', tone: 'rust', onSelect: () => toast('Sign-out is turned off in this example') }
                ]}
              />
            </div>
          </header>

          <main className="content" id="content" ref={main} tabIndex={-1} aria-label={titles[view]}>
            {view === 'overview' && <Overview onNavigate={go} />}
            {view === 'batches' && <Batches query={query} onQueryChange={setQuery} />}
            {view === 'vessels' && <Vessels />}
            {view === 'settings' && <Settings />}
          </main>
        </div>
      </div>
      {/* Top centre: clear of the drawer's and the bulk bar's buttons, which sit at the bottom. */}
      <Toaster placement="top-center" />
    </GalliumProvider>
  );
}
