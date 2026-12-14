# The review loop

Before a local subagent's change is pushed, the main session runs this loop, one round at a time, up
to three.

## Setup

Keep a **findings log** beside the brief, `findings.md`: one line per finding, `F<n>`, `blocking` or
`non-blocking`, its title, its status (`open` or `closed`) and the implementer's answer. The main
session writes it.

A branch leaks its purpose through commit messages, branch names and paths. Each round, build a
**throwaway checkout** that holds only the base and the change, with neutral commits:

```bash
set -eo pipefail
cd "$(git rev-parse --show-toplevel)"
base=$(git merge-base <pr-base> <head>)
dir=$(mktemp -d)
trap 'rm -rf "$dir"' ERR
git archive "$base" | tar -x -C "$dir"
git -C "$dir" init -q
git -C "$dir" config user.name r; git -C "$dir" config user.email r@r
git -C "$dir" config commit.gpgsign false
git -C "$dir" add -Af && git -C "$dir" commit -qm base
git diff --binary "$base" <head> | git -C "$dir" apply
git -C "$dir" add -Af && git -C "$dir" commit -qm change
echo "$dir"; git -C "$dir" log --format=%H
```

`<pr-base>` is the pull request's base branch: `origin/main`, or the branch below in a stack.
`<head>` is the implementer's latest commit, so it commits every fix, `security-review`'s included,
before the round's checkout.
The checkout's two commit IDs are what the reviewer gets. Remove `$dir` when the round ends.

## A round

1. **Blind read.** Dispatch a fresh reviewer with the checkout path, its two commit IDs, the next
   finding number, and [`BLIND-READ.md`](BLIND-READ.md) as its only instructions. Give it nothing
   else.
2. **Compare.** Send the same reviewer a follow-up with the issue, the brief, the draft pull request
   description, the findings log and any review threads. It:
   - explains where its inferred criteria differ from the real ones;
   - revises its findings;
   - accounts for every earlier finding and thread, calling out any it missed, and reopens a settled
     finding only on new evidence;
   - checks the change against the Standards and Spec as `code-review` does, without its subagents
     and with `house-rules` and `writing-lean` among its Standards;
   - ends with a verdict: `SATISFIED`, or `NOT SATISFIED` while a blocking finding is open.
3. **Respond.** Record the findings in the log, then send them to the implementer, which answers
   every one: resolved, with evidence, or not, with the reason and next action.

Report the round's verdict to the user, with each finding withdrawn and why.

**Any change, including to the description, or an open blocking finding, starts another round**
with a fresh reviewer and a fresh checkout. The loop ends when the reviewer is `SATISFIED` and every
finding is answered. Then tell the user how many rounds it took.

## Findings

- **Blocking** is a demonstrated fault, an unmet criterion or a broken house rule. Only the reviewer
  closes one.
- **Non-blocking** findings the implementer closes: fixed, declined or deferred. In round three it
  declines or defers them, so the final version has been read blind.
- **A finding that conflicts with the brief** goes to the user.
- **A settled finding** a later blind read raises again may mean the code needs a comment.
- **Existing problems** outside the change are reported to the user, not fixed.
- **A blocking finding open after round three, or a change that would need a fourth round,** stops
  the work. Ask the reviewer whether the approach needs rethinking, and let the user decide.
- **Feedback from a person** after the loop ends starts a new loop, with three more rounds.

## The pull request

Review history stays off the pull request. Mention a round only where it might affect a decision,
such as a deferred finding or a rethought approach. Answer people's review threads on GitHub.
