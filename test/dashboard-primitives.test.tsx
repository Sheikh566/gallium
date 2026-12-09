import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { AppShell } from '../src/components/AppShell';
import { NumberInput } from '../src/components/NumberInput';
import { GalliumProvider } from '../src/provider';
import { Stat } from '../src/components/Stat';
import { EmptyState } from '../src/components/EmptyState';
import { expectNoAxeViolations } from './a11y.suite';

const Nav = () => <nav aria-label="Main"><a href="/batches">Batches</a></nav>;

describe('AppShell', () => {
  it('renders a skip link, sidebar, banner and main landmark', async () => {
    const { container } = render(
      <AppShell sidebarHeader={<a href="/">Foundry</a>} sidebar={<Nav />} sidebarFooter={<span>Ada</span>} header={<span>Line 2</span>}>
        <h1>Batches</h1>
      </AppShell>
    );
    const root = container.firstChild as HTMLElement;
    expect(root).toHaveClass('ga-shell');
    expect(root.style.getPropertyValue('--ga-shell-sidebar-width')).toBe('248px');
    expect(root.style.getPropertyValue('--ga-shell-collapsed-width')).toBe('68px');
    const skip = screen.getByRole('link', { name: 'Skip to main content' });
    expect(skip).toHaveClass('ga-shell__skip');
    expect(skip).toHaveAttribute('href', '#ga-main');
    expect(root.firstChild).toBe(skip);
    const aside = screen.getByRole('complementary', { name: 'Sidebar' });
    expect(aside).toHaveClass('ga-shell__sidebar');
    expect(within(aside).getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    expect(aside.querySelector('.ga-shell__sidebar-footer')).toHaveTextContent('Ada');
    expect(screen.getByRole('banner')).toHaveClass('ga-shell__header');
    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('id', 'ga-main');
    expect(main).toHaveAttribute('tabindex', '-1');
    expect(main).toHaveClass('ga-shell__main');
    expect(screen.queryByRole('button')).toBeNull();
    expect(root).not.toHaveAttribute('data-collapsed');
    await expectNoAxeViolations(container);
  });

  it('honours mainId, labels and widths, and focuses main from the skip link', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <AppShell sidebar={<Nav />} sidebarLabel="Workspace" skipLabel="Skip to content" mainId="content" sidebarWidth="16rem" collapsedWidth={56}>
        <p>Body</p>
      </AppShell>
    );
    const root = container.firstChild as HTMLElement;
    expect(root.style.getPropertyValue('--ga-shell-sidebar-width')).toBe('16rem');
    expect(root.style.getPropertyValue('--ga-shell-collapsed-width')).toBe('56px');
    expect(screen.getByRole('complementary', { name: 'Workspace' })).toBeInTheDocument();
    const skip = screen.getByRole('link', { name: 'Skip to content' });
    expect(skip).toHaveAttribute('href', '#content');
    await user.tab();
    expect(skip).toHaveFocus();
    await user.click(skip);
    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('collapses uncontrolled from the toggle', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<AppShell collapsible sidebar={<Nav />} onCollapsedChange={onChange}>x</AppShell>);
    const root = container.firstChild as HTMLElement;
    const btn = screen.getByRole('button', { name: 'Toggle sidebar' });
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    expect(btn).toHaveAttribute('aria-controls', screen.getByRole('complementary').id);
    await user.click(btn);
    expect(root).toHaveAttribute('data-collapsed', '');
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    expect(onChange).toHaveBeenLastCalledWith(true);
    await user.click(btn);
    expect(root).not.toHaveAttribute('data-collapsed');
    expect(onChange).toHaveBeenLastCalledWith(false);
    await expectNoAxeViolations(container);
  });

  it('starts collapsed with defaultCollapsed, and only when collapsible', () => {
    const { container, rerender } = render(<AppShell collapsible defaultCollapsed sidebar={<Nav />}>x</AppShell>);
    expect(container.firstChild).toHaveAttribute('data-collapsed', '');
    rerender(<AppShell key="b" defaultCollapsed sidebar={<Nav />}>x</AppShell>);
    expect(container.firstChild).not.toHaveAttribute('data-collapsed');
  });

  it('follows a controlled collapsed prop', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container, rerender } = render(
      <AppShell collapsible collapsed={false} onCollapsedChange={onChange} collapseLabel="Collapse navigation" sidebar={<Nav />}>x</AppShell>
    );
    const root = container.firstChild as HTMLElement;
    await user.click(screen.getByRole('button', { name: 'Collapse navigation' }));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(root).not.toHaveAttribute('data-collapsed');
    rerender(<AppShell collapsible collapsed onCollapsedChange={onChange} collapseLabel="Collapse navigation" sidebar={<Nav />}>x</AppShell>);
    expect(root).toHaveAttribute('data-collapsed', '');
    expect(screen.getByRole('button', { name: 'Collapse navigation' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders the mobile nav slot and omits the sidebar when empty', () => {
    const { container } = render(<AppShell mobileNav={<Nav />} header="Top">x</AppShell>);
    const root = container.firstChild as HTMLElement;
    expect(root).toHaveClass('ga-shell--no-sidebar', 'ga-shell--mobile-nav');
    expect(screen.queryByRole('complementary')).toBeNull();
    expect(root.querySelector('.ga-shell__mobile-nav')).toContainElement(screen.getByRole('navigation', { name: 'Main' }));
  });

  it('passes className, style and other props to the root, and forwards its ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = render(<AppShell ref={ref} className="app" style={{ color: 'red' }} data-testid="shell" data-density="compact">x</AppShell>);
    const root = container.firstChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root).toHaveClass('ga-shell', 'app');
    expect(root).toHaveAttribute('data-density', 'compact');
    expect(root.style.color).toBe('red');
    expect(root.style.getPropertyValue('--ga-shell-sidebar-width')).toBe('248px');
  });
});

describe('provider strings', () => {
  const FR = { skipToMain: 'Aller au contenu', sidebar: 'Barre latérale', toggleSidebar: 'Replier la barre latérale', invalidNumber: 'Saisissez un nombre' };

  it('translates the AppShell labels, and a prop still wins', () => {
    const { unmount } = render(<GalliumProvider strings={FR}><AppShell collapsible sidebar={<Nav />}><p>Body</p></AppShell></GalliumProvider>);
    expect(screen.getByRole('link', { name: 'Aller au contenu' })).toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: 'Barre latérale' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Replier la barre latérale' })).toBeInTheDocument();
    unmount();
    render(<GalliumProvider strings={FR}><AppShell sidebar={<Nav />} sidebarLabel="Atelier"><p>Body</p></AppShell></GalliumProvider>);
    expect(screen.getByRole('complementary', { name: 'Atelier' })).toBeInTheDocument();
  });

  it('translates the NumberInput message for text that is not a number', async () => {
    const user = userEvent.setup();
    render(<GalliumProvider strings={FR}><NumberInput label="Masse" /></GalliumProvider>);
    const field = screen.getByRole('spinbutton') as HTMLInputElement;
    await user.type(field, 'abc');
    expect(field.validationMessage).toBe('Saisissez un nombre');
  });
});

describe('Stat', () => {
  it('renders a group named by its label with a tabular value', async () => {
    const { container } = render(<Stat label="Throughput" value="1,284" icon={<svg />} />);
    const group = screen.getByRole('group', { name: 'Throughput' });
    expect(group).toHaveClass('ga-stat', 'ga-stat--md');
    expect(group.querySelector('.ga-stat__value')).toHaveTextContent('1,284');
    expect(group.querySelector('.ga-stat__icon')).toHaveAttribute('aria-hidden', 'true');
    expect(group.querySelector('.ga-stat__foot')).toBeNull();
    expect(group).not.toHaveAttribute('aria-busy');
    await expectNoAxeViolations(container);
  });

  it.each([
    ['up', 'patina', '+4.2%'],
    ['down', 'rust', '-12 ms'],
    ['flat', 'neutral', '0%']
  ] as const)('shows a %s delta in the %s tone', async (dir, tone, text) => {
    const { container } = render(<Stat label="Latency" value="88 ms" delta={text} deltaTone={tone} deltaDirection={dir} hint="vs. previous 7 days" />);
    const delta = container.querySelector('.ga-stat__delta')!;
    expect(delta).toHaveTextContent(text);
    expect(delta).toHaveAttribute('data-tone', tone);
    expect(delta).toHaveAttribute('data-direction', dir);
    const svg = delta.querySelector('svg')!;
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('.ga-stat__hint')).toHaveTextContent('vs. previous 7 days');
    await expectNoAxeViolations(container);
  });

  it('defaults to the neutral tone with no arrow', () => {
    const { container } = render(<Stat label="Batches" value={42} delta="+3" />);
    const delta = container.querySelector('.ga-stat__delta')!;
    expect(delta).toHaveAttribute('data-tone', 'neutral');
    expect(delta).not.toHaveAttribute('data-direction');
    expect(delta.querySelector('svg')).toBeNull();
  });

  it('shows skeleton placeholders and aria-busy while loading', async () => {
    const { container } = render(<Stat label="Yield" value="97.1%" delta="+1%" hint="today" loading size="lg" />);
    const group = screen.getByRole('group', { name: 'Yield' });
    expect(group).toHaveAttribute('aria-busy', 'true');
    expect(group).toHaveClass('ga-stat--lg');
    expect(group).not.toHaveTextContent('97.1%');
    expect(group).not.toHaveTextContent('+1%');
    expect(group.querySelectorAll('.ga-skeleton')).toHaveLength(2);
    for (const sk of group.querySelectorAll('.ga-skeleton')) expect(sk).toHaveAttribute('aria-hidden', 'true');
    await expectNoAxeViolations(container);
  });

  it('renders the chart slot, sizes, and forwards its ref and props', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = render(<Stat ref={ref} size="sm" className="kpi" data-testid="s" label="Heat" value="1,200 °C" chart={<svg data-testid="spark" />} />);
    expect(ref.current).toBe(container.firstChild);
    expect(ref.current).toHaveClass('ga-stat', 'ga-stat--sm', 'kpi');
    expect(screen.getByTestId('spark').parentElement).toHaveClass('ga-stat__chart');
  });
});

describe('EmptyState', () => {
  it('renders a heading, description, icon and both actions', async () => {
    const { container } = render(
      <EmptyState title="No batches yet" description="Start a pour to see it here." icon={<svg />}
        action={<button type="button">New batch</button>} secondaryAction={<a href="/docs">Read the guide</a>} />
    );
    const root = container.firstChild as HTMLElement;
    expect(root).toHaveClass('ga-empty');
    expect(root).toHaveAttribute('data-tone', 'neutral');
    expect(root).not.toHaveAttribute('role');
    expect(screen.getByRole('heading', { level: 3, name: 'No batches yet' })).toHaveClass('ga-empty__title');
    expect(root.querySelector('.ga-empty__desc')).toHaveTextContent('Start a pour to see it here.');
    expect(root.querySelector('.ga-empty__icon')).toHaveAttribute('aria-hidden', 'true');
    const actions = root.querySelector('.ga-empty__actions') as HTMLElement;
    const btn = within(actions).getByRole('button', { name: 'New batch' });
    const link = within(actions).getByRole('link', { name: 'Read the guide' });
    expect(btn.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await expectNoAxeViolations(container);
  });

  it('becomes an alert in the rust tone, for an error with a retry', async () => {
    const { container } = render(
      <EmptyState tone="rust" title="Could not load batches" description="The line did not answer." action={<button type="button">Retry</button>} />
    );
    const alert = screen.getByRole('alert');
    expect(alert).toHaveAttribute('data-tone', 'rust');
    expect(alert).toHaveTextContent('Could not load batches');
    expect(within(alert).getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('honours headingLevel, compact, other tones, and forwards its ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = render(<EmptyState ref={ref} headingLevel={2} compact tone="brass" title="Nothing matches" className="x" />);
    expect(ref.current).toBe(container.firstChild);
    expect(screen.getByRole('heading', { level: 2, name: 'Nothing matches' })).toBeInTheDocument();
    expect(ref.current).toHaveClass('ga-empty', 'ga-empty--compact', 'x');
    expect(ref.current).toHaveAttribute('data-tone', 'brass');
    expect(ref.current).not.toHaveAttribute('role');
    expect(ref.current!.querySelector('.ga-empty__actions, .ga-empty__desc, .ga-empty__icon')).toBeNull();
  });
});

describe('server rendering', () => {
  it('renders all three to HTML without warnings', () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const html = renderToString(
      <AppShell collapsible defaultCollapsed sidebar={<Nav />} header="Top" mobileNav={<span>Tabs</span>}>
        <Stat label="Throughput" value="1,284" delta="+4.2%" deltaTone="patina" deltaDirection="up" hint="vs. last week" />
        <Stat label="Yield" value="97%" loading />
        <EmptyState tone="rust" title="Failed" action={<button type="button">Retry</button>} />
      </AppShell>
    );
    expect(html).toContain('class="ga-shell__skip" href="#ga-main"');
    expect(html).toContain('data-collapsed=""');
    expect(html).toMatch(/<main[^>]*id="ga-main"/);
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('role="alert"');
    expect(html).toContain('ga-shell__mobile-nav');
    expect(html).not.toContain('ga-metal');
    expect(err).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    err.mockRestore(); warn.mockRestore();
  });
});

describe('dependency boundary', () => {
  const banned = /(?:^|\/)(?:engine|shaders|hooks)(?:\.ts)?$|^@floating-ui\/dom$/;
  function closure(file: string, seen = new Set<string>()): Set<string> {
    if (seen.has(file)) return seen;
    seen.add(file);
    const src = readFileSync(file, 'utf8');
    for (const m of src.matchAll(/(?:import|export)\s[^'"]*?from\s+['"]([^'"]+)['"]/g)) {
      const spec = m[1];
      expect(banned.test(spec), `${file} imports ${spec}`).toBe(false);
      if (spec.startsWith('.')) closure(resolve(dirname(file), spec.endsWith('.ts') ? spec : spec + '.ts'), seen);
    }
    return seen;
  }

  it.each(['AppShell', 'Stat', 'EmptyState'])('%s pulls in no engine, shaders, hooks or Floating UI', (name) => {
    const files = closure(resolve(__dirname, '../src/components', name + '.ts'));
    for (const f of files) expect(f).not.toMatch(/renderer\/(engine|shaders|hooks)\.ts$/);
    expect([...files].some((f) => f.endsWith('renderer/domHooks.ts'))).toBe(true);
  });
});
