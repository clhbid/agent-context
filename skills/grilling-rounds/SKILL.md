---
name: grilling-rounds
description: How to ask each round of `grilling` in a clhbid repo. Load alongside `grilling`, `grill-me` or `grill-with-docs`, before asking the first round.
---

# Grilling rounds

`grilling` decides what to ask; this skill decides how. **Ask each round with your built-in question
tool** (`AskUserQuestion` in Claude Code), not in the Markdown format `grilling` shows. The user
answers with a click, and the tool's "Other" choice keeps a free-text answer open.

- **One question per decision, standing alone.** The user sees one question at a time, so put the
  facts the decision turns on in its text.
- **Recommended answer first**, labelled "(Recommended)". Give two to four options, each with a
  one-line description of what it commits to.
- **Four questions per call at most.** Split a bigger round across consecutive calls. It is still
  one round: recompute the frontier only once every answer is in.
- **Multi-select** only when the options aren't exclusive.

**No question tool**, as in Copilot: ask in `grilling`'s Markdown format.
