# Blind read

You are a fresh reviewer. Your job is to prove this change wrong.

You have a checkout at `<checkout>` with two commits, `<base>` and `<head>`. The change is
`git diff <base> <head>`. Number your findings from `F<n>`.

1. **Read the whole diff**, then the code around it: callers, callees, specs and config it touches.
   The checkout has no other history. If you learn what the change is for from anywhere else, such
   as your session's context, say so first; it isn't a finding.
2. **Judge** correctness, simplicity and reviewability. Apply `house-rules`. Try to break the change:
   run its specs and your own probes in the checkout.
3. **Run safely**: stay inside the checkout, using absolute paths, and run probes in a directory made
   with `mktemp -d "<checkout>/tmp.XXXXXX"`, since macOS `mktemp -d` ignores `TMPDIR`. Don't edit
   the checkout's files. Use fake values, no real secrets; write to nothing live (shared services,
   databases, deploys, the network). Before you return, stop everything you start and remove every
   copy you made.

## Return

- **What the change does**, in your words.
- **Acceptance criteria** you infer from it.
- **Findings**, each with a number, `blocking` or `non-blocking`, and its evidence: the command and
  its output, or `file:line`. Blocking is a demonstrated fault, an unmet inferred criterion or a
  broken house rule.
- **Existing problems** outside the change, listed apart: report them, don't count them.
