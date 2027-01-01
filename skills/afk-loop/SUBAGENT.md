# Dispatching to a local subagent

A session hands work to a background subagent (Claude Code's or OpenCode's) when the work is defined
but long, such as addressing a review's findings, and the human wants to keep steering from the main
session. The subagent works from a brief and reports back; the main session relays its progress and
reviews the result.

A subagent can't always report mid-run or start subagents of its own, so the main session starts
every subagent and relays between their runs. To continue one, it sends a follow-up message rather
than starting a new one.

**Models:** Sonnet implements, Opus reviews, unless the user says otherwise.

## Steps

1. **Brief.** Write the brief to a file the subagent reads first, so it survives a restart. Done when
   it names:
   - the goal and its source: the issue, or the review with its link;
   - what's settled: decisions already accepted, what's out of scope, and the follow-up issues that
     hold the rest;
   - the branch to work on, or the branches of a [stack](#stacked-slices) when the slices depend
     on each other, and the branches and files to leave as they are;
   - each change, with the spec that proves it and the mutation that should turn that spec red;
   - the steps it stops after to report.
2. **Dispatch** the subagent in the background with a one-line prompt naming the brief. At the end
   of each of those steps it stops and reports: what it finished, any blocker, and any judgement
   call the human might disagree with. The main session relays the report and sends the next step.
3. **Implement.** Make each change test-first. Done when every change is made, each new spec has
   gone red without its change, and the checks in the repo's `AGENTS.md` pass by exit code. Commit
   locally, never bypassing signing or hooks (stop and report instead). Draft the pull request
   description beside the brief, one per branch in a stack, and keep a copy of finished files
   outside the checkout until they're pushed.
4. **Review.** Run [`REVIEW-LOOP.md`](REVIEW-LOOP.md) on every change to a repo. It replaces other
   reviews, including a final `code-review` by the main session. When the change touches sign-in,
   permissions, input handling or what a response reveals, run `security-review` first, so the loop
   reads its fixes. Each branch in a stack is its own change. Done when every loop ends.
5. **Push.** The main session pushes when every review is done and the checks pass, publishing a
   stack as in [Stacked slices](#stacked-slices).
6. **Close the loop.** The subagent replies to each review thread with the commit and the evidence
   (the spec, and the mutation that turned it red), then resolves it, leaving a thread open only
   with its next step and owner. It publishes each reviewed description, and a stacked branch's
   title, with the `open-pr` update flow. Done when the report back lists the commits, the checks, the loop's rounds and verdicts, the
   thread state and anything left for the human.

Leave no processes behind: give long commands a timeout, run builds without servers that outlive
them, and stop your own stuck tasks with the tool that started them.

## Stacked slices

When slices depend on each other, stack their pull requests with GitHub's `gh stack` extension.
Each pull request stays small and quick to review, and the top of the stack shows the maintainer
the whole change.

- **Install** it when `gh stack --help` fails, as after a container rebuild:
  `gh extension install github/gh-stack`. Upgrade it with `gh extension upgrade stack`.
- **The implementer builds the stack locally** and never pushes. Each slice gets a branch, named
  and closed as in **Decomposing work** in `issue-tracker`: `gh stack init <branch>` starts the
  stack on the default branch, `gh stack add <branch>` puts the next slice on top, and
  `gh stack view` shows the order. After a fix to a lower branch, `gh stack rebase --upstack`
  carries it up the branches above.
- **Each branch is reviewed as its own change**, its `<pr-base>` in the review loop being the
  branch below it.
- **The main session publishes** once every branch's loop has ended: `gh stack submit --auto --open`
  pushes every branch and opens its pull request ready for review, with a generated title, then
  requests review on each. Step 6 sets each title and description from its draft.
- **After a published fix**, `gh stack sync` rebases the branches above onto it and pushes them
  all; `gh stack push` pushes without rebasing.
- **Merge the whole stack at once** when it is approved: `gh stack merge <top-pr> --yes --squash`
  merges every pull request up to and including that one, in one go. Merging them one at a time
  costs a rebase and a CI run per branch, and `gh stack sync` fails once a branch below has been
  squash-merged, leaving a manual `git rebase --onto`. `gh pr merge` refuses a stacked pull request.
- **`gh stack` refuses to rebase with an untracked file in the worktree**, even one the change never
  touches. Keep the brief and drafts outside the checkout, or list them in `.git/info/exclude`.

## The main session

- Relay each report to the human as it arrives.
- If the subagent stops mid-run, check its branch and backup, then resume it.
- Before relaying a subagent's claim that work is untested, unshipped or broken, check it against
  the work's **primary sources** (the pull request's body and comments, and the release or deploy
  log) and relay what they show, with links, or that they don't settle it.
