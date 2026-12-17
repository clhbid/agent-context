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
   - the branch to work on, and the branches and files to leave as they are;
   - each change, with the spec that proves it and the mutation that should turn that spec red;
   - the steps it stops after to report.
2. **Dispatch** the subagent in the background with a one-line prompt naming the brief. At the end
   of each of those steps it stops and reports: what it finished, any blocker, and any judgement
   call the human might disagree with. The main session relays the report and sends the next step.
3. **Implement.** Make each change test-first. Done when every change is made, each new spec has
   gone red without its change, and the checks in the repo's `AGENTS.md` pass by exit code. Commit
   locally, never bypassing signing or hooks (stop and report instead). Draft the pull request
   description beside the brief, and keep a copy of finished files outside the checkout until
   they're pushed.
4. **Review.** Run [`REVIEW-LOOP.md`](REVIEW-LOOP.md) on every change to a repo. It replaces other
   reviews, including a final `code-review` by the main session. When the change touches sign-in,
   permissions, input handling or what a response reveals, run `security-review` first, so the loop
   reads its fixes. Done when the loop ends.
5. **Push.** The main session pushes when the review is done and the checks pass, then restacks
   any pull requests stacked above it.
6. **Close the loop.** The subagent replies to each review thread with the commit and the evidence
   (the spec, and the mutation that turned it red), then resolves it, leaving a thread open only
   with its next step and owner. It publishes the reviewed description with the `open-pr` update
   flow. Done when the report back lists the commits, the checks, the loop's rounds and verdicts, the
   thread state and anything left for the human.

Leave no processes behind: give long commands a timeout, run builds without servers that outlive
them, and stop your own stuck tasks with the tool that started them.

## The main session

- Relay each report to the human as it arrives.
- If the subagent stops mid-run, check its branch and backup, then resume it.
- Before relaying a subagent's claim that work is untested, unshipped or broken, check it against
  the work's **primary sources** (the pull request's body and comments, and the release or deploy
  log) and relay what they show, with links, or that they don't settle it.
