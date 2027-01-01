# agent-context

The agent context every clhbid repo shares — tracker conventions, the AFK loop, the business-update
cycle, and the pull request template — as installable [Agent Skills](https://agentskills.io).

Nothing here is copied into a repo. A container installs it, so there is one place to change
something and every repo picks it up.

## Install

```bash
./scripts/install-agent-skills.sh [agent]   # default claude-code; '*' for every agent
```

**[`scripts/install-agent-skills.sh`](scripts/install-agent-skills.sh) holds the one package
list.** A consumer repo's own `scripts/install-agent-skills.sh` fetches this one from `main` and
runs it, so a package added here reaches that repo on its next install, with no change there.

The script runs `npx -y skills add <package> --global --yes --agent <agent>` for each package.
`--global` puts the skills in the user directory so they survive across repos in a container;
`--yes` is required in a non-interactive `postCreateCommand`. The repo is public, so nothing needs a
token.

Later:

```bash
npx skills update --global --yes   # pull the latest
npx skills list                    # what's installed, and from where
```

`update` refreshes the packages already installed; a package new to the list arrives only when the
installer runs again.

**`--global` is not optional on `update`.** The skills were installed with `--global`, and a bare
`npx skills update` only considers *project* skills — from a directory with none it prints
"No project skills to update" and exits successfully, having changed nothing. `--yes` skips the
scope prompt, which a container has no way to answer.

## What's in it

| Skill | What it covers |
| --- | --- |
| `issue-tracker` | The delivery language, issues via `gh`, the `Status` field, the board query recipes, triage roles, cycles, epics, issue types, labels, the commit convention, and how to decompose work |
| `afk-loop` | Which work to hand to Copilot versus Claude Code, what makes a complete agent brief, dispatching to Copilot or a local subagent (reviewed in up to five rounds, each starting with a blind read of the diff), reviewing what comes back, and what to do when a run goes wrong |
| `cycle-review` | The recurring cycle-review meeting: publishing the business-first notes as a GitHub Discussion and email agenda, and processing the returned decisions back into `Cycle` and `Status` |
| `email-to-issue` | Run by typing `/email-to-issue`. Turns flagged Outlook threads into issues or comments through the Microsoft 365 connector. A `/morning` section such as "Flagged Outlook email not yet in GitHub" lists them, and its button starts the sweep |
| `copilot-session` | What `COPILOT_PROJECT_TOKEN` is, and how Copilot sessions in every clhbid repo use it for board commands and pull request descriptions |
| `sending-emails-with-outlook` | Outlook email bodies through the Microsoft 365 connector: bare HTML, paragraph spacing for a new message or a reply, and changing a draft |
| `grilling-rounds` | How to ask each round of Matt Pocock's `grilling`, `grill-me` and `grill-with-docs`: with the agent's built-in question tool, recommended answer first, falling back to `grilling`'s Markdown format where there is none |
| `open-pr` | Opening, pushing and updating a pull request: base branch, title, closing reference, size check, ready or draft. Upstream `pr` writes the body |
| `review-walkthrough` | Run by typing `/review-walkthrough <PR>`. Mentors a reviewer through a pull request step by step, teaching the code as it goes, and posts the agreed findings as one GitHub review in their name |
| `house-rules` | The rules every agent loads before changing code or writing issues and business documents: prototype, test-first, simple, then measured optimisation; testing, single source of truth, glossary terms and spec style, deferring to `writing-lean` |
| `writing-lean` | How to write fluent code, and its comments, docs, pull requests, issues, reviews and commits — every other skill points here |

The installer adds these third-party skill packages alongside them:

| Package | What it covers |
| --- | --- |
| [`mattpocock/skills`](https://github.com/mattpocock/skills) | Matt Pocock's engineering skills, such as `tdd`, `triage`, `to-spec` and `wayfinder` |
| [`pbakaus/impeccable`](https://github.com/pbakaus/impeccable) | One skill, `impeccable`: designing, critiquing, auditing and polishing a frontend interface |

`skills/issue-tracker/board.graphql` sits beside the skill that uses it: one query against the
delivery board, filtered per use with `--jq`. `snapshot.graphql` beside it reads every item's
`Cycle`, archived items included, for a cycle configuration write. The recipes resolve both from
wherever the skill was installed.

`labels.yml` is the shared label vocabulary — the wayfinder ticket types and `security`. Labels
carry neither state nor category; state is the `Status` field on the board, and category is the
issue type.

## What does *not* belong here

**Anything that has to be copied into a repo to be useful.** That is the whole point: if a file
must live in the repo, it belongs in that repo's `AGENTS.md` instead, where it is reviewed in a
pull request alongside the code it constrains.

Concretely, each repo keeps its own:

- **`AGENTS.md`** — build, test and lint commands, and the **How a run ends** contract. Every run
  reads it, while a skill loads only when its description matches, so it has to be self-sufficient.
- **`GLOSSARY.md` and `docs/adr/`** — domain vocabulary and decisions.

Matt Pocock's skills are **installed alongside** these rather than vendored, so upstream fixes keep
flowing and we maintain only our own. `implement-spec` works ticket by ticket, with one pull request
per ticket; see the `issue-tracker` skill.

## Changing a skill

Edit it here, open a pull request, and merge. Consumers pick it up on the next
`npx skills update --global --yes` or the next container build — there is no sync step and no CI
check, because nothing is copied.

Skill bugs are filed as `enhancement` issues and flow through the same board as everything else.
Edit skills with `/writing-for-agents`.
