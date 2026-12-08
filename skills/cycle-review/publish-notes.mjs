#!/usr/bin/env node
// Turns the notes, exported from the Claude Doc as markdown, into the discussion body or the email
// body, and prints it.
//
//   node publish-notes.mjs discussion <export.md>
//   node publish-notes.mjs email <export.md>
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const sections = (notes) => notes.slice(notes.search(/^## /m)).trimEnd();

const cells = (row) =>
  row
    .trim()
    .replace(/^\||\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim());

// The export escapes raw HTML, so each Issues list arrives as `\<ul>\<li>…`.
export const discussionBody = (exported) => `${sections(exported).replaceAll("\\<", "<")}\n`;

export function checkRendering(body, html) {
  if (/&lt;(ul|li)/.test(html)) throw new Error("an Issues list renders as escaped text");

  const written = body
    .split(/\n\s*\n/)
    .map((block) =>
      block
        .split("\n")
        .filter((line) => line.startsWith("|"))
        .map(cells),
    )
    .flatMap(([header = [], , ...rows]) => {
      const issues = header.indexOf("Issues");
      return issues < 0 ? [] : rows.filter((row) => row[issues]?.includes("<ul>"));
    }).length;
  const rendered = html.match(/<td[^>]*>\s*<ul[\s>]/g)?.length ?? 0;
  if (rendered !== written) throw new Error(`${rendered} of ${written} Issues lists render`);
}

const escapeHtml = (text) =>
  text
    .replace(/&(?!#?\w+;)/g, "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

// A markdown escape such as `\*` is parked in the Private Use Area until the formatting is done.
const PARKED = 0xe000;

const inline = (text) =>
  escapeHtml(text)
    .replace(/\\([\\`*_[\]()#|<>!-])/g, (_, char) =>
      String.fromCharCode(PARKED + char.charCodeAt(0)),
    )
    .replace(/\s*\((\[[^\]]+\]\(https:\/\/github\.com\/[^)]+\)(, )?)+\)/g, "")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*(\S.*?\S|\S)\*\*/g, "<b>$1</b>")
    .replace(/\*(\S.*?\S|\S)\*/g, "<i>$1</i>")
    .replace(/\b_(\S.*?\S|\S)_\b/g, "<i>$1</i>")
    .replace(/[\ue000-\ue0ff]/g, (char) => String.fromCharCode(char.charCodeAt(0) - PARKED));

function table(rows) {
  const [header, , ...body] = rows.map(cells);
  const kept = header.flatMap((name, i) => (name === "Issues" ? [] : [i]));
  const tr = (tag, row) =>
    `<tr>${kept.map((i) => `<${tag}>${inline(row[i])}</${tag}>`).join("")}</tr>`;
  return `<table>${tr("th", header)}${body.map((row) => tr("td", row)).join("")}</table>`;
}

function block(text) {
  const lines = text.split("\n");
  if (lines[0].startsWith("|")) return table(lines);
  if (lines[0].startsWith("#")) return `<h2>${inline(lines[0].replace(/^#+ /, ""))}</h2>`;
  return lines.map((line) => `<p>${inline(line)}</p>`).join("");
}

export function emailBody(exported) {
  const parts = discussionBody(exported).split(/^(?=## )/m);
  const decisions = parts.filter((part) => /^## .*\bDecisions\s*\n/.test(part));
  const html = [...decisions, ...parts.filter((part) => !decisions.includes(part))]
    .flatMap((part) => part.trim().split(/\n\s*\n/))
    .map(block)
    .join("");
  if (html.includes("github.com"))
    throw new Error("the email links to github.com, which the business can't open");
  return `${html}\n`;
}

function checkedDiscussionBody(exported) {
  const body = discussionBody(exported);
  const html = execFileSync(
    "gh",
    ["api", "markdown", "-f", "mode=gfm", "-f", "context=clhbid/clhbid.com", "-f", `text=${body}`],
    { encoding: "utf8" },
  );
  checkRendering(body, html);
  return body;
}

const modes = { discussion: checkedDiscussionBody, email: emailBody };

function main([mode, path]) {
  if (!(modes[mode] && path))
    throw new Error("usage: publish-notes.mjs discussion|email <export.md>");
  return modes[mode](readFileSync(path, "utf8"));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    process.stdout.write(main(process.argv.slice(2)));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
