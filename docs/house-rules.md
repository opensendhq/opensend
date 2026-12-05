# Why the house rules look the way they do

The rules themselves are in `AGENTS.md`. This page keeps the history behind rule 5, so a session
that wonders whether the strict form is needed can read why it is.

### Why it kept failing, and why it cannot now

The 2026-09-16 move took out exactly what the old wording named, top-level
`type` and `interface` declarations and `UPPER_CASE` consts, and nothing else.
Run against the tree the next day, the rule as it now stands found 547 inline
object types, 86 lowercase constants and 182 `UPPER_CASE` constants still
outside `constants/`. By 2026-09-19 that had grown to 830 findings in 304 files.
Each gap had a reason:

- **An inline type never looked like a declaration.** `{ children: ReactNode }`
  in a parameter list is a props type in every way that matters, but the rule
  said "no `type` or `interface`", so nobody moved it.
- **Casing was read as an exemption.** The rule said `UPPER_CASE` const, so
  `settingsCardClass`, `const sections = [...]` and animation variant tables
  passed as if camelCase made them something other than constants.
- **Nothing looks inside functions.** `const HOLD = 22` in a component body and
  `type Draft = …` in a hook escape any top-of-file scan.
- **Carve-outs were read as location rules.** The 155 page constants in
  `components/docs/data.ts` and everything under `scripts/` stayed put because
  those files are Bun-executed. The carve-out is about how a file imports,
  never about where its constants live.
- **Nothing checked.** The only commit gate was oxlint, and oxlint did not know
  this rule. A violation cost nothing to commit, so 16 new `UPPER_CASE`
  constants landed outside `constants/` in three days. A rule that lives only in
  prose is re-derived by every session from the nearest file, and the nearest
  file had its props type sitting above its component.

The 2026-10-05 sweep that added the middle three moved about 1,300 such
constants and types (about 650 regexes, 340 inline tables, 100 defaults, and
the libraries' 250 types and constants), none of which any rule had looked at
before. On 2026-10-18 the last 6,400 constants without a type got one, and
`house/constants-have-types` keeps the tree at zero.
