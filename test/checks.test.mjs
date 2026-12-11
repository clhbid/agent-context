import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, test } from "node:test";

const repo = resolve(import.meta.dirname, "..");
let root;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "check-skills-"));
  mkdirSync(join(root, "skills"));
  symlinkSync(join(repo, "node_modules"), join(root, "node_modules"));
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

function addSkill(folder, skillMd) {
  mkdirSync(join(root, "skills", folder));
  if (skillMd !== undefined) writeFileSync(join(root, "skills", folder, "SKILL.md"), skillMd);
}

function run(command, args) {
  const { status, stdout, stderr } = spawnSync(command, args, {
    cwd: root,
    encoding: "utf8",
    env: { PATH: process.env.PATH, HOME: process.env.HOME, CI: "true", DO_NOT_TRACK: "1" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  return { status, stdout, stderr };
}

const lint = () => run("node", [join(repo, "scripts/check-frontmatter.mjs")]);
const listing = () => run("bash", [join(repo, "scripts/check-listing.sh")]);

describe("check-frontmatter", () => {
  test("passes the repo's own skills", () => {
    // Act
    const { status } = spawnSync("node", ["scripts/check-frontmatter.mjs"], { cwd: repo });

    // Assert
    assert.equal(status, 0);
  });

  test("names each file and the rule it breaks", () => {
    // Arrange
    addSkill("valid", "---\nname: valid\ndescription: Fine.\n---\n");
    addSkill("crlf", "---\r\nname: crlf\r\ndescription: Fine.\r\n---\r\n");
    addSkill("frontmatter-only", "---\nname: frontmatter-only\ndescription: Fine.\n---");
    addSkill("bad-yaml", "---\nname: bad-yaml: x\ndescription: Fine.\n---\n");
    addSkill("duplicate-key", "---\nname: duplicate-key\nname: duplicate-key\ndescription: Fine.\n---\n");
    addSkill("unclosed", "---\nname: unclosed\ndescription: Fine.\n----\n");
    addSkill("no-skill-md");
    addSkill("no-name", "---\ndescription: Fine.\n---\n");
    addSkill("Upper", "---\nname: Upper\ndescription: Fine.\n---\n");
    addSkill("unlike-folder", "---\nname: valid\ndescription: Fine.\n---\n");
    addSkill("a".repeat(65), `---\nname: ${"a".repeat(65)}\ndescription: Fine.\n---\n`);
    addSkill("blank-description", '---\nname: blank-description\ndescription: " "\n---\n');
    addSkill("long-description", `---\nname: long-description\ndescription: ${"a".repeat(1025)}\n---\n`);
    addSkill("no-description", "---\nname: no-description\n---\n");
    addSkill("list-description", "---\nname: list-description\ndescription: [a]\n---\n");
    addSkill("leading-text", "hello\n---\nname: leading-text\ndescription: Fine.\n---\n");
    addSkill("bad--hyphen", "---\nname: bad--hyphen\ndescription: Fine.\n---\n");
    addSkill("empty-name", '---\nname: ""\ndescription: Fine.\n---\n');
    addSkill("empty-frontmatter", "---\n\n---\n");
    writeFileSync(join(root, "skills", "README.md"), "Not a skill.\n");

    // Act
    const { status, stderr } = lint();

    // Assert
    assert.equal(status, 1);
    assert.deepEqual(stderr.trim().split("\n").sort(), [
      `skills/${"a".repeat(65)}/SKILL.md: \`name\` must be at most 64 characters`,
      "skills/Upper/SKILL.md: `name` \"Upper\" must be lowercase kebab-case",
      "skills/bad--hyphen/SKILL.md: `name` \"bad--hyphen\" must be lowercase kebab-case",
      "skills/bad-yaml/SKILL.md: invalid YAML: Nested mappings are not allowed in compact mappings at line 1, column 7:",
      "skills/blank-description/SKILL.md: `description` must be a non-empty string",
      "skills/duplicate-key/SKILL.md: invalid YAML: Map keys must be unique at line 2, column 1:",
      "skills/empty-frontmatter/SKILL.md: `description` must be a non-empty string",
      "skills/empty-frontmatter/SKILL.md: `name` must be a string",
      "skills/empty-name/SKILL.md: `name` \"\" must be lowercase kebab-case",
      "skills/empty-name/SKILL.md: `name` \"\" must match its folder \"empty-name\"",
      "skills/leading-text/SKILL.md: no frontmatter block",
      "skills/list-description/SKILL.md: `description` must be a non-empty string",
      "skills/long-description/SKILL.md: `description` must be at most 1024 characters",
      "skills/no-description/SKILL.md: `description` must be a non-empty string",
      "skills/no-name/SKILL.md: `name` must be a string",
      "skills/no-skill-md/SKILL.md: missing",
      "skills/unclosed/SKILL.md: no frontmatter block",
      "skills/unlike-folder/SKILL.md: `name` \"valid\" must match its folder \"unlike-folder\"",
    ].sort());
  });

  test("fails when there are no skills", () => {
    // Act
    const { status, stderr } = lint();

    // Assert
    assert.equal(status, 1);
    assert.equal(stderr.trim(), "skills/: no skills found");
  });
});

describe("check-listing", () => {
  test("passes when the CLI lists every skill folder", () => {
    // Arrange
    addSkill("valid", "---\nname: valid\ndescription: Fine.\n---\n");

    // Act
    const { status } = listing();

    // Assert
    assert.equal(status, 0);
  });

  test("names each skill the CLI skips", () => {
    // Arrange: the skipped name is the start of a listed one, so only a whole-line match misses it
    addSkill("valid-skill", "---\nname: valid-skill\ndescription: Fine.\n---\n");
    addSkill("valid", "---\nname: valid\ndescription: [unclosed\n---\n");

    // Act
    const { status, stdout } = listing();

    // Assert
    assert.equal(status, 1);
    assert.deepEqual(stdout.split("\n").filter((line) => line.startsWith("::error")), [
      "::error file=skills/valid/SKILL.md::the skills CLI doesn't list valid",
    ]);
  });
});
