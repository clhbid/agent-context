# The review loop

Before a local subagent's change is pushed, the main session runs this loop, one round at a time, up
to three. The subagents can't start subagents or report mid-run in every tool, so the main session
dispatches each one and carries messages between them. A follow-up message to a subagent it already
started works in Claude Code and OpenCode.

**Models:** Sonnet implements, Opus reviews, unless the user says otherwise.

## Setup

Keep a **findings log** beside the brief, `findings.md`: one line per finding, `F<n>`, `blocking` or
`non-blocking`, its title, its status (`open`, `resolved`, `declined` or `deferred`) and the
implementer's answer. The main session writes it.

A branch leaks its purpose through commit messages, branch names and paths. Each round, build a
**throwaway checkout** that holds only the base and the change, with neutral commits:

```sh
dir=$(mktemp -d)
git archive <base> | tar -x -C "$dir"
git -C "$dir" init -q
git -C "$dir" add -A && git -C "$dir" -c user.name=r -c user.email=r@r commit -qm base
git diff --binary <base> <head> | git -C "$dir" apply
git -C "$dir" add -A && git -C "$dir" -c user.name=r -c user.email=r@r commit -qm change
```

The checkout's two commit IDs are what the reviewer gets. Remove `$dir` when the loop ends.

## A round

1. **Blind read.** Dispatch a fresh reviewer with the checkout path, its two commit IDs, the next
   finding number, and [`BLIND-READ.md`](BLIND-READ.md) as its only instructions. Give it nothing
   else.
2. **Compare.** Send the same reviewer a follow-up with the issue, the brief, the draft pull request
   description, the findings log and any review threads. It:
   - explains where its inferred criteria differ from the real ones;
   - revises its findings, with the same evidence bar;
   - accounts for every earlier finding and thread, calling out any it missed, and reopens a settled
     finding only on new evidence;
   - checks the change against the Standards and Spec as `code-review` does, with `house-rules` and
     `writing-lean` among its Standards;
   - ends with a verdict: `SATISFIED`, or `NOT SATISFIED` while a blocking finding is open.
3. **Respond.** Record the findings in the log, then send them to the implementer, which answers
   every one: resolved, with evidence, or not, with the reason and next action.

Report the round's verdict to the user.

**Any change, including to the description, starts another round** with a fresh reviewer and a fresh
checkout. The loop ends when the reviewer is `SATISFIED` and every finding is answered. At the end,
tell the user how many rounds it took.

## Findings

- **Blocking** is a demonstrated fault, an unmet criterion or a broken house rule. Only the reviewer
  closes one.
- **Non-blocking** findings the implementer closes: fixed, declined or deferred. In round three it
  declines or defers them, so the final version has been read blind.
- **Existing problems** outside the change are reported to the user, not fixed.
- **A blocking finding open after round three** stops the work. Ask the reviewer whether the approach
  needs rethinking, and let the user decide.

## The pull request

Review history stays off the pull request. Mention a round only where it might affect a decision,
such as a deferred finding or a rethought approach. Answer people's review threads on GitHub.
