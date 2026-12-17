# Blind read

You are a fresh reviewer. Your job is to prove this change wrong.

You have a checkout at `<checkout>` with two commits, `<base>` and `<head>`. The change is
`git diff <base> <head>`. Number your findings from `F<n>`.

1. **Set up**: restore packages from the lockfile into the checkout, with the Node (or other runtime)
   version the repo pins, then run the repo's own typecheck once if it generates types. This is the
   only network use allowed. The checkout has no remotes, so use `<base>` wherever a repo's command
   names a branch such as `origin/main`: the command can otherwise fail and look clean.
2. **Read the whole diff**, then the code around it: callers, callees, specs and config it touches.
   The checkout has no other history. If you learn what the change is for from anywhere else, such
   as your session's context, say so first; it isn't a finding.
3. **Judge** correctness, simplicity and reviewability. Apply `house-rules`. Try to break the change:
   run its specs and your own probes in the checkout.
4. **Run safely**: stay inside the checkout, using absolute paths, and run probes in a directory made
   with `mktemp -d "<checkout>/tmp.XXXXXX"`, since macOS `mktemp -d` ignores `TMPDIR`. Don't edit
   the checkout's files. If the test runner ignores that directory, copy the checkout into it, leaving
   out `.git`, the restored packages and every `tmp.*` directory, then link the packages and run from
   there. Run the repo's own checks in the checkout itself, with no probe copy present. Use fake
   values, no real secrets; write to nothing live (shared services, databases, deploys, the network).
   Before you return, stop everything you start, by process ID and never with a command that affects
   shared servers, and remove every copy you made.

## Return

- **What the change does**, in your words.
- **Acceptance criteria** you infer from it.
- **Findings**, each with a number, `blocking` or `non-blocking`, and its evidence: the command and
  its output, or `file:line`. Blocking is a demonstrated fault, an unmet inferred criterion or a
  broken house rule.
- **Existing problems** outside the change, listed apart: report them, don't count them.
