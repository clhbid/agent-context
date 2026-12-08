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
    .split("|")
    .map((cell) => cell.trim());

// The export escapes raw HTML, so each Issues list arrives as `\<ul>\<li>…`.
export const discussionBody = (exported) => `${sections(exported).replaceAll("\\<", "<")}\n`;

export function checkRendering(body, html) {
  if (/&lt;(ul|li)/.test(html)) throw new Error("an Issues list renders as escaped text");

  const issuesCells = body
    .split(/\n\s*\n/)
    .map((block) => block.split("\n").filter((line) => line.startsWith("|")))
    .filter((rows) => rows.length > 2 && cells(rows[0]).includes("Issues"))
    .reduce((count, rows) => count + rows.length - 2, 0);
  const lists = html.match(/<td[^>]*>\s*<ul[\s>]/g)?.length ?? 0;
  if (lists !== issuesCells) throw new Error(`${lists} lists for ${issuesCells} Issues cells`);
}

const escapeHtml = (text) =>
  text
    .replace(/&(?!#?\w+;)/g, "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const inline = (text) =>
  escapeHtml(text)
    .replace(/\s*\((\[[^\]]+\]\(https:\/\/github\.com\/[^)]+\)(, )?)+\)/g, "")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/\*(.+?)\*/g, "<i>$1</i>");

function table(rows) {
  const [header, , ...body] = rows.map(cells);
  const kept = header.flatMap((name, i) => (name === "Issues" ? [] : [i]));
  const row = (tag, row) =>
    `<tr>${kept.map((i) => `<${tag}>${inline(row[i])}</${tag}>`).join("")}</tr>`;
  return `<table>${row("th", header)}${body.map((r) => row("td", r)).join("")}</table>`;
}

function block(text) {
  const lines = text.split("\n");
  if (lines[0].startsWith("|")) return table(lines);
  if (lines[0].startsWith("#")) return `<h2>${inline(lines[0].replace(/^#+ /, ""))}</h2>`;
  return lines.map((line) => `<p>${inline(line)}</p>`).join("");
}

export function emailBody(exported) {
  const parts = discussionBody(exported).split(/^(?=## )/m);
  const decisions = parts.filter((part) => /^## \S+ Decisions\n/.test(part));
  const html = [...decisions, ...parts.filter((part) => !decisions.includes(part))]
    .flatMap((part) => part.trim().split(/\n\s*\n/))
    .map(block)
    .join("");
  if (html.includes("github.com"))
    throw new Error("the email links to github.com, which the business can't open");
  return html;
}

function main([mode, path]) {
  const exported = readFileSync(path, "utf8");
  if (mode === "email") return emailBody(exported);
  if (mode !== "discussion")
    throw new Error("usage: publish-notes.mjs discussion|email <export.md>");

  const body = discussionBody(exported);
  const html = execFileSync(
    "gh",
    ["api", "markdown", "-f", "mode=gfm", "-f", "context=clhbid/clhbid.com", "-f", `text=${body}`],
    { encoding: "utf8" },
  );
  checkRendering(body, html);
  return body;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    process.stdout.write(main(process.argv.slice(2)));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
