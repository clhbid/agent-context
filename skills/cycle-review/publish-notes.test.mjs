import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkRendering, discussionBody, emailBody } from "./publish-notes.mjs";

const fixture = (name) => readFileSync(new URL(`fixtures/${name}`, import.meta.url), "utf8");

test("the discussion body starts at the first section, with the Issues lists unescaped", () => {
  // Act
  const body = discussionBody(fixture("export.md"));

  // Assert
  assert.equal(body, fixture("discussion.md"));
});

test("the rendering check passes one list per Issues list written, skipping an empty cell", () => {
  // Arrange
  const html =
    '<td><ul dir="auto"><li>a</li></ul></td><td><ul dir="auto"><li>b</li></ul></td><td><ul dir="auto"><li>c</li></ul></td>';

  // Act, Assert
  assert.doesNotThrow(() => checkRendering(fixture("discussion.md"), html));
});

test("the rendering check fails on an Issues list rendered as text", () => {
  // Arrange
  const html =
    '<td><ul dir="auto"><li>a</li></ul></td><td><ul dir="auto"><li>b</li></ul></td><td>&lt;ul&gt;&lt;li&gt;c</td>';

  // Act, Assert
  assert.throws(() => checkRendering(fixture("discussion.md"), html), /escaped/);
});

test("the rendering check fails when an Issues list goes missing", () => {
  // Arrange
  const html =
    '<td><ul dir="auto"><li>a</li></ul></td><td><ul dir="auto"><li>b</li></ul></td><td>c</td>';

  // Act, Assert
  assert.throws(() => checkRendering(fixture("discussion.md"), html), /2 of 3 Issues lists render/);
});

test("the email body puts Decisions first and leaves out every GitHub reference", () => {
  // Act
  const body = emailBody(fixture("export.md"));

  // Assert
  assert.equal(body, fixture("email.html"));
});

test("the discussion body unescapes only the Issues lists", () => {
  // Act
  const body = discussionBody("## Notes\n\nKeep \\<b> as text. | \\<ul>\\<li>x\\</li>\\</ul> |\n");

  // Assert
  assert.equal(body, "## Notes\n\nKeep \\<b> as text. | <ul><li>x</li></ul> |\n");
});

test("an export with no section is refused", () => {
  // Act, Assert
  assert.throws(() => discussionBody("# Title only\n"), /no ## section/);
});

test("the email body refuses a GitHub link outside an Issues cell or reference", () => {
  // Arrange
  const notes = "## ⚖️ Decisions\n\nSee [the board](https://github.com/orgs/acme/projects/1).\n";

  // Act, Assert
  assert.throws(() => emailBody(notes), /github\.com/);
});
