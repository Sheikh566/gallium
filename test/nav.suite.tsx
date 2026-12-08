import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import * as React from 'react';
import { NavList } from '../src/components/NavList';
import { expectNoAxeViolations, type Mode } from './a11y.suite';
import type { NavListItem, NavListLinkProps } from '../src/types';

const Icon = () => <svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="6" /></svg>;
const items: NavListItem[] = [
  { label: 'Overview', href: '#overview', icon: <Icon /> },
  { label: 'Batches', href: '#batches', icon: <Icon />, count: 13, countLabel: 'active' },
  { label: 'Vessels', href: '#vessels', icon: <Icon /> },
  { label: 'Settings', href: '#settings', icon: <Icon /> }
];

function layout(row = false, perLine = 4) {
  const idx = (el: HTMLElement) => (el.classList.contains('ga-nav__item') ? Array.prototype.indexOf.call(el.parentElement!.children, el) : -1);
  const box = (el: HTMLElement) => {
    const i = idx(el); if (i < 0) return null;
    return row ? { l: (i % perLine) * 126, t: Math.floor(i / perLine) * 50, w: 120, h: 44 } : { l: 0, t: i * 46, w: 200, h: 40 };
  };
  const spy = (k: 'offsetLeft' | 'offsetTop' | 'offsetWidth' | 'offsetHeight', f: keyof NonNullable<ReturnType<typeof box>>) =>
    vi.spyOn(HTMLElement.prototype, k, 'get').mockImplementation(function (this: HTMLElement) { const b = box(this); return b ? b[f] : 0; });
  spy('offsetLeft', 'l'); spy('offsetTop', 't'); spy('offsetWidth', 'w'); spy('offsetHeight', 'h');
}
function thread(nav: HTMLElement): number[] | null {
  const it = (nav as any).__gaItem;
  if (!it) return null;
  const prims = it.model.scene(400, 300, 0).prims as number[][];
  return prims.length ? prims[0] : null;
}

export function navSuite(mode: Mode) {
  afterEach(() => { vi.restoreAllMocks(); });

  describe(`NavList (${mode})`, () => {
    it('is a named navigation landmark of links, with the current page marked', async () => {
      const { container } = render(<NavList aria-label="Main" items={items} value="#batches" />);
      const nav = screen.getByRole('navigation', { name: 'Main' });
      const links = screen.getAllByRole('link');
      expect(links.map((l) => l.getAttribute('href'))).toEqual(['#overview', '#batches', '#vessels', '#settings']);
      expect(screen.getByRole('link', { name: 'Batches 13 active' })).toHaveAttribute('aria-current', 'page');
      expect(links.filter((l) => l.hasAttribute('aria-current'))).toHaveLength(1);
      expect(screen.getByRole('link', { name: 'Batches 13 active' })).toHaveAttribute('data-state', 'active');
      expect(links.every((l) => l.tabIndex === 0)).toBe(true);
      expect(nav.querySelectorAll('li')).toHaveLength(4);
      await expectNoAxeViolations(container);
    });

    it('matches the current item by value before href, and marks none when nothing matches', () => {
      const its: NavListItem[] = [{ label: 'Inbox', href: '/mail/inbox', value: 'inbox' }, { label: 'Sent', href: '/mail/sent' }];
      const { rerender } = render(<NavList aria-label="Mail" items={its} value="inbox" />);
      expect(screen.getByRole('link', { name: 'Inbox' })).toHaveAttribute('aria-current', 'page');
      rerender(<NavList aria-label="Mail" items={its} value="/mail/sent" />);
      expect(screen.getByRole('link', { name: 'Sent' })).toHaveAttribute('aria-current', 'page');
      rerender(<NavList aria-label="Mail" items={its} value="/mail/drafts" />);
      expect(screen.queryAllByRole('link').filter((l) => l.hasAttribute('aria-current'))).toHaveLength(0);
    });

    it('renders an item without an href as a button, and a disabled item as a link that does nothing', () => {
      const onClick = vi.fn(), onOff = vi.fn();
      render(<NavList aria-label="Main" items={[
        { label: 'Search', onClick },
        { label: 'Reports', href: '#reports', disabled: true, onClick: onOff }
      ]} />);
      fireEvent.click(screen.getByRole('button', { name: 'Search' }));
      expect(onClick).toHaveBeenCalledTimes(1);
      const off = screen.getByRole('link', { name: 'Reports' });
      expect(off).not.toHaveAttribute('href');
      expect(off).toHaveAttribute('aria-disabled', 'true');
      expect(off).toHaveAttribute('data-disabled', '');
      fireEvent.click(off);
      expect(onOff).not.toHaveBeenCalled();
    });

    it("renders links through renderLink, for a router's link component", () => {
      const seen: NavListLinkProps[] = [];
      const Link = React.forwardRef<HTMLAnchorElement, { to: string } & Omit<NavListLinkProps, 'href'>>(
        function Link({ to, ...rest }, r) { return <a ref={r} href={'/app' + to} data-router="" {...rest} />; });
      render(<NavList aria-label="Main" items={items} value="#vessels"
        renderLink={(_, props) => { seen.push(props); const { href, ...rest } = props; return <Link to={href} {...rest} />; }} />);
      const v = screen.getByRole('link', { name: 'Vessels' });
      expect(v).toHaveAttribute('href', '/app#vessels');
      expect(v).toHaveAttribute('data-router', '');
      expect(v).toHaveAttribute('aria-current', 'page');
      expect(v).toHaveClass('ga-nav__link');
      expect(seen.find((s) => s.href === '#vessels')!['aria-current']).toBe('page');
    });

    it('forwards its ref and attributes to the nav, and sets the orientation and layout', () => {
      const ref = React.createRef<HTMLElement>();
      const { rerender } = render(<NavList ref={ref} aria-label="Main" items={items} id="main-nav" className="side" />);
      expect(ref.current!.tagName).toBe('NAV');
      expect(ref.current).toHaveAttribute('id', 'main-nav');
      expect(ref.current).toHaveClass('ga-nav', 'ga-nav--vertical', 'side');
      expect(ref.current).toHaveAttribute('data-orientation', 'vertical');
      rerender(<NavList ref={ref} aria-label="Main" items={items} orientation="horizontal" layout="stacked" />);
      expect(ref.current).toHaveClass('ga-nav--horizontal', 'ga-nav--stacked');
      expect(ref.current!.querySelector('.ga-nav__icon .ga-nav__count')).not.toBeNull();
      expect(screen.getByRole('link', { name: 'Batches 13 active' })).toBeInTheDocument();
    });

    it(mode === 'webgl' ? 'draws a thread in the current well, and none when no item is current' : 'shows the flat marker instead of metal', () => {
      layout();
      const { container, rerender } = render(<NavList aria-label="Main" items={items} value="#vessels" />);
      const nav = container.querySelector('nav') as HTMLElement;
      if (mode === 'flat') { expect(nav).toHaveClass('ga-flat'); return; }
      const t = thread(nav)!;
      expect(t).not.toBeNull();
      const [, ax, ay, bx, by] = t;
      expect(ax).toBe(bx);
      expect(ay).toBeGreaterThanOrEqual(92);
      expect(by).toBeLessThanOrEqual(132);
      expect(nav).toHaveAttribute('data-axis', 'column');
      rerender(<NavList aria-label="Main" items={items} value="#nowhere" />);
      expect(thread(nav)).toBeNull();
    });

    if (mode === 'webgl') {
      it('lies along the bottom of the well when the items sit in a row', () => {
        layout(true);
        const { container } = render(<NavList aria-label="Main" items={items} value="#batches" orientation="horizontal" />);
        const nav = container.querySelector('nav') as HTMLElement;
        const [, ax, ay, bx, by] = thread(nav)!;
        expect(ay).toBe(by);
        expect(ay).toBeGreaterThan(30);
        expect(ax).toBeGreaterThanOrEqual(126);
        expect(bx).toBeLessThanOrEqual(246);
        expect(nav).toHaveAttribute('data-axis', 'row');
      });

      it('moves to another line of a wrapped row without crossing the labels between them', () => {
        layout(true, 2);
        const ui = (value: string) => <NavList aria-label="Main" items={items} value={value} orientation="horizontal" />;
        const { container, rerender } = render(ui('#overview'));
        const nav = container.querySelector('nav') as HTMLElement;
        const first = thread(nav)!;
        rerender(ui('#settings'));
        const [, ax, ay, bx, by] = thread(nav)!;
        expect(ay).toBe(by);
        expect(ay).toBe(first[2] + 50);
        expect([ax, bx]).toEqual([first[1], first[3]]);
      });
    }
  });
}
