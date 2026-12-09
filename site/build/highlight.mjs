import { createCssVariablesTheme, createHighlighter } from 'shiki';

const languages = ['jsx', 'tsx', 'javascript', 'typescript', 'css', 'html', 'bash', 'json', 'diff'];
const theme = createCssVariablesTheme({ name: 'gallium-classes', variablePrefix: '--hl-', fontStyle: false });
const tokenClass = /^var\(--hl-token-([a-z-]+)\)$/;

export const escapeHtml = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export async function createCodeHighlighter() {
  const highlighter = await createHighlighter({ themes: [theme], langs: languages });
  const loaded = new Set(highlighter.getLoadedLanguages());

  return function highlight(code, lang) {
    if (!loaded.has(lang)) return escapeHtml(code);
    const { tokens } = highlighter.codeToTokens(code, { lang, theme: 'gallium-classes' });
    return tokens
      .map((line) =>
        line
          .map(({ content, color }) => {
            const match = color?.match(tokenClass);
            return match ? `<span class="hl-${match[1]}">${escapeHtml(content)}</span>` : escapeHtml(content);
          })
          .join(''),
      )
      .join('\n');
  };
}
