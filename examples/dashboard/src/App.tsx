import { useEffect, useState, type ReactElement } from 'react';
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
  toast
} from '@sheikh566/gallium';
import { IconBell, IconFlask, IconGrid, IconLayers, IconSearch, IconSliders } from './icons';
import { Overview } from './views/Overview';
import { Batches } from './views/Batches';
import { Vessels } from './views/Vessels';
import { Settings } from './views/Settings';

type View = 'overview' | 'batches' | 'vessels' | 'settings';
type Theme = 'auto' | 'light' | 'dark';

const nav: { id: View; label: string; icon: ReactElement; count?: number }[] = [
  { id: 'overview', label: 'Overview', icon: <IconGrid /> },
  { id: 'batches', label: 'Batches', icon: <IconLayers />, count: 3 },
  { id: 'vessels', label: 'Vessels', icon: <IconFlask /> },
  { id: 'settings', label: 'Settings', icon: <IconSliders /> }
];

const titles: Record<View, string> = {
  overview: 'Overview',
  batches: 'Batches',
  vessels: 'Vessels',
  settings: 'Settings'
};

export function App() {
  const [view, setView] = useState<View>(() => (location.hash.slice(1) as View) || 'overview');
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('theme') as Theme) || 'auto');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'auto') delete html.dataset.theme;
    else html.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    if (location.hash.slice(1) !== view) history.replaceState(null, '', `#${view}`);
    document.title = `${titles[view]} · Foundry console`;
    window.scrollTo({ top: 0 });
  }, [view]);

  useEffect(() => {
    const onHash = () => setView((location.hash.slice(1) as View) || 'overview');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  function search(e: React.FormEvent) {
    e.preventDefault();
    setView('batches');
  }

  return (
    <GalliumProvider>
      <div className="shell">
        <aside className="sidebar" aria-label="Main">
          <a className="brand" href="#overview" onClick={() => setView('overview')}>
            <span className="brand-mark" aria-hidden="true" />
            <span>
              <span className="brand-name">Foundry</span>
              <span className="brand-sub text-caption">Line 2 · Rotterdam</span>
            </span>
          </a>
          <nav className="nav">
            {nav.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                className="nav-item"
                aria-current={view === n.id ? 'page' : undefined}
                onClick={() => setView(n.id)}
              >
                {n.icon}
                <span>{n.label}</span>
                {n.count != null && <span className="nav-count text-data">{n.count}</span>}
              </a>
            ))}
          </nav>
          <div className="sidebar-foot">
            <div className="shift-card">
              <div className="text-label">Shift B</div>
              <div className="text-caption">06:00 to 14:00 · 40 min left</div>
            </div>
          </div>
        </aside>

        <div className="main">
          <header className="topbar">
            <Breadcrumbs
              items={[
                { label: 'Rotterdam', href: '#overview' },
                { label: 'Line 2', href: '#overview' },
                { label: titles[view] }
              ]}
            />
            <form className="topbar-search" role="search" onSubmit={search}>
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
                trigger={
                  <Button variant="quiet" shape="circle" aria-label="Notifications, 2 unread" className="bell">
                    <IconBell />
                    <span className="bell-dot" aria-hidden="true" />
                  </Button>
                }
              >
                <ul className="notif-list">
                  <li>
                    <Badge tone="brass">Warning</Badge>
                    <div>
                      <div className="text-body-strong">Ladle 4 above range</div>
                      <div className="text-caption">34.6 °C · 14:18</div>
                    </div>
                  </li>
                  <li>
                    <Badge tone="rust">Fault</Badge>
                    <div>
                      <div className="text-body-strong">Mould line sensor offline</div>
                      <div className="text-caption">No reading since 13:02</div>
                    </div>
                  </li>
                  <li>
                    <Badge tone="patina">Done</Badge>
                    <div>
                      <div className="text-body-strong">Ga-2026-043 passed assay</div>
                      <div className="text-caption">99.993 % · 13:55</div>
                    </div>
                  </li>
                </ul>
              </Popover>
              <Menu
                aria-label="Account"
                align="end"
                trigger={
                  <button className="avatar-btn" aria-label="Account: Amara Okafor">
                    <Avatar alt="" name="Amara Okafor" size="sm" status="online" />
                  </button>
                }
                items={[
                  { group: 'Amara Okafor · Shift lead' },
                  { label: 'Profile', onSelect: () => toast('Profile is not part of this example') },
                  { label: 'Settings', hint: ',', onSelect: () => setView('settings') },
                  { separator: true },
                  { label: 'Hand over shift', onSelect: () => toast.success('Handover note sent to Jonas Weber') },
                  { label: 'Sign out', tone: 'rust', onSelect: () => toast('Signed out (not really)') }
                ]}
              />
            </div>
          </header>

          <main className="content" id="content">
            {view === 'overview' && <Overview onNavigate={setView} />}
            {view === 'batches' && <Batches query={query} onQueryChange={setQuery} />}
            {view === 'vessels' && <Vessels />}
            {view === 'settings' && <Settings />}
          </main>
        </div>
      </div>
      <Toaster placement="bottom-end" />
    </GalliumProvider>
  );
}
