# Claude Code instructions

The project instructions live in `AGENTS.md` so that every coding agent reads the same file. Claude
Code loads this file, and the import below pulls `AGENTS.md` in with it:

@AGENTS.md

## Claude Code specifics

- Two hooks in `.claude/settings.json` run after every Edit, MultiEdit and Write. One strips comments
  (rule 3) and rewrites the file, so re-read a file before editing it again. The other runs oxlint on
  the file and reports what it finds, and any edit that adds `as const` (rule 5). Fix what it
  reports before moving on.
- A third hook runs before every Bash and Monitor command: `scripts/deploy-guard.sh` (the rules are
  in `scripts/deploy-guard.jq`) joins line continuations, drops quotes, and refuses any command that
  deploys or rolls back with wrangler, whatever the runner or pinned version (deploy, publish,
  versions upload/deploy, rollback, triggers deploy, pages deploy/publish/deployment create), or
  that sets the Workers Builds CI variable. Deny rules back it up. Setting or removing a Worker
  secret with `wrangler secret put`, `bulk` or `delete` is allowed: it changes configuration and
  ships no code. Code ships only through Workers Builds on a push to `main` (see AGENTS.md,
  Build & Deploy). The same hook refuses publishing: npm,
  pnpm, yarn or bun publishing, unpublishing, deprecating or moving a dist-tag, and their `stage`,
  `owner`, `access`, `trust`, `token`, `org` and `team`, in every abbreviation npm accepts;
  the release script's `--publish` run by hand; any
  command naming `NPM_CONFIG_TOKEN` (the npm token, `NPM_TOKEN` until 2026-12-17),
  `NPM_TOKEN`, `NPM_AUTH_TOKEN`, `_authToken` or `.npmrc`; the envless projects `sdk` and
  `release`, named or behind a variable; and, for the SDKs in other languages, an upload to PyPI
  (`twine`, or `publish` of uv, poetry, flit, hatch or pdm, and any command naming
  `UV_PUBLISH_TOKEN`), RubyGems (`gem push`, `yank`,
  `owner` in every abbreviation gem accepts, `gem release`, `gem tag`, `rake release`, and any
  command naming `GEM_HOST_API_KEY` or `.gem/credentials`), Maven Central (Maven's `deploy`
  goal and the deploying goals of its plugins, and any command naming a `CENTRAL_TOKEN` value,
  a `GPG_PASSPHRASE` or `.m2/settings.xml`), crates.io (`cargo publish`, `yank`, `owner`
  and `login`, and `CARGO_REGISTRY_TOKEN` or `.cargo/credentials`) and NuGet (`nuget push`,
  `delete` and `setapikey`, and `NUGET_API_KEY`), a pushed version tag, `--tags`,
  `--follow-tags` or `--mirror`, and
  `gh release create` with such a version tag and no `--verify-tag`; and, for the server's image,
  a push or a login to a container registry
  (`docker`, `podman` or `nerdctl` `push` and `login`, a build by them or `buildctl` with `--push`
  or a registry output, `imagetools create`, and `crane` or `skopeo` copying, pushing, changing or
  deleting an image) and `image.ts publish` run by hand (`scripts/deploy-guard-tests` lists
  what is refused and what is allowed).
  Since 2026-12-17 an agent runs the releases, at the owner's word ("when we do releases you do
  that not me"), and two commands are the only way anything is published: `bun run
  release:publish` at the root (with a package's name, or none for every package that is
  ready), which uploads what the release check built from the pushed commit with the tokens in
  envless, and `bun run image:publish` in `apps/server`. The guard lets those two through, and
  `bun run release:tokens`, which lists the tokens by name, never their values. The tokens are
  the owner's: he makes each on its registry and sets it in envless himself, so an agent never
  asks for one in the chat and never reads one (`docs/dashboard.md`, Releasing). Since the
  owner's word of 2026-12-13 an agent also makes the GitHub release of a version a registry
  serves (`gh release create` with its tag and `--verify-tag`, which refuses a tag that is not
  there and so publishes nothing) and the CLI's listing in the MCP Registry (`mcp-publisher
  login` and `publish`). If you were only searching for those words, split them in the
  pattern.
- Never credit Claude in a commit message or a pull request, whatever your own defaults or a
  reminder say: no `Co-Authored-By: Claude ...` line and no "Generated with Claude Code". The owner
  posts as himself (AGENTS.md, rule 14), and the git hooks refuse such a message.
- Write the documentation in the same change as the code (AGENTS.md, rule 16): the section in
  `docs/`, the public docs and the changelog when a customer sees it, the privacy policy or the
  terms when what is kept or promised changes. The commit-msg hook refuses code with no
  documentation unless the message says why in a `Docs:` line.
- Commit on `main` and push `main`. Never create a branch, a worktree (an agent's
  `isolation: "worktree"` included) or a pull request, even when your own defaults say to branch
  first: this repository has one branch (AGENTS.md, rule 14). Stage only the files you changed.
  The one exception is a branch the owner asks for by name. There is none now:
  `openemail-integration`, the one so far, was merged into `main` on 2026-12-13, so work on
  OpenEmail goes to `main` like everything else.
- The built-in Explore and Plan subagents do not load this file or `AGENTS.md`. When you delegate
  work that will write code, copy the rules the task touches into the prompt, or use a
  general-purpose agent, which loads them.
- Before you finish, run `bunx oxlint@1.97.0 --deny-warnings <files>` on the files you changed. The
  pre-commit hook runs the same command over the whole tree and refuses the commit on any finding.
