// Checks each skills/*/SKILL.md frontmatter against the Agent Skills spec
// (https://agentskills.io/specification), parsing it with `yaml`, the parser the `skills` CLI uses.
// A name must match its folder, so names are unique without a separate check.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { parseDocument } from "yaml";

const folders = readdirSync("skills", { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
const failures = folders.length === 0 ? ["skills/: no skills found"] : [];

for (const folder of folders) {
  const file = `skills/${folder}/SKILL.md`;
  const fail = (rule) => failures.push(`${file}: ${rule}`);

  if (!existsSync(file)) {
    fail("missing");
    continue;
  }

  const frontmatter = readFileSync(file, "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)/);
  if (!frontmatter) {
    fail("no frontmatter block");
    continue;
  }

  const doc = parseDocument(frontmatter[1], { strict: true, uniqueKeys: true });
  if (doc.errors.length > 0) {
    fail(`invalid YAML: ${doc.errors[0].message.split("\n")[0]}`);
    continue;
  }

  const { name, description } = doc.toJS() ?? {};

  if (typeof name !== "string") {
    fail("`name` must be a string");
  } else {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) fail(`\`name\` "${name}" must be lowercase kebab-case`);
    if (name.length > 64) fail("`name` must be at most 64 characters");
    if (name !== folder) fail(`\`name\` "${name}" must match its folder "${folder}"`);
  }

  if (typeof description !== "string" || description.trim() === "") {
    fail("`description` must be a non-empty string");
  } else if (description.length > 1024) {
    fail("`description` must be at most 1024 characters");
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`All ${folders.length} skills' frontmatter passes.`);
