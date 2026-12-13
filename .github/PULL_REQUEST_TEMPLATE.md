## What this changes

What changes and why, in a sentence or two. Name the issue it closes, such as "Closes #12".

## What you checked

How you tried it: the tests you ran, the screen you opened, the request you sent.

## Before you ask for a review

- [ ] Each commit subject is a Conventional Commit: `type(scope): what changed`
- [ ] The docs ride with the code: the page in `docs/`, and the public docs and the changelog when a customer sees it, or a `Docs: none, <the reason>` line in the commit message
- [ ] `bunx oxlint@1.97.0 --deny-warnings <your files>` passes
- [ ] `bun scripts/comments/index.ts --check <your files>` passes
- [ ] The tests of the part you touched pass, and a change of behaviour comes with its test
- [ ] No AI credit lines in the commits

`CONTRIBUTING.md` says more about each of these.
