/**
 * Minimal inline text formatting for blog content: a lightweight,
 * Markdown-like syntax (`**bold**` / `*italic*`) that the admin's formatting
 * toolbar (see components/admin/RichTextArea.tsx) inserts into the plain
 * <textarea>, and that the public blog page parses back into real
 * <strong>/<em> elements. Deliberately not full Markdown or raw HTML — this
 * keeps admin content 100% plain text (safe, no dangerouslySetInnerHTML,
 * no XSS surface) while still supporting the one formatting need requested.
 */

import { Fragment } from "react";

type InlineToken =
  | { type: "text"; content: string }
  | { type: "bold"; content: string }
  | { type: "italic"; content: string };

function parseInlineFormatting(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const pattern = /\*\*(.+?)\*\*|\*(.+?)\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: "text", content: text.slice(lastIndex, match.index) });
    }
    if (match[1] !== undefined) {
      tokens.push({ type: "bold", content: match[1] });
    } else if (match[2] !== undefined) {
      tokens.push({ type: "italic", content: match[2] });
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: "text", content: text.slice(lastIndex) });
  }

  return tokens;
}

/** Renders a single line/paragraph of content, turning `**bold**` and `*italic*` into real markup. */
export function FormattedText({
  text,
  tone = "light",
}: {
  text: string;
  /** Dark storefront pages need light bold text. */
  tone?: "light" | "dark";
}) {
  const tokens = parseInlineFormatting(text);
  const boldClass = tone === "dark" ? "font-semibold text-white" : "font-semibold text-ink";

  return (
    <>
      {tokens.map((token, index) => {
        if (token.type === "bold") {
          return (
            <strong key={index} className={boldClass}>
              {token.content}
            </strong>
          );
        }
        if (token.type === "italic") {
          return (
            <em key={index} className="italic">
              {token.content}
            </em>
          );
        }
        return <Fragment key={index}>{token.content}</Fragment>;
      })}
    </>
  );
}
