# Share always-on instructions with every agent

How one edit here can reach every agent in every clhbid repo, starting with the chat-formatting
rules in [AC#151](https://github.com/clhbid/agent-context/issues/151). Researched 2026-12-10 from
documentation and source; nothing was installed or run.

## Recommendation

**Keep the rules in one short file here, and have `scripts/install-agent-skills.sh` copy it to
`~/.claude/rules/clhbid.md`.** Most repos' own installers already fetch that script from `main`, so
they need no pull request. Merge here, and a container picks the change up when it is rebuilt or
the installer is rerun.

1. **Claude Code in devcontainers, including from a phone:** the rules file. User rules
   ["apply to every project on your machine"](https://code.claude.com/docs/en/memory#user-level-rules).
   Remote Control sessions
   [run on that machine](https://code.claude.com/docs/en/remote-control), so they get it too.
2. **claude.ai cloud sessions:** a one-time setup script in each person's cloud environment that
   downloads the same file to `~/.claude/CLAUDE.md`, since your own `~/.claude` files
   [don't reach the cloud](https://code.claude.com/docs/en/cloud-environments#what-carries-over-from-your-setup).
3. **Copilot cloud agent:** test having the installer write a git-excluded
   `.github/instructions/clhbid.instructions.md`, as we do for skills. If that fails, paste the
   rules into org custom instructions, a second place to edit.
4. **Copilot code review:** skip it. GitHub lists "Add emoji to comments" and "Change the format of
   review comments" as
   [unsupported](https://docs.github.com/en/copilot/tutorials/use-custom-instructions).

Put only AC#151's chat rules in the file. Its Markdown-file rules fit `writing-lean`, which loads
when an agent writes docs.

## Why a rules file

- **It leaves `AGENTS.md` working.** Claude Code reads `AGENTS.md` only when no `CLAUDE.md` sits in
  the working directory or above it;
  [`~/.claude/CLAUDE.md` and `.claude/rules/` files don't count](https://code.claude.com/docs/en/memory#when-claude-code-reads-agents-md).
  *Inferred:* nor does `~/.claude/rules/`, and a shared `/workspaces/CLAUDE.md` would silently switch off every repo's `AGENTS.md`.
- **It can be overwritten safely.** A personal `~/.claude/CLAUDE.md` stays its owner's.
- **Subagents get it**, except the built-in Explore, Plan and `web-fetch`, which
  [skip it](https://code.claude.com/docs/en/sub-agents#what-loads-at-startup) and report to a
  session that has it.

## Options compared

| Option | Reaches | Edited in | Cost | Gotchas |
| --- | --- | --- | --- | --- |
| **`~/.claude/rules/` from our installer** | Claude Code in containers | Here | A few script lines | Stale until a rebuild or rerun |
| `~/.claude/CLAUDE.md` | As above | Here | As above | Overwrites personal instructions |
| [`/etc/claude-code/CLAUDE.md`](https://code.claude.com/docs/en/memory#deploy-organization-wide-claude-md) | As above; users can't exclude it | Here | Needs root | No gain for style rules |
| `@import` or `--add-dir` | Claude Code, per project or launch | Here | Per repo | [Imports from outside the project need approval; `--add-dir` ignores `CLAUDE.md` unless a variable is set](https://code.claude.com/docs/en/memory#import-additional-files) |
| [Server-managed `claudeMd`](https://code.claude.com/docs/en/server-managed-settings) | Claude Code everywhere, cloud included; refreshed hourly | claude.ai admin console | Team or Enterprise plan | Edited outside git. The best option if everyone signs in through such a plan |
| [SessionStart hook](https://code.claude.com/docs/en/hooks#sessionstart) | Claude Code; its output becomes context | Here | Edits each user's `settings.json` | Network call each start; the cure if staleness bites |
| [Plugin](https://code.claude.com/docs/en/plugins-reference) | Claude Code where installed | Here | A marketplace | Its `CLAUDE.md` isn't loaded: it needs a hook or a forced output style |
| [Output style](https://code.claude.com/docs/en/output-styles) | Claude Code main chat | Here | A setting | One at a time; drops coding instructions unless `keep-coding-instructions: true` |
| [Copilot org instructions](https://docs.github.com/en/copilot/concepts/prompting/response-customization) | Cloud agent, code review | GitHub org settings | Copilot Business or Enterprise | Copilot only; not local sessions |
| [`~/.copilot` instructions](https://docs.github.com/en/copilot/reference/custom-instructions-support) | Copilot CLI | Here | Script lines | Not listed for cloud agent or review |
| `AGENTS.md`, `copilot-instructions.md` in each repo | Every agent | Every repo | A pull request each | The drift [AC#92](https://github.com/clhbid/agent-context/issues/92) exists to end |
| Sync action, submodule | Every agent | Here | A bot pull request or pointer bump per repo | Fails "no pull request per repo" |
| [Org `.github` repo](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/creating-a-default-community-health-file) | No agent | There | None | Serves listed community files only, and they aren't in clones |
| Devcontainer feature | Containers | Feature repo | One line per repo | Needs a release and rebuild; repeats our installer |
| Skills | Any agent, when the description matches | Here | None | Not always-on ([AC#32](https://github.com/clhbid/agent-context/issues/32): Copilot loaded none unprompted) |

**`AGENTS.md` as a standard** covers project files:
[nearest file wins](https://agents.md/). A
[user-level location](https://github.com/agentsmd/agents.md/issues/91) and a
[written spec, including imports](https://github.com/agentsmd/agents.md/issues/211), are open
proposals.

**What AC#92 ruled out.** Its facts hold: org custom instructions are Copilot-only. That rules them
out as *the* channel, not as Copilot's. Its other exclusion, refreshing skills on every start, was
about startup time; fetching one small file is far cheaper (inferred).

## Matt Pocock's "home" repo

**It's real.** He published [The Home Repo Pattern](https://www.aihero.dev/the-home-repo-pattern)
and a [video](https://www.youtube.com/watch?v=hWe-j78vNpc) on 2026-11-12. (Article read in full; for
the video, only its description.)

> A Home Repo is one repository that holds your skills, your AGENTS.md and your shared docs. You run
> your agent in the Home Repo. Its AGENTS.md holds a navigation pointer to each of your other repos,
> so the agent can open or clone them as it needs to.

Each repo keeps its own `AGENTS.md`, commands and issues. He says about 20 repos works fine, and
that a team can share one.

| Job | Does it fit us? |
| --- | --- |
| Deliver instructions | **Only to sessions started in it.** Copilot runs, cloud sessions and containers opened on a product repo never see its `AGENTS.md` (inferred) |
| Coordinate work across repos | **Yes.** Planning or changing several repos from one session is what it's for |

So it complements the rules file and can't replace it. agent-context already holds the shared
skills; adding an `AGENTS.md` with one pointer per repo would make it a home repo. Try that when
cross-repo work calls for it. He calls a user-level skills folder "the stopgap", preferring
skills kept in the project; our install lives in that folder because sessions start in each repo.

## Keep it short

- Claude Code's docs say under
  [200 lines per file](https://code.claude.com/docs/en/memory#write-effective-instructions); longer
  files "reduce adherence", and of two conflicting rules Claude "may pick one arbitrarily". *Aim for
  about 10 lines, and state each rule nowhere else.*
- Instructions are [context, with "no guarantee of strict compliance"](https://code.claude.com/docs/en/memory#claude-isn’t-following-my-claude-md).
  Repeated misses mean a line got lost in a long file or
  [belongs in a hook](https://code.claude.com/docs/en/best-practices).
- [One study](https://arxiv.org/abs/2602.11988) (abstract only) found agents follow context-file
  instructions well, but the files add over 20% to cost without generally raising success.
  [Another](https://arxiv.org/abs/2507.11538) (abstract only) found adherence falls as instructions
  multiply.

## Unverified, and how to test it

| Question | Test |
| --- | --- |
| Do the rules load in the VS Code extension? The docs say user rules apply to every project but don't name it | Install the file; in VS Code and the CLI, ask for a status update. In the CLI, `/context all` should list it under **Memory files** |
| Does Copilot's cloud agent read instructions written during setup? [Skills written that way load](https://github.com/clhbid/agent-context/issues/85); instructions may be read earlier | In one repo, write a marker rule with `applyTo: "**"` in the setup steps, assign a small issue, check for the marker and a clean `git status` |
| Does a cloud environment pick up edits? Its cache lasts ["roughly two days"](https://code.claude.com/docs/en/cloud-environments#environment-caching) | Add the setup script, run `/context`, change the file, check again after the cache expires |
| Does everyone sign in to Claude through a Team or Enterprise plan? | `claude auth status`; if so, reconsider server-managed settings |
| Do agents follow the emoji rules through a long chat? | Sample ten chats after a week. If not, try an output style |

`devcontainer-features` still carries its own copy of the installer, so it needs one pull request to
join.

## Sources

Primary, read 2026-12-10: Claude Code docs, GitHub Copilot docs, agents.md and its issues, AI Hero,
each linked where cited. Ours: AC#32, AC#85, AC#88, AC#91, AC#92 and
[`install-agent-skills.sh`](../../scripts/install-agent-skills.sh), plus each repo's own installer.
