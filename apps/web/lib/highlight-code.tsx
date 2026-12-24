import { cache, type CSSProperties } from "react"
import { createHighlighterCore } from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"

export type CodeLanguage = "tsx" | "bash" | "json" | "css"

// Documentation palettes must retain text contrast on both themed surfaces.
let highlighter: ReturnType<typeof createHighlighterCore> | undefined

export const highlightCode = cache(
  async (code: string, lang: CodeLanguage = "tsx") => {
    highlighter ??= createHighlighterCore({
      themes: [
        import("shiki/themes/github-light-high-contrast.mjs"),
        import("shiki/themes/github-dark-high-contrast.mjs"),
      ],
      langs: [
        import("shiki/langs/tsx.mjs"),
        import("shiki/langs/bash.mjs"),
        import("shiki/langs/json.mjs"),
        import("shiki/langs/css.mjs"),
      ],
      engine: createJavaScriptRegexEngine({ forgiving: true }),
    })
    const shiki = await highlighter
    const themes = {
      light: "github-light-high-contrast",
      dark: "github-dark-high-contrast",
    }
    // Text in a theme's own foreground needs no span: the line sets it.
    const foreground = {
      "--shiki-light": shiki.getTheme(themes.light).fg.toUpperCase(),
      "--shiki-dark": shiki.getTheme(themes.dark).fg.toUpperCase(),
    }
    return shiki
      .codeToTokens(code, { lang, themes, defaultColor: false })
      .tokens.map((line, index) =>
        line.length ? (
          // One HTML string per line keeps the page payload small: as React
          // elements, every token carried its class and style object twice,
          // once in the HTML and once in the server component payload.
          <span
            key={index}
            className="text-(--shiki-light) *:text-(--shiki-light) dark:text-(--shiki-dark) dark:*:text-(--shiki-dark)"
            style={foreground as CSSProperties}
            dangerouslySetInnerHTML={{ __html: lineHtml(line, foreground) }}
          />
        ) : (
          []
        )
      )
  }
)

type Token = { content: string; htmlStyle?: Record<string, string> }

const escapeHtml = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")

const styleOf = (style: Record<string, string> = {}) =>
  Object.entries(style)
    .map(([property, value]) => `${property}:${value}`)
    .join(";")

// Adjacent tokens of the same colour share one span.
function lineHtml(
  tokens: readonly Token[],
  foreground: Record<string, string>
) {
  const plain = styleOf(foreground)
  const runs: { style: string; content: string }[] = []
  for (const token of tokens) {
    const style = styleOf(token.htmlStyle)
    const last = runs.at(-1)
    if (last?.style === style) last.content += token.content
    else runs.push({ style, content: token.content })
  }
  return runs
    .map(({ style, content }) =>
      style === plain || !style
        ? escapeHtml(content)
        : `<span style="${style}">${escapeHtml(content)}</span>`
    )
    .join("")
}
