# Contributing to Gallium

Thanks for helping. This guide covers reporting a problem, asking for a component and sending a change.

## Report a problem

[Open a bug report](https://github.com/Sheikh566/gallium/issues/new?template=bug_report.yml). The metal is drawn on the GPU, so the most useful details are:

- the browser, its version and the operating system
- the GPU, if you know it (Chrome shows it at `chrome://gpu`)
- what `Gallium.supported()` returns in the console of the demo page
- whether `prefers-reduced-motion` is on
- a screenshot or a short screen recording

A link to a CodeSandbox or StackBlitz that shows the problem saves the most time.

## Ask for a component

[Open a component request](https://github.com/Sheikh566/gallium/issues/new?template=component_request.yml). Say what people will do with it and which library's version you like best. The [Status](README.md#status) section lists what is already planned.

## Send a change

```bash
npm install
```

```bash
npm test
```

```bash
npm run build
```

Before you open a pull request:

1. **Tests pass.** `npm test` runs every component twice, once with WebGL2 and once with the flat fallback, and checks keyboard use, ARIA and axe-core. A new component needs a suite in `test/` that both runs use.
2. **Types check.** `npm run typecheck`.
3. **Built files are committed.** The demo and script-tag users load `dist/` from the repository, so run `npm run build` and commit the result.
4. **Docs are updated.** Each component has a guide in `docs/components/`. Add or update it, and add the component to the README's list and to `demo/index.html`.
5. **The change is logged.** Add a line to the top section of `CHANGELOG.md`, and call out anything that can affect existing code.

### Design rules

The [brand book](docs/brand-book.md) is the reference for how Gallium looks, moves and reads. In short:

- Metal is opaque and reflects the one shared studio.
- Shapes move on springs: they stretch, overshoot and settle.
- Use metal for the controls a person touches. Text and layout stay on matte ground.
- Every control works by keyboard and stays legible in the flat fallback.
- Docs and UI text follow the brand book's Content section: plain sentences, sentence case, units on numbers, no em dashes.

### Accessibility

A change can't lower what the [Accessibility](README.md#accessibility) section promises. Use native elements where they exist, follow the WAI-ARIA Authoring Practices for custom widgets, and keep text on metal at 7:1 contrast or better in both themes.

## Releases

A maintainer publishes a GitHub Release named after the version in `package.json`, such as `v0.3.1`. A workflow then publishes the package to npm.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
