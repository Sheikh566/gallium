# AI agents

Gallium's docs are available as Markdown for coding agents, on the site and inside the npm package.

## What exists
- [llms.txt](https://galliumui.dev/llms.txt): an index of every page, with the setup and the conventions every component shares.
- [llms-full.txt](https://galliumui.dev/llms-full.txt): every page in one file.
- A Markdown twin of every docs page: add `.md` to the URL, as in `https://galliumui.dev/docs/components/button.md`.
- In the installed package: `node_modules/@sheikh566/gallium/llms.txt` and `node_modules/@sheikh566/gallium/docs/`.

## A prompt to paste
Give this to an agent at the start of a task:

```text
This project uses the Gallium React library (@sheikh566/gallium). Before writing Gallium code, read https://galliumui.dev/llms.txt, then the .md page of each component you use, such as https://galliumui.dev/docs/components/data-table.md. Use only the props those pages list.
```

## Rules for your repo
Paste this block into the `AGENTS.md` or `CLAUDE.md` at the root of your repo. It points the agent at the docs in `node_modules`, which match your installed version.

```md
<!-- BEGIN:gallium-agent-rules -->
## Gallium (@sheikh566/gallium)
- Before writing Gallium code, read node_modules/@sheikh566/gallium/llms.txt and the component's page in node_modules/@sheikh566/gallium/docs/components/. Prefer them to memory. Use only documented props.
- Setup: import '@sheikh566/gallium/tokens.css' and '@sheikh566/gallium/gallium.css' once. Import components from '@sheikh566/gallium' or '@sheikh566/gallium/<kebab-name>'.
- Beside Tailwind v4 or shadcn/ui, load tokens.prefixed.css instead of tokens.css, and declare `@layer theme, base, gallium, components, utilities;` before `@import "tailwindcss"`.
- Pass collections as data props (options, items, tabs, steps, columns). There are no compound child components.
- Controlled: value or checked with onChange, open with onOpenChange. Uncontrolled: defaultValue, defaultChecked, defaultOpen. `ref` reaches the native input, button, textarea or dialog.
- Style with the documented --ga-* hooks, data-state, data-disabled and data-theme. Never target internal class names.
- One liquid Button per group. The other Buttons are variant="quiet".
- Labels on metal are two or three words, verb first ("Start pour").
- Status colours (patina, brass, rust) always come with a word.
- Leave 24px clear around Buttons and Pools for their shadow. Never clip metal with overflow: hidden.
- Metal goes on controls a person touches and on one hero surface per view. Body copy never sits on metal.
<!-- END:gallium-agent-rules -->
```

## Rules for agents
An agent reading this page follows the block above. The reasons behind the design rules are in the [brand book](brand-book.md), and the layer and token setup in [Theming and integration](theming-and-integration.md).

## Where the Markdown comes from
The site, `llms.txt`, `llms-full.txt` and the package's `docs/` folder are all built from the same Markdown files in the Gallium repository. The site follows the main branch, which can be ahead of your version.
