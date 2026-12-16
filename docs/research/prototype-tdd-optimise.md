# Prototype, then test-first, then optimise

The sources behind the `house-rules` rule "Make it work, make it right, make it fast, in that
order" ([AC#134](https://github.com/clhbid/agent-context/issues/134)). Researched 2026-12-02.

## What the installed skills already assume

The installed `tdd` and `prototype` match `mattpocock/skills@HEAD`
(`skills/engineering/{tdd,prototype}/SKILL.md`) byte for byte.

| Source | Line | What it assumes |
| --- | --- | --- |
| `tdd` | :36 "**Red before green.** Write the failing test first, then only enough code to pass it." | Kept code is test-first |
| `implement`, `implement-spec` | 'Call the Skill tool with "tdd" where possible'; the implementer "calls the Skill tool with `tdd`" | Test-first is the default |
| `diagnosing-bugs` | :112 "Measure first, fix second."; :116 regression test "before the fix" | Measure before tuning |
| `prototype` | :24 "**Skip the polish.** No tests…"; :26 "commit it to a throwaway branch, out of main… The main branch keeps only the validated decision." | Prototypes are throwaway, off main |
| `to-spec`, `to-tickets` | Inline prototype snippets "that encode a decision" | Prototype → decision → tickets |
| infrastructure `AGENTS.md` | `terraform fmt`/`validate`/`plan` as the checks | No test framework; the plan is the check |

## Make it work, make it right, make it fast

- Johnson & Kernighan, *Byte*, Aug 1983: "first make it work, then make it right, and, finally,
  make it fast" (quoted on
  [c2 MakeItWorkMakeItRightMakeItFast](http://c2.com/wiki/remodel/pages/MakeItWorkMakeItRightMakeItFast);
  the Byte issue itself not checked). c2: "attributed to KentBeck"; "only address speed where it
  is needed."
- Beck, Facebook post 8 June 2016
  ([gist copy](https://gist.github.com/furey/52722325dfe3473ab0f8b653c157d374)): "Make it run, make
  it right, make it fast", as an example of *One Thing at a Time*.
- *Work* means a passing test. c2 ties the slogan to the TDD cycle: "Write a test, make it run,
  make it right"; "Making it right means to refactor it." *TDD by Example*'s goal is "Clean code
  that works": *works* via red/green, *clean* via refactor.

## Prototypes are thrown away

- Ron Jeffries, [c2 SpikeSolution](https://c2.com/xp/SpikeSolution.html): "We plan to throw away
  the code, although sometimes something is salvaged."
- James Shore, [AoAD2 Spike Solutions](https://www.jamesshore.com/v2/books/aoad2/spike_solutions):
  "a small experiment, in code, to research the answer to a problem"; "When you have the answer,
  the spike is discarded."
- Don Wells, extremeprogramming.org/rules/spike.html (read via a
  [mirror](https://person.dibris.unige.it/reggio-gianna/ISII03WWW/ExtremeProgramming/rules/spike.html)):
  paraphrased, few spikes are good enough to keep, so expect to throw them away. *Exact wording not
  verified.*
- Hunt & Thomas, [Artima 2003](https://www.artima.com/articles/tracer-bullets-and-prototypes):
  "Prototypes are designed to be thrown away… It is inappropriate to over-engineer a prototype."
  Widely quoted from *The Pragmatic Programmer*: if you can't bring yourself to throw the prototype
  away, stop prototyping and write tracer code. *Not verified against the text.* Code hardened in
  place is a tracer bullet, which `tdd` (:32) builds test-first.

## Test-first

- Fowler, [TestDrivenDevelopment](https://martinfowler.com/bliki/TestDrivenDevelopment.html):
  write a test, write code until it passes, refactor.
- Beck, *TDD by Example* (2002), Preface: Red: "Write a little test that doesn't work"; Green: "Make
  the test work quickly, committing whatever sins necessary in the process"; Refactor: "Eliminate
  all of the duplication created in merely getting the test to work." *Recalled from the book, not
  verified.*
- Where there is no test framework, the check still comes first. Claude Code
  [best practices](https://code.claude.com/docs/en/best-practices): "Give Claude a check to run… a
  test file, a build's exit code, a linter…"; before an unattended run, "Does it know what done
  looks like?"

## Optimise only for a measured need

- Knuth, "Structured Programming with go to Statements", *Computing Surveys* 6(4), 1974, p. 268
  (via [gist](https://gist.github.com/marktriggs/7f2fea7872f5f6593e36e307df9f9115)): "premature
  optimization is the root of all evil. Yet we should not pass up our opportunities in that
  critical 3%… the universal experience of programmers who have been using measurement tools has
  been that their intuitive guesses fail."
- Pike, [*Notes on Programming in C*](https://www.lysator.liu.se/c/pikestyle.html), Rule 2:
  "Measure. Don't tune for speed until you've measured…" Rule 4: "Fancy algorithms are buggier than
  simple ones."
- Fowler, *Refactoring*, ch. 2: "write tunable software first and then tune it for sufficient
  speed" (via secondary excerpts; see also
  [Artima 2002](https://www.artima.com/articles/tuning-performance-and-process)).

## Simple design

- Fowler, [BeckDesignRules](https://martinfowler.com/bliki/BeckDesignRules.html): passes the tests,
  reveals intention, no duplication, fewest elements, in priority order. The first rule makes tests
  part of *simple*.
