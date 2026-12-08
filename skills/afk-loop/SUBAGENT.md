# Dispatching to a Claude Code subagent

A Claude Code session hands work to a background subagent when the work is defined but long, such as
addressing a review's findings, and the human wants to keep steering from the main session. The
subagent works from a brief and reports back; the main session relays its progress and checks the
result.

## Steps

1. **Brief.** Write the brief to a file the subagent reads first, so it survives a restart. Done when
   it names:
   - the goal and its source: the issue, or the review with its link;
   - what's settled: decisions already accepted, what's out of scope, and the follow-up issues that
     hold the rest;
   - the branch to work on, and the branches and files to leave as they are;
   - each change, with the spec that proves it and the mutation that should turn that spec red;
   - which reviews step 4 calls for.
2. **Dispatch** the subagent in the background with a one-line prompt naming the brief. It sends the
   main session a progress line at least every ten minutes, and another whenever it finishes a
   step, hits a blocker or makes a judgement call the human might disagree with.
3. **Implement.** Make each change test-first. Done when every change is made, each new spec has
   gone red without its change, and the checks in the repo's `AGENTS.md` pass by exit code. Keep a
   copy of finished files outside the checkout until they're pushed.
4. **Review the diff** with the reviews the change calls for:
   - `code-review`, always.
   - `house-rules`, in a repo that uses it.
   - `security-review`, when the change touches sign-in, permissions, input handling or what a
     response reveals.
   - `simplify`, when the change adds or reshapes code rather than only specs or docs.
   - An adversarial loop, when a mistake would be costly: a fresh reviewer gets the code and the
     review, not the subagent's reasoning, and mutates the code to break each change. Repeat until
     it reports SATISFIED, posting each round as a pull request comment.

   Done when each finding is fixed or rejected with a reason the report repeats.
5. **Push** when the work is finished and the checks pass, then restack any pull requests stacked
   above it.
6. **Close the loop.** Reply to each review thread with the commit and the evidence (the spec, and
   the mutation that turned it red), then resolve it. Leave a thread open only with its next step
   and owner. Update the description with the `open-pr` update flow. Done when the report back lists
   the commits, the checks, each review's outcome, the thread state and anything left for the human.

Leave no processes behind: give long commands a timeout, run builds without servers that outlive
them, and stop your own stuck tasks with the tool that started them.

## The main session

- Relay each progress line to the human as it arrives.
- If the subagent stops mid-run, check its branch and backup, then resume it with a message rather
  than starting a new one.
- When it reports back, re-review the result with a fresh, read-only `code-review` against the
  brief before the human accepts it.
- Before relaying a subagent's claim that work is untested, unshipped or broken, check it against
  the work's **primary sources** (the pull request's body and comments, and the release or deploy
  log) and relay what they show, with links, or that they don't settle it.
