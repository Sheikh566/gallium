(function () {
  'use strict';
  var root = document.documentElement;
  var body = document.body;
  var THEME_KEY = 'gallium-theme';
  var PREV_KEY = 'gallium-docs-prev';
  var SCROLL_KEY = 'gallium-docs-side';
  var pageUrl = body.getAttribute('data-url') || location.pathname;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  function store(kind) { try { return window[kind]; } catch (e) { return null; } }
  var local = store('localStorage'), session = store('sessionStorage');
  function read(s, k) { try { return s ? s.getItem(k) : null; } catch (e) { return null; } }
  function write(s, k, v) { try { if (s) { if (v == null) s.removeItem(k); else s.setItem(k, v); } } catch (e) { return; } }

  function legacyCopy(text) {
    var t = document.createElement('textarea');
    t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    body.appendChild(t); t.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    body.removeChild(t);
    return ok ? Promise.resolve() : Promise.reject(new Error('copy failed'));
  }
  function copyText(text) {
    if (!navigator.clipboard || !window.isSecureContext) return legacyCopy(text);
    return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
  }

  function currentTheme() {
    var t = root.getAttribute('data-theme');
    return t === 'light' || t === 'dark' ? t : 'system';
  }
  var themeSubs = [];
  function setTheme(choice) {
    if (choice === 'system') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', choice);
    write(local, THEME_KEY, choice === 'system' ? null : choice);
    if (window.Gallium && window.Gallium.refreshTheme) window.Gallium.refreshTheme();
    themeSubs.forEach(function (f) { f(choice); });
  }

  function setupKbdHint() {
    if (isMac) return;
    document.querySelectorAll('[data-kbd]').forEach(function (k) { k.textContent = 'Ctrl K'; });
  }

  function setupDrawer() {
    var side = document.getElementById('sidebar');
    var openBtn = document.querySelector('.bar-menu');
    var closeBtn = side && side.querySelector('.side-close');
    var scrim = document.querySelector('.side-scrim');
    if (!side || !openBtn) return;
    var narrow = window.matchMedia('(max-width: 959px)');
    var outside = [document.querySelector('.skip'), document.querySelector('.bar'), document.getElementById('content'), document.querySelector('.rail'), document.getElementById('palette')];
    function setOpen(open) {
      root.classList.toggle('nav-open', open);
      openBtn.setAttribute('aria-expanded', String(open));
      outside.forEach(function (el) { if (el) { if (open) el.setAttribute('inert', ''); else el.removeAttribute('inert'); } });
      if (open) {
        side.setAttribute('role', 'dialog');
        side.setAttribute('aria-modal', 'true');
        var target = side.querySelector('[aria-current="page"]') || side.querySelector('a[href]');
        if (target) target.focus({ preventScroll: false });
      } else {
        side.removeAttribute('role');
        side.removeAttribute('aria-modal');
      }
    }
    if (location.hash === '#sidebar') history.replaceState(null, '', location.pathname + location.search);
    openBtn.addEventListener('click', function (e) { e.preventDefault(); setOpen(true); });
    if (closeBtn) closeBtn.addEventListener('click', function (e) { e.preventDefault(); setOpen(false); openBtn.focus(); });
    if (scrim) scrim.addEventListener('click', function () { setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('nav-open')) { setOpen(false); openBtn.focus(); }
    });
    narrow.addEventListener('change', function () { if (!narrow.matches && root.classList.contains('nav-open')) setOpen(false); });
  }

  function setupSidebarScroll() {
    var scroller = document.querySelector('.side-nav');
    if (!scroller) return;
    var saved = parseFloat(read(session, SCROLL_KEY));
    if (!isNaN(saved)) scroller.scrollTop = saved;
    var current = scroller.querySelector('[aria-current="page"]');
    if (current) {
      var box = scroller.getBoundingClientRect(), row = current.getBoundingClientRect();
      var top = row.top - box.top + scroller.scrollTop, bottom = top + row.height;
      if (top < scroller.scrollTop || bottom > scroller.scrollTop + scroller.clientHeight) {
        scroller.scrollTop = Math.max(0, top - scroller.clientHeight / 2);
      }
    }
    window.addEventListener('pagehide', function () { write(session, SCROLL_KEY, String(scroller.scrollTop)); });
  }

  function setupToc() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.toc a[href^="#"]'));
    if (!links.length || !('IntersectionObserver' in window)) return;
    var byId = {};
    var heads = links.map(function (a) {
      var id = decodeURIComponent(a.getAttribute('href').slice(1));
      byId[id] = a;
      return document.getElementById(id);
    }).filter(Boolean);
    function mark() {
      var active = null;
      for (var i = 0; i < heads.length; i++) {
        if (heads[i].getBoundingClientRect().top < window.innerHeight * 0.35) active = heads[i]; else break;
      }
      if (!active) active = heads[0];
      links.forEach(function (a) { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
      var link = byId[active.id];
      if (link) { link.classList.add('is-active'); link.setAttribute('aria-current', 'location'); }
    }
    var io = new IntersectionObserver(mark, { rootMargin: '0px 0px -60% 0px' });
    heads.forEach(function (h) { io.observe(h); });
    window.addEventListener('scroll', function () { window.requestAnimationFrame(mark); }, { passive: true });
    mark();
  }

  function setupThemeFallback() {
    document.querySelectorAll('[data-theme-switch] [role="radiogroup"]').forEach(function (group) {
      var opts = Array.prototype.slice.call(group.querySelectorAll('[data-v]'));
      function sync(choice) {
        opts.forEach(function (b) {
          var on = b.getAttribute('data-v') === choice;
          b.setAttribute('aria-checked', String(on));
          b.tabIndex = on ? 0 : -1;
        });
      }
      function choose(i) {
        var b = opts[(i + opts.length) % opts.length];
        setTheme(b.getAttribute('data-v'));
        b.focus();
      }
      opts.forEach(function (b, i) {
        b.addEventListener('click', function () { choose(i); });
        b.addEventListener('keydown', function (e) {
          var k = e.key;
          if (k === 'ArrowRight' || k === 'ArrowDown') choose(i + 1);
          else if (k === 'ArrowLeft' || k === 'ArrowUp') choose(i - 1);
          else if (k === 'Home') choose(0);
          else if (k === 'End') choose(opts.length - 1);
          else return;
          e.preventDefault();
        });
      });
      themeSubs.push(sync);
      sync(currentTheme());
    });
  }

  setupKbdHint();
  setupDrawer();
  setupSidebarScroll();
  setupToc();
  setupThemeFallback();

  var prevUrl = read(session, PREV_KEY);
  write(session, PREV_KEY, pageUrl);

  var G = window.Gallium, R = window.React, RD = window.ReactDOM;
  if (!G || !R || !RD) return;
  var h = R.createElement;
  root.classList.add('ga-ready');

  function mount(el, node) { RD.createRoot(el).render(node); }

  function icon(d, size) {
    return h('svg', { viewBox: '0 0 20 20', width: size || 16, height: size || 16, 'aria-hidden': true, fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }, h('path', { d: d }));
  }
  var ICON_COPY = 'M7 7V4.5A1.5 1.5 0 018.5 3h7A1.5 1.5 0 0117 4.5v7a1.5 1.5 0 01-1.5 1.5H13M4.5 7h7A1.5 1.5 0 0113 8.5v7a1.5 1.5 0 01-1.5 1.5h-7A1.5 1.5 0 013 15.5v-7A1.5 1.5 0 014.5 7z';
  var ICON_CHEVRON = 'M6 8l4 4 4-4';

  function useFlash(idle) {
    var s = R.useState(idle), timer = R.useRef(0);
    R.useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
    return [s[0], function (text) {
      s[1](text);
      clearTimeout(timer.current);
      timer.current = setTimeout(function () { s[1](idle); }, 1600);
    }];
  }

  function ThemeSwitch() {
    var labels = { system: 'System', light: 'Light', dark: 'Dark' };
    var s = R.useState(currentTheme());
    R.useEffect(function () {
      themeSubs.push(s[1]);
      return function () { themeSubs = themeSubs.filter(function (f) { return f !== s[1]; }); };
    }, []);
    return h(G.Segmented, {
      size: 'sm', 'aria-label': 'Theme', options: ['System', 'Light', 'Dark'], value: labels[s[0]],
      onChange: function (v) { setTheme(v.toLowerCase()); }
    });
  }
  document.querySelectorAll('[data-theme-switch]').forEach(function (slot) { mount(slot, h(ThemeSwitch)); });

  function CopyButton(p) {
    var f = useFlash('Copy');
    return h(G.Button, {
      variant: p.metal ? 'liquid' : 'quiet', size: 'sm',
      'aria-label': f[0] === 'Copy' ? p.label : undefined,
      onClick: function () {
        copyText(p.text()).then(function () { f[1]('Copied'); }, function () { f[1]('Select and copy'); });
      }
    }, f[0]);
  }
  document.querySelectorAll('.code-copy[data-copy]').forEach(function (slot) {
    var block = slot.closest('.code');
    var pre = block && block.querySelector('pre');
    if (!pre) return;
    var lang = block.querySelector('.code-lang');
    var label = 'Copy ' + (lang && lang.textContent ? lang.textContent + ' ' : '') + 'code';
    mount(slot, h(CopyButton, { metal: slot.classList.contains('code-copy--metal'), label: label, text: function () { return pre.textContent.replace(/\n$/, ''); } }));
  });

  function PageActions(p) {
    var f = useFlash('Copy page');
    var cache = R.useRef(null);
    function load() {
      if (!cache.current) {
        cache.current = fetch(p.md, { credentials: 'same-origin' }).then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.text();
        });
        cache.current.catch(function () { cache.current = null; });
      }
      return cache.current;
    }
    function copyPage() {
      var done = function () { f[1]('Copied'); };
      var fail = function () { f[1]('Copy failed'); };
      if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write && window.isSecureContext) {
        var blob = load().then(function (t) { return new Blob([t], { type: 'text/plain' }); });
        navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]).then(done, function () {
          load().then(copyText).then(done, fail);
        });
      } else {
        load().then(copyText).then(done, fail);
      }
    }
    function open(url) { window.open(url, '_blank', 'noopener'); }
    return h(R.Fragment, null,
      h(G.Button, { variant: 'quiet', size: 'sm', iconStart: icon(ICON_COPY), onClick: copyPage, onPointerEnter: load, onFocus: load }, f[0]),
      h(G.Menu, {
        'aria-label': 'More page actions', align: 'end',
        trigger: h(G.Button, { variant: 'quiet', size: 'sm', shape: 'circle', 'aria-label': 'More page actions' }, icon(ICON_CHEVRON)),
        items: [
          { label: 'View as Markdown', onSelect: function () { location.href = p.md; } },
          { label: 'Open in Claude', onSelect: function () { open(p.claude); } },
          { label: 'Open in ChatGPT', onSelect: function () { open(p.chatgpt); } }
        ]
      }));
  }
  var actions = document.getElementById('page-actions');
  if (actions) {
    mount(actions, h(PageActions, {
      md: actions.getAttribute('data-md'), claude: actions.getAttribute('data-claude'), chatgpt: actions.getAttribute('data-chatgpt')
    }));
  }

  function SideNav(p) {
    var s = R.useState(p.start);
    R.useEffect(function () {
      if (p.start === p.value) return undefined;
      var t0 = performance.now(), raf = 0;
      function tick() {
        var nav = p.slot.querySelector('.ga-nav');
        var ready = nav && (nav.hasAttribute('data-ga-painted') || nav.classList.contains('ga-flat'));
        if (ready || performance.now() - t0 > 700) {
          raf = requestAnimationFrame(function () { p.slot.classList.remove('is-arriving'); s[1](p.value); });
        } else {
          raf = requestAnimationFrame(tick);
        }
      }
      raf = requestAnimationFrame(tick);
      return function () { cancelAnimationFrame(raf); };
    }, []);
    return h(G.NavList, { 'aria-label': p.label, items: p.items, value: s[0] });
  }
  document.querySelectorAll('[data-navlist]').forEach(function (slot) {
    var items = Array.prototype.map.call(slot.querySelectorAll('.ga-nav__link'), function (a) {
      return { label: a.textContent, href: a.getAttribute('href'), value: a.getAttribute('href') };
    });
    var hasPrev = !reduceMotion && prevUrl && prevUrl !== pageUrl && items.some(function (it) { return it.value === prevUrl; });
    if (hasPrev) slot.classList.add('is-arriving');
    mount(slot, h(SideNav, { slot: slot, label: slot.getAttribute('data-navlist'), items: items, value: pageUrl, start: hasPrev ? prevUrl : pageUrl }));
  });

  var tile = document.getElementById('element-tile');
  if (tile) {
    mount(tile, h(G.Pool, { className: 'tile', droplets: 4, seed: 31 },
      h('span', { className: 'tile-n text-data' }, '31'),
      h('span', { className: 'tile-sym' }, 'Ga'),
      h('span', { className: 'tile-name text-label' }, 'Gallium'),
      h('span', { className: 'tile-mp text-data' }, '29.76 °C')));
  }

  var paletteSlot = document.getElementById('palette');
  var searchButtons = document.querySelectorAll('[data-search]');
  if (paletteSlot && G.CommandPalette) {
    var opener = { open: null };
    var indexPromise = null;
    function loadIndex() {
      if (!indexPromise) {
        indexPromise = fetch('/docs/search.json').then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        });
        indexPromise.catch(function () { indexPromise = null; });
      }
      return indexPromise;
    }
    function toItems(pages) {
      return pages.map(function (p, i) {
        return {
          id: 'p' + i + '-' + String(p.url).replace(/[^a-zA-Z0-9-]+/g, '-'),
          label: p.title,
          description: p.description,
          group: p.group || 'Docs',
          keywords: p.headings || [],
          onSelect: function () { location.href = p.url; }
        };
      });
    }
    function Search() {
      var o = R.useState(false), items = R.useState([]), failed = R.useState(false);
      R.useEffect(function () { opener.open = function () { o[1](true); }; }, []);
      R.useEffect(function () {
        if (!o[0] || items[0].length) return;
        loadIndex().then(function (pages) { items[1](toItems(pages)); failed[1](false); }, function () { failed[1](true); });
      }, [o[0]]);
      return h(G.CommandPalette, {
        open: o[0], onOpenChange: o[1], items: items[0], label: 'Search the docs', placeholder: 'Search the docs',
        emptyText: failed[0] ? 'The search index did not load. Use the sidebar.' : (items[0].length ? 'No matching pages' : 'Loading the index'),
        footer: h(R.Fragment, null,
          h('span', null, h('kbd', null, '↑'), ' ', h('kbd', null, '↓'), ' to move'),
          h('span', null, h('kbd', null, 'Enter'), ' to open'),
          h('span', null, h('kbd', null, 'Esc'), ' to close'))
      });
    }
    mount(paletteSlot, h(Search));
    searchButtons.forEach(function (b) {
      b.addEventListener('click', function () { if (opener.open) opener.open(); });
      b.addEventListener('pointerenter', loadIndex, { once: true });
    });
    var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 1500); };
    idle(function () { loadIndex(); });
  }
})();
