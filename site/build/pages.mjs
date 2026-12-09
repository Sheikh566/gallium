const componentGroups = [
  ['Inputs', ['Button', 'Toggle', 'Segmented', 'ToggleGroup', 'Slider', 'Checkbox', 'RadioGroup']],
  ['Fields', ['TextField', 'Textarea', 'NumberInput', 'Field', 'Select', 'Combobox', 'DateRangePicker']],
  ['Overlays', ['Menu', 'CommandPalette', 'Popover', 'Tooltip', 'Dialog', 'Drawer']],
  ['Feedback', ['Toast', 'Toaster', 'Alert', 'Progress', 'Spinner', 'Skeleton', 'EmptyState']],
  ['Data display', ['DataTable', 'Stat', 'Card', 'Badge', 'Avatar', 'Accordion', 'ScrollArea']],
  ['Navigation', ['AppShell', 'NavList', 'Tabs', 'Breadcrumbs', 'Pagination', 'Stepper']],
  ['Brand surfaces', ['Pool', 'Glyph']],
];

const guides = [
  ['Theming and integration', 'theming', 'docs/theming-and-integration.md'],
  ['Customizing the metal', 'customizing-metal', 'docs/customizing-metal.md'],
  ['App shell', 'app-shell', 'docs/app-shell.md'],
  ['Charts', 'charts', 'docs/charts.md'],
  ['Brand book', 'brand-book', 'docs/brand-book.md'],
];

export const descriptionOverrides = {
  '/docs/changelog': 'Release notes for every Gallium version, with the changes that can affect existing code.',
  '/docs/guides/app-shell': 'How to lay out a custom app frame around a NavList: a sidebar, a top bar and a phone layout.',
  '/docs/guides/charts': 'Colours and rules for charts you draw with SVG or a chart library beside Gallium.',
  '/docs/guides/customizing-metal': 'How to give an app its own metal: looks, alloys, finish, film, studios, meniscus scale and viscosity.',
};

export const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

function componentSource(name, sources) {
  const candidates = [`docs/components/${name}.md`, `docs/components/${kebab(name)}.md`];
  const found = candidates.find((path) => sources.has(path));
  if (!found) throw new Error(`No Markdown source for component ${name} (looked for ${candidates.join(', ')})`);
  return found;
}

export function sidebarPages(sources) {
  const start = [
    { navTitle: 'Getting started', url: '/docs/getting-started', source: 'docs/getting-started.md', kind: 'page', section: 'Start' },
    { navTitle: 'AI agents', url: '/docs/ai-agents', source: 'docs/ai-agents.md', kind: 'page', section: 'Start' },
    { navTitle: 'GalliumProvider', url: '/docs/components/provider', source: 'docs/components/GalliumProvider.md', kind: 'component', section: 'Start' },
  ];
  const components = componentGroups.flatMap(([group, names]) =>
    names.map((name) => ({
      navTitle: name,
      url: `/docs/components/${kebab(name)}`,
      source: componentSource(name, sources),
      kind: 'component',
      section: 'Components',
      group,
    })),
  );
  const guidePages = guides.map(([navTitle, slug, source]) => ({
    navTitle, url: `/docs/guides/${slug}`, source, kind: 'guide', section: 'Guides',
  }));
  const changelog = { navTitle: 'Changelog', url: '/docs/changelog', source: 'CHANGELOG.md', kind: 'changelog', section: 'Changelog' };
  return [...start, ...components, ...guidePages, changelog];
}

export function buildNav(pages) {
  const sections = [];
  for (const page of pages) {
    let section = sections.find((s) => s.title === page.section);
    if (!section) sections.push((section = { title: page.section, items: [] }));
    section.items.push({ title: page.navTitle, url: page.url, ...(page.group && { group: page.group }) });
  }
  return sections;
}
