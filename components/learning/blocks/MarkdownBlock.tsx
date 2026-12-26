"use client";

import type { ReactNode } from "react";
import { MathText } from "./MathText";
import { EducationalText } from "../EducationalText";

export { InlineMathText } from "../EducationalText";

function safeHref(value: string) {
  const href = value.trim();
  if (href.startsWith("/") || href.startsWith("#")) return href;
  try {
    const url = new URL(href);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function inlineContent(value: string, keyPrefix: string): ReactNode[] {
  const tokens = value.split(/(\$\$[^$]+\$\$|\$[^$\n]+\$|\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`|\[[^\]]+\]\([^\)]+\))/g).filter(Boolean);

  return tokens.map((token, index) => {
    const key = `${keyPrefix}-${index}`;
    if (token.startsWith("$$") && token.endsWith("$$")) return <span key={key} className="lesson-math-box"><MathText math={token.slice(2, -2)} block /></span>;
    if (token.startsWith("$") && token.endsWith("$")) return <MathText key={key} math={token.slice(1, -1)} />;
    if (token.startsWith("**") && token.endsWith("**")) return <strong key={key}>{inlineContent(token.slice(2, -2), key)}</strong>;
    if (token.startsWith("*") && token.endsWith("*")) return <em key={key}>{inlineContent(token.slice(1, -1), key)}</em>;
    if (token.startsWith("`") && token.endsWith("`")) return <code key={key} className="rounded bg-[#F1F1F1] px-1.5 py-0.5 font-mono text-[0.9em] text-[#111111]">{token.slice(1, -1)}</code>;

    const link = token.match(/^\[([^\]]+)\]\(([^\)]+)\)$/);
    if (link) {
      const href = safeHref(link[2]);
      if (href) return <a key={key} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noreferrer" : undefined} className="font-semibold text-[#111111] underline decoration-[#E5E5E5] underline-offset-2 hover:text-[#666666]">{link[1]}</a>;
      return <span key={key}>{link[1]}</span>;
    }

    return <span key={key}>{token}</span>;
  });
}

function splitTableRow(line: string) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
}

function isTableDivider(line: string) {
  return splitTableRow(line).length > 0 && splitTableRow(line).every((cell) => /^:?-{3,}:?$/.test(cell));
}

function renderTable(lines: string[], key: string) {
  const headers = splitTableRow(lines[0]);
  const rows = lines.slice(2).map(splitTableRow);
  // A row with only a bold first cell (e.g. "**Squares and products**") is a section heading:
  // it spans the whole table and sits in the middle.
  const isGroup = (row: string[]) => /^\*\*[^*]+\*\*$/.test(row[0] ?? "") && row.slice(1).every((cell) => !cell);
  return (
    <div key={key} className="md-table my-5 overflow-x-auto rounded-xl border-2 border-[#1A1814]">
      <table className="min-w-full border-collapse text-left text-[15px]">
        <thead>
          <tr>
            {headers.map((header, index) => (
              <th key={`${key}-h-${index}`} className="border-b-2 border-r border-[#1A1814] border-r-[#3A3428] bg-[#1A1814] px-4 py-2.5 font-bold text-[#F6EFDC] last:border-r-0">
                {inlineContent(header, `${key}-header-${index}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) =>
            isGroup(row) ? (
              <tr key={`${key}-r-${rowIndex}`} className="md-group">
                <td colSpan={headers.length} className="border-y-2 border-[#1A1814] bg-[#F3E2A8] px-4 py-2 text-center text-[15px] font-black uppercase tracking-[0.08em] text-[#1A1814]">
                  {inlineContent((row[0] ?? "").replace(/^\*\*|\*\*$/g, ""), `${key}-g-${rowIndex}`)}
                </td>
              </tr>
            ) : (
              <tr key={`${key}-r-${rowIndex}`} className="odd:bg-[#FFFDF7] even:bg-[#F6F0E1]">
                {headers.map((_, columnIndex) => (
                  <td key={`${key}-c-${rowIndex}-${columnIndex}`} className="border border-[#CFC6B0] px-4 py-2.5 text-[#26231C] first:border-l-0 last:border-r-0">
                    {inlineContent(row[columnIndex] ?? "", `${key}-cell-${rowIndex}-${columnIndex}`)}
                  </td>
                ))}
              </tr>
            ),
          )}
        </tbody>
      </table>
    </div>
  );
}

const CARD_TINTS = ["blue", "green", "rose", "violet", "amber"] as const;

export function MarkdownBlock({ markdown, size }: { markdown: string; size?: "sm" }) {
  const small = size === "sm";
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const output: ReactNode[] = [];
  let index = 0;
  let cardCount = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) { index += 1; continue; }

    if (line.trim().startsWith("```") || line.trim().startsWith("~~~")) {
      const fence = line.trim().slice(0, 3);
      const codeLines: string[] = [];
      index += 1;
      while (index < lines.length && !lines[index].trim().startsWith(fence)) { codeLines.push(lines[index]); index += 1; }
      if (index < lines.length) index += 1;
      output.push(<pre key={`code-${index}`} className="my-5 overflow-x-auto rounded-2xl bg-[#111111] p-4 font-mono text-sm leading-6 text-white"><code>{codeLines.join("\n")}</code></pre>);
      continue;
    }

    const oneLine = line.trim().match(/^\$\$(.+)\$\$$/);
    if (oneLine) {
      output.push(<div key={`display-math-${index}`} className="lesson-math-box"><MathText math={oneLine[1].trim()} block /></div>);
      index += 1;
      continue;
    }

    if (line.trim() === "$$") {
      const mathLines: string[] = [];
      index += 1;
      while (index < lines.length && lines[index].trim() !== "$$") {
        mathLines.push(lines[index].trim());
        index += 1;
      }
      if (index < lines.length) index += 1;
      output.push(
        <div key={`display-math-${index}`} className="lesson-math-box">
          <MathText math={mathLines.join("\n")} block />
        </div>,
      );
      continue;
    }

    // Cards: ":::card Label" opens a tinted card whose label sits on top of its content; ":::" closes it.
    const card = line.trim().match(/^:::card\s*(.*)$/);
    if (card) {
      const inner: string[] = [];
      index += 1;
      while (index < lines.length && lines[index].trim() !== ":::") { inner.push(lines[index]); index += 1; }
      if (index < lines.length) index += 1;
      const tint = CARD_TINTS[cardCount % CARD_TINTS.length];
      cardCount += 1;
      output.push(
        <div key={`card-${index}`} className={`lesson-card lesson-card-${tint}`}>
          {card[1].trim() ? <p className="lesson-card-label">{inlineContent(card[1].trim(), `card-label-${index}`)}</p> : null}
          {inner.some((text) => text.trim()) ? <MarkdownBlock markdown={inner.join("\n")} /> : null}
        </div>,
      );
      continue;
    }

    // Centring: "-> text <-" centres one line (a heading too, "-> ## Title <-").
    // A line holding just "->" starts a centred block that runs to a line holding just "<-".
    if (line.trim() === "->") {
      const inner: string[] = [];
      index += 1;
      while (index < lines.length && lines[index].trim() !== "<-") { inner.push(lines[index]); index += 1; }
      if (index < lines.length) index += 1;
      output.push(<div key={`centre-${index}`} className="lesson-centre"><MarkdownBlock markdown={inner.join("\n")} /></div>);
      continue;
    }
    const centred = line.trim().match(/^->\s*(.+?)\s*<-$/);
    if (centred) {
      output.push(<div key={`centre-${index}`} className="lesson-centre"><MarkdownBlock markdown={centred[1]} /></div>);
      index += 1;
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const level = Math.min(heading[1].length, 4);
      const Tag = `h${level}` as "h1" | "h2" | "h3" | "h4";
      const classes = small
        ? (level === 1 ? "mt-6 font-serif text-3xl text-[#111111]" : level === 2 ? "mt-5 font-serif text-2xl text-[#111111]" : "mt-4 font-serif text-xl text-[#111111]")
        : (level === 1 ? "mt-8 font-serif text-4xl text-[#111111]" : level === 2 ? "mt-7 font-serif text-3xl text-[#111111]" : "mt-6 font-serif text-2xl text-[#111111]");
      output.push(<Tag key={`heading-${index}`} className={classes}>{inlineContent(heading[2], `heading-${index}`)}</Tag>);
      index += 1;
      continue;
    }

    if (/^(\*{3,}|-{3,}|_{3,})\s*$/.test(line.trim())) { output.push(<hr key={`hr-${index}`} className="my-7 border-[#E5E5E5]" />); index += 1; continue; }

    if (line.trim().startsWith(">")) {
      const quoteLines: string[] = [];
      while (index < lines.length && lines[index].trim().startsWith(">")) { quoteLines.push(lines[index].trim().replace(/^>\s?/, "")); index += 1; }
      output.push(<blockquote key={`quote-${index}`} className={`my-5 border-l-4 border-[#E9BC3A] bg-[#F7F7F8] px-5 py-3 font-serif italic text-[#444444] ${small ? "text-base leading-7" : "text-lg leading-8"}`}>{quoteLines.map((quote, quoteIndex) => <p key={quoteIndex}>{inlineContent(quote, `quote-${index}-${quoteIndex}`)}</p>)}</blockquote>);
      continue;
    }

    if ((line.includes("|") && index + 1 < lines.length && isTableDivider(lines[index + 1]))) {
      const tableLines = [line, lines[index + 1]];
      index += 2;
      while (index < lines.length && lines[index].includes("|") && lines[index].trim()) { tableLines.push(lines[index]); index += 1; }
      output.push(renderTable(tableLines, `table-${index}`));
      continue;
    }

    if (/^\s*[-*+]\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\s*[-*+]\s+/.test(lines[index])) { items.push(lines[index].replace(/^\s*[-*+]\s+/, "")); index += 1; }
      output.push(<ul key={`ul-${index}`} className="my-5 list-disc space-y-2 pl-6 text-[#333333]">{items.map((item, itemIndex) => <li key={itemIndex}>{inlineContent(item, `ul-${index}-${itemIndex}`)}</li>)}</ul>);
      continue;
    }

    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index])) { items.push(lines[index].replace(/^\s*\d+[.)]\s+/, "")); index += 1; }
      output.push(<ol key={`ol-${index}`} className="my-5 list-decimal space-y-2 pl-6 text-[#333333]">{items.map((item, itemIndex) => <li key={itemIndex}>{inlineContent(item, `ol-${index}-${itemIndex}`)}</li>)}</ol>);
      continue;
    }

    const paragraph: string[] = [line];
    index += 1;
    while (index < lines.length && lines[index].trim() && !/^(#{1,6})\s+/.test(lines[index]) && !/^\s*[-*+]\s+/.test(lines[index]) && !/^\s*\d+[.)]\s+/.test(lines[index]) && !lines[index].trim().startsWith(">") && !lines[index].trim().startsWith("->") && !lines[index].trim().startsWith(":::") && !lines[index].trim().startsWith("```") && !/^(\*{3,}|-{3,}|_{3,})\s*$/.test(lines[index].trim())) { paragraph.push(lines[index]); index += 1; }
    output.push(<p key={`paragraph-${index}`} className="my-4 text-base leading-8 text-[#333333]">{inlineContent(paragraph.join(" "), `paragraph-${index}`)}</p>);
  }

  // Equations written one after another sit side by side on one centred line.
  const grouped: ReactNode[] = [];
  let mathRun: ReactNode[] = [];
  const isMath = (node: ReactNode) => typeof node === "object" && node !== null && "key" in node && String(node.key).startsWith("display-math-");
  const flush = () => {
    if (mathRun.length > 1) grouped.push(<div key={`math-row-${grouped.length}`} className="lesson-math-row">{mathRun}</div>);
    else grouped.push(...mathRun);
    mathRun = [];
  };
  for (const node of output) {
    if (isMath(node)) mathRun.push(node);
    else { flush(); grouped.push(node); }
  }
  flush();

  return <div className={small ? "markdown-content markdown-sm" : "markdown-content"}>{grouped.length ? grouped : <p className="text-sm text-[#999999]">No Markdown content yet.</p>}</div>;
}
