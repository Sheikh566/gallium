const SITE = 'https://galliumui.dev';
const REPO = 'https://github.com/Sheikh566/gallium';
const NPM = 'https://www.npmjs.com/package/@sheikh566/gallium';
const PKG = '@sheikh566/gallium';
const REACT_UMD = 'https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js';
const REACT_DOM_UMD = 'https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js';
const THEME_KEY = 'gallium-theme';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const svg = (body, size = 20) =>
  `<svg viewBox="0 0 20 20" width="${size}" height="${size}" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

const icons = {
  search: svg('<circle cx="9" cy="9" r="5.5"/><path d="M13 13l4 4"/>', 18),
  menu: svg('<path d="M3 6h14M3 10h14M3 14h14"/>'),
  close: svg('<path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/>'),
  chevron: svg('<path d="M6 8l4 4 4-4"/>', 16),
  github: `<svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>`,
};

const absolute = (path) => SITE + path;

function agentPrompt(kind, mdUrl) {
  const tail = kind === 'component' ? 'help me use this component.' : 'help me use Gallium with it.';
  return `Read ${absolute(mdUrl)} and ${tail}`;
}

function importLine(kind, title) {
  if (kind !== 'component' || !/^[A-Z][A-Za-z]+$/.test(title)) return '';
  const names = title === 'Toaster' ? 'Toaster, toast' : title;
  return `import { ${names} } from '${PKG}';`;
}

function langOf(attrs) {
  const m = /language-([\w+-]+)/.exec(attrs) || /data-lang(?:uage)?="([\w+-]+)"/.exec(attrs);
  return m ? m[1].toLowerCase() : '';
}

function codeBlock(label, preHtml, { metal = false, line = false } = {}) {
  const head = label ? `<span class="code-lang">${esc(label)}</span>` : '<span class="code-lang"></span>';
  return `<div class="code${line ? ' code--line' : ''}"${label ? ` data-lang="${esc(label.toLowerCase())}"` : ''}><div class="code-head">${head}<span class="code-copy${metal ? ' code-copy--metal' : ''}" data-copy></span></div>${preHtml}</div>`;
}

function enhanceArticle(html) {
  let out = String(html || '');
  out = out.replace(/<pre(\s[^>]*)?>([\s\S]*?)<\/pre>/g, (whole, attrs = '', inner) => {
    const codeOpen = /^\s*<code([^>]*)>/.exec(inner);
    const lang = langOf(attrs) || (codeOpen ? langOf(codeOpen[1]) : '');
    return codeBlock(lang, whole);
  });
  out = out.replace(/<h([23])([^>]*\sid="([^"]+)"[^>]*)>([\s\S]*?)<\/h\1>/g, (whole, level, attrs, id, inner) =>
    /<a\s/.test(inner) ? whole : `<h${level}${attrs}><a class="h-link" href="#${id}">${inner}</a></h${level}>`);
  return markPropLists(out);
}

const PROP_SECTION = /^(props|items|columns|options)\b/i;

function markPropLists(html) {
  return html.split(/(?=<h2[\s>])/).map((section) => {
    const heading = /^<h2[^>]*>([\s\S]*?)<\/h2>/.exec(section);
    const text = heading ? heading[1].replace(/<[^>]+>/g, '').trim() : '';
    if (!PROP_SECTION.test(text)) return section;
    return section.replace(/<li>(\s*(?:<p>)?\s*)<code>/g, '<li class="prop">$1<code class="prop-name">');
  }).join('');
}

function head({ kind, title, description, url, mdUrl, version }) {
  const pageTitle = kind === 'landing' ? 'Gallium docs' : `${title} | Gallium docs`;
  const canonical = absolute(url);
  const v = esc(version);
  const themeBoot = `(function(){var d=document.documentElement;d.className+=' js';try{var t=localStorage.getItem('${THEME_KEY}');if(t==='light'||t==='dark')d.setAttribute('data-theme',t)}catch(e){}})();`;
  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
<link rel="alternate" type="text/markdown" href="${esc(mdUrl)}">
<meta property="og:type" content="${kind === 'landing' ? 'website' : 'article'}">
<meta property="og:site_name" content="Gallium">
<meta property="og:title" content="${esc(pageTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${SITE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="color-scheme" content="light dark">
<script>${themeBoot}</script>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/dist/fonts.css?v=${v}">
<link rel="stylesheet" href="/dist/tokens.css?v=${v}">
<link rel="stylesheet" href="/dist/gallium.css?v=${v}">
<link rel="stylesheet" href="/docs/assets/docs.css?v=${v}">
</head>`;
}

function themeSwitch(where = 'bar') {
  const opt = (v, label) => `<button type="button" role="radio" class="ga-seg__opt" data-v="${v}" aria-checked="false" tabindex="-1">${label}</button>`;
  return `<div class="theme-slot${where === 'side' ? ' theme-slot--side' : ''} needs-js" data-theme-switch><div class="ga-seg ga-seg--sm" role="radiogroup" aria-label="Theme">${opt('system', 'System')}${opt('light', 'Light')}${opt('dark', 'Dark')}</div></div>`;
}

function topBar(kind) {
  return `<header class="bar">
  <div class="bar-in">
    <a class="bar-menu" href="#sidebar" aria-controls="sidebar" aria-expanded="false">${icons.menu}<span class="ga-vh">Open navigation</span></a>
    <div class="bar-brand">
      <a class="mark" href="/">Gallium</a>
      <a class="bar-docs" href="/docs/"${kind === 'landing' ? ' aria-current="page"' : ''}>Docs</a>
    </div>
    <div class="bar-search">
      <button type="button" class="search needs-ga" data-search aria-haspopup="dialog">${icons.search}<span class="search-text">Search docs</span><kbd class="search-kbd" data-kbd>⌘K</kbd></button>
    </div>
    <div class="bar-end">
      ${themeSwitch()}
      <a class="bar-gh" href="${REPO}">${icons.github}<span class="ga-vh">Gallium on GitHub</span></a>
    </div>
  </div>
</header>`;
}

function navLink(item, url) {
  const on = item.url === url;
  return `<li class="ga-nav__item"><a class="ga-nav__link${on ? ' is-current' : ''}" href="${esc(item.url)}"${on ? ' aria-current="page" data-state="active"' : ' data-state="inactive"'}><span class="ga-nav__label">${esc(item.title)}</span></a></li>`;
}

function navGroup(label, items, url, key) {
  const id = `nav-${key}`;
  const links = items.map((it) => navLink(it, url)).join('');
  const holdsCurrent = items.some((it) => it.url === url);
  const heading = label ? `<p class="side-h" id="${id}">${esc(label)}</p>` : '';
  if (!holdsCurrent) {
    return `<div class="side-group">${heading}<div class="side-list"><ul class="ga-nav__list"${label ? ` aria-labelledby="${id}"` : ''}>${links}</ul></div></div>`;
  }
  const list = `<ul class="ga-nav__list">${links}</ul>`;
  const navLabel = label || 'Pages';
  return `<div class="side-group">${heading}<div class="side-list" data-navlist="${esc(navLabel)}"><nav class="ga-nav ga-nav--vertical" aria-label="${esc(navLabel)}">${list}</nav></div></div>`;
}

function sidebar(nav, url, version) {
  const sections = (nav || []).map((section, si) => {
    const items = section.items || [];
    const grouped = items.some((it) => it.group);
    const single = items.length === 1 && items[0].title === section.title;
    let body;
    if (grouped) {
      const groups = [];
      for (const it of items) {
        let g = groups.find((x) => x.title === (it.group || ''));
        if (!g) groups.push((g = { title: it.group || '', items: [] }));
        g.items.push(it);
      }
      body = groups.map((g, gi) => navGroup(g.title, g.items, url, `${si}-${gi}`)).join('');
      return `<div class="side-sec"><p class="side-sec-h">${esc(section.title)}</p>${body}</div>`;
    }
    body = navGroup(single ? '' : section.title, items, url, `${si}`);
    return `<div class="side-sec${single ? ' side-sec--single' : ''}">${body}</div>`;
  }).join('');
  return `<aside class="side" id="sidebar" aria-label="Sidebar">
  <div class="side-top"><a class="side-close" href="#">${icons.close}<span class="ga-vh">Close navigation</span></a></div>
  <nav class="side-nav" aria-label="Docs">${sections}</nav>
  <div class="side-foot">
    ${themeSwitch('side')}
    <span class="side-ver">v${esc(version)}</span>
    <a href="${REPO}">GitHub</a>
    <a href="${NPM}">npm</a>
    <a href="/llms.txt">llms.txt</a>
  </div>
</aside>`;
}

function tocList(toc) {
  return `<ul>${toc.map((t) => `<li class="toc-d${t.depth === 3 ? 3 : 2}"><a href="#${esc(t.id)}">${esc(t.text)}</a></li>`).join('')}</ul>`;
}

function rail(toc) {
  if (!toc || toc.length < 2) return '<div class="rail" aria-hidden="true"></div>';
  return `<aside class="rail"><nav class="toc" aria-labelledby="toc-h"><p class="toc-h" id="toc-h">On this page</p>${tocList(toc)}</nav></aside>`;
}

function inlineToc(toc) {
  if (!toc || toc.length < 2) return '';
  return `<details class="toc-inline"><summary>On this page</summary><nav aria-label="On this page">${tocList(toc)}</nav></details>`;
}

function pageActions(kind, mdUrl) {
  const prompt = agentPrompt(kind, mdUrl);
  const claude = `https://claude.ai/new?q=${encodeURIComponent(prompt)}`;
  const chatgpt = `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`;
  return `<div class="actions" id="page-actions" data-md="${esc(mdUrl)}" data-claude="${esc(claude)}" data-chatgpt="${esc(chatgpt)}">
  <details class="actions-menu">
    <summary class="ga-btn ga-btn--quiet ga-btn--sm"><span class="ga-btn__label">Page as Markdown${icons.chevron}</span></summary>
    <ul class="actions-pop">
      <li><a href="${esc(mdUrl)}">View as Markdown</a></li>
      <li><a href="${esc(claude)}">Open in Claude</a></li>
      <li><a href="${esc(chatgpt)}">Open in ChatGPT</a></li>
    </ul>
  </details>
</div>`;
}

function pager(prev, next) {
  if (!prev && !next) return '';
  const cell = (p, dir) => p
    ? `<a class="pager-${dir}" href="${esc(p.url)}" rel="${dir}"><span class="pager-k">${dir === 'prev' ? 'Previous' : 'Next'}</span><span class="pager-t">${esc(p.title)}</span></a>`
    : '<span></span>';
  return `<nav class="pager" aria-label="Previous and next page">${cell(prev, 'prev')}${cell(next, 'next')}</nav>`;
}

function articleHeader({ kind, title, mdUrl, live }, ledeHtml) {
  const imp = importLine(kind, title);
  const lede = ledeHtml ? `<p class="lede">${ledeHtml}</p>` : '';
  const importRow = imp
    ? `<div class="doc-import">${codeBlock('', `<pre><code class="language-js">${esc(imp)}</code></pre>`, { line: true })}${live ? `<a class="live" href="${esc(live.url)}">${esc(live.label)}</a>` : ''}</div>`
    : '';
  return `<header class="doc-head">
  <div class="doc-title"><h1>${esc(title)}</h1>${pageActions(kind, mdUrl)}</div>
  ${lede}
  ${importRow}
</header>`;
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'", nbsp: ' ' };
const normalize = (s) => s.replace(/\s+/g, ' ').trim();

function plainChars(html) {
  const chars = [];
  const re = /<[^>]*>|&(#?\w+);|[\s\S]/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[0][0] === '<' && m[0].length > 1) chars.push({ tag: m[0], end: re.lastIndex });
    else chars.push({ ch: m[1] ? (ENTITIES[m[1]] ?? m[0]) : m[0], end: re.lastIndex });
  }
  return chars;
}

function splitLead(html, description) {
  const target = normalize(description);
  const m = /^\s*<p>([\s\S]*?)<\/p>\s*/.exec(html);
  if (!target || !m) return null;
  const inner = m[1];
  let text = '', depth = 0, cut = -1;
  for (const c of plainChars(inner)) {
    if (c.tag) {
      if (/^<\//.test(c.tag)) depth -= 1;
      else if (!/\/>$/.test(c.tag) && !/^<(br|img|wbr)\b/i.test(c.tag)) depth += 1;
    } else {
      text += c.ch;
    }
    const seen = normalize(text);
    if (seen === target && depth === 0) { cut = c.end; break; }
    if (!target.startsWith(seen)) return null;
  }
  if (cut < 0) return null;
  const rest = inner.slice(cut).trim();
  const lead = inner.slice(0, cut).trim();
  return { lead, body: (rest ? `<p>${rest}</p>\n` : '') + html.slice(m[0].length) };
}

function docMain(props) {
  const { kind, html, toc, prev, next, description, descriptionHtml } = props;
  const split = kind === 'changelog' ? null : splitLead(String(html || ''), description || '');
  const ledeHtml = split ? descriptionHtml || split.lead : '';
  const body = enhanceArticle(split ? split.body : String(html || ''));
  return `<main class="main" id="content" tabindex="-1">
  <article class="doc doc--${esc(kind)}">
    ${articleHeader(props, ledeHtml)}
    ${inlineToc(toc)}
    <div class="prose">${body}</div>
  </article>
  ${pager(prev, next)}
</main>
${rail(toc)}`;
}

function groupComponents(components) {
  const groups = [];
  for (const c of components || []) {
    const name = c.group || 'Other';
    let g = groups.find((x) => x.title === name);
    if (!g) groups.push((g = { title: name, items: [] }));
    g.items.push(c);
  }
  return groups;
}

function landingMain({ components, mdUrl, version }) {
  const install = `npm install ${PKG}`;
  const usage = [
    `<span class="tk-k">import</span> { Button, Toggle } <span class="tk-k">from</span> <span class="tk-s">'${PKG}'</span>;`,
    `<span class="tk-k">import</span> <span class="tk-s">'${PKG}/tokens.css'</span>;`,
    `<span class="tk-k">import</span> <span class="tk-s">'${PKG}/gallium.css'</span>;`,
    '',
    `&lt;<span class="tk-t">Button</span> <span class="tk-a">onClick</span>={startPour}&gt;Start pour&lt;/<span class="tk-t">Button</span>&gt;`,
    `&lt;<span class="tk-t">Toggle</span> <span class="tk-a">defaultChecked</span>&gt;Auto-calibrate&lt;/<span class="tk-t">Toggle</span>&gt;`,
  ].join('\n');
  const groups = groupComponents(components);
  const total = (components || []).length;
  const grid = groups.map((g) => `<section class="cg" aria-labelledby="cg-${esc(g.title.toLowerCase().replace(/\W+/g, '-'))}">
      <h3 class="cg-h" id="cg-${esc(g.title.toLowerCase().replace(/\W+/g, '-'))}">${esc(g.title)} <span>${g.items.length}</span></h3>
      <ul class="cg-list">${g.items.map((c) => `<li><a href="${esc(c.url)}"><span class="cg-name">${esc(c.title)}</span><span class="cg-desc">${esc(c.description)}</span></a></li>`).join('')}</ul>
    </section>`).join('');
  const llms = `${SITE}/llms.txt`;
  const agentLine = `Read ${llms} before you write Gallium code.`;
  return `<main class="main main--landing" id="content" tabindex="-1">
  <div class="land">
    <section class="land-hero" aria-labelledby="land-h">
      <div class="land-intro">
        <h1 id="land-h">Gallium docs</h1>
        <p class="lede">Gallium is a React library of ${total || 42} components. One WebGL2 renderer draws its controls as liquid metal, and they fall back to flat CSS where WebGL2 is missing.</p>
        <div class="land-install">${codeBlock('Install', `<pre><code class="language-bash">${esc(install)}</code></pre>`, { metal: true, line: true })}</div>
        <p class="land-links"><a href="/docs/getting-started">Getting started</a><a href="/docs/guides/theming">Theming</a><a href="/examples/dashboard/">Example dashboard</a><a href="/docs/changelog">Changelog, v${esc(version)}</a></p>
      </div>
      <div class="land-tile" aria-hidden="true">
        <div class="tile-slot" id="element-tile"><div class="ga-pool tile"><div class="ga-pool__content"><span class="tile-n text-data">31</span><span class="tile-sym">Ga</span><span class="tile-name text-label">Gallium</span><span class="tile-mp text-data">29.76 °C</span></div></div></div>
      </div>
    </section>

    <section class="land-row" aria-labelledby="use-h">
      <div class="land-use">
        <h2 id="use-h">Use a component</h2>
        <p>Import the CSS once at the root, then import components by name. React 18 or later is a peer dependency.</p>
        ${codeBlock('app.jsx', `<pre><code class="language-jsx">${usage}</code></pre>`)}
      </div>
      <div class="land-agents" aria-labelledby="agents-h">
        <h2 id="agents-h">For AI agents</h2>
        <p>Point your agent at <a href="/llms.txt"><code>llms.txt</code></a>. It lists every page with a one-line summary.</p>
        <p>Every page has a Markdown twin: add <code>.md</code> to its URL, as in <a href="/docs/components/button.md"><code>/docs/components/button.md</code></a>.</p>
        ${codeBlock('Prompt', `<pre><code class="language-text">${esc(agentLine)}</code></pre>`)}
        <p><a href="/docs/ai-agents">Set up your agent</a></p>
      </div>
    </section>

    <section class="land-comps" aria-labelledby="comps-h">
      <h2 id="comps-h">Components</h2>
      ${grid}
    </section>
  </div>
</main>`;
}

function scripts(version) {
  const v = esc(version);
  return `<script src="${REACT_UMD}" defer></script>
<script src="${REACT_DOM_UMD}" defer></script>
<script src="/dist/gallium.js?v=${v}" defer></script>
<script src="/docs/assets/docs.js?v=${v}" defer></script>`;
}

/**
 * Renders one docs page as a complete HTML document. Pure: no file I/O.
 * kind is 'landing' | 'page' | 'component' | 'guide' | 'changelog'.
 */
export function renderPage(props) {
  const { kind = 'page', url, mdUrl, nav, version, toc = [] } = props;
  const main = kind === 'landing' ? landingMain(props) : docMain({ ...props, toc });
  return `<!doctype html>
<html lang="en">
${head(props)}
<body class="kind-${esc(kind)}" data-url="${esc(url)}" data-md="${esc(mdUrl)}">
<a class="skip" href="#content">Skip to content</a>
${topBar(kind)}
<div class="shell${kind === 'landing' ? ' shell--landing' : ''}">
${sidebar(nav, url, version)}
<div class="side-scrim" aria-hidden="true"></div>
${main}
</div>
<div id="palette"></div>
${scripts(version)}
</body>
</html>
`;
}
