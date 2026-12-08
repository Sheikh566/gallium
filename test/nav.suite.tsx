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
function pill(nav: HTMLElement): { l: number; t: number; r: number; b: number } | null {
  const it = (nav as any).__gaItem;
  if (!it) return null;
  const prims = it.model.scene(400, 300, 0).prims as number[][];
  if (!prims.length) return null;
  const [, x, y, hw, hh] = prims[0];
  return { l: x - hw, t: y - hh, r: x + hw, b: y + hh };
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

    it(mode === 'webgl' ? 'covers the current item with a metal pill, and draws none when no item is current' : 'fills the current item instead of drawing metal', () => {
      layout();
      const { container, rerender } = render(<NavList aria-label="Main" items={items} value="#vessels" />);
      const nav = container.querySelector('nav') as HTMLElement;
      if (mode === 'flat') { expect(nav).toHaveClass('ga-flat'); return; }
      expect(pill(nav)).toEqual({ l: 0, t: 92, r: 200, b: 132 });
      expect(nav).toHaveAttribute('data-axis', 'column');
      rerender(<NavList aria-label="Main" items={items} value="#nowhere" />);
      expect(pill(nav)).toBeNull();
    });

    if (mode === 'webgl') {
      it('covers the current item when the items sit in a row', () => {
        layout(true);
        const { container } = render(<NavList aria-label="Main" items={items} value="#batches" orientation="horizontal" />);
        const nav = container.querySelector('nav') as HTMLElement;
        expect(pill(nav)).toEqual({ l: 126, t: 0, r: 246, b: 44 });
        expect(nav).toHaveAttribute('data-axis', 'row');
      });

      it('slides along the list from the old item toward the new one', () => {
        layout();
        const ui = (value: string) => <NavList aria-label="Main" items={items} value={value} />;
        const { container, rerender } = render(ui('#overview'));
        const nav = container.querySelector('nav') as HTMLElement;
        rerender(ui('#settings'));
        expect(pill(nav)).toEqual({ l: 0, t: 0, r: 200, b: 40 });
        const model = (nav as any).__gaItem.model;
        expect([model.a.t, model.b.t]).toEqual([138, 178]);
        expect(model.b.k).toBeGreaterThan(model.a.k);
      });

      it('reaches toward a hovered neighbour, and only on its own line', () => {
        layout(true, 2);
        const { container } = render(<NavList aria-label="Main" items={items} value="#overview" orientation="horizontal" />);
        const nav = container.querySelector('nav') as HTMLElement;
        const model = (nav as any).__gaItem.model;
        const links = screen.getAllByRole('link');
        fireEvent.pointerEnter(links[1], { pointerType: 'mouse' });
        expect(model.b.t).toBe(126);
        fireEvent.pointerLeave(links[1]);
        fireEvent.pointerEnter(links[3], { pointerType: 'mouse' });
        expect([model.a.t, model.b.t]).toEqual([0, 120]);
      });

      it('moves to another line of a wrapped row at once, then slides along that line', () => {
        layout(true, 2);
        const ui = (value: string) => <NavList aria-label="Main" items={items} value={value} orientation="horizontal" />;
        const { container, rerender } = render(ui('#overview'));
        const nav = container.querySelector('nav') as HTMLElement;
        rerender(ui('#settings'));
        expect(pill(nav)).toEqual({ l: 0, t: 50, r: 120, b: 94 });
      });
    }
  });
}
