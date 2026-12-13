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
  `release:publish` and the release script's `--publish`; any
  command naming `NPM_TOKEN`, `_authToken` or `.npmrc`; the envless projects `sdk` and
  `release`, named or behind a variable; and, for the SDKs in other languages, an upload to PyPI
  (`twine`, or `publish` of uv, poetry, flit, hatch or pdm), RubyGems (`gem push`, `yank`,
  `owner` in every abbreviation gem accepts, `gem release`, `gem tag`, `rake release`, and any
  command naming `GEM_HOST_API_KEY` or `.gem/credentials`), Maven Central (Maven's `deploy`
  goal and the deploying goals of its plugins, and any command naming a `CENTRAL_TOKEN` value,
  `MAVEN_GPG_PASSPHRASE` or `.m2/settings.xml`), crates.io (`cargo publish`, `yank`, `owner`
  and `login`, and `CARGO_REGISTRY_TOKEN` or `.cargo/credentials`) and NuGet (`nuget push`,
  `delete` and `setapikey`, and `NUGET_API_KEY`), a pushed version tag, `--tags`,
  `--follow-tags` or `--mirror`, and
  `gh release create` with such a version tag and no `--verify-tag`; and, for the server's image,
  a push or a login to a container registry
  (`docker`, `podman` or `nerdctl` `push` and `login`, a build by them or `buildctl` with `--push`
  or a registry output, `imagetools create`, and `crane` or `skopeo` copying, pushing, changing or
  deleting an image) and `image:publish` or `image.ts publish` (`scripts/deploy-guard-tests` lists
  what is refused and what is allowed).
  Only the owner publishes (`docs/dashboard.md`, Releasing). Two things are an agent's to do
  since the owner's word of 2026-12-13, once npm serves a version: its GitHub release (`gh
  release create` with an `sdk-v` or `cli-v` tag) and the CLI's listing in the MCP Registry
  (`mcp-publisher login` and `publish`). A third since that day, when the owner asked for the
  releases of the SDK repositories ("also do this for me"): the GitHub release of a version tag
  he has already pushed to such a repository, as `gh release create v<version> --verify-tag`,
  which refuses a tag that is not there and so publishes nothing. If you were only searching
  for those words, split them in the pattern.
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
  The one exception is a branch the owner asks for by name. There is one, `openemail-integration`,
  which lives in a worktree of its own: work on OpenEmail goes there and nowhere else, and it is
  never pushed or merged without his word.
- The built-in Explore and Plan subagents do not load this file or `AGENTS.md`. When you delegate
  work that will write code, copy the rules the task touches into the prompt, or use a
  general-purpose agent, which loads them.
- Before you finish, run `bunx oxlint@1.97.0 --deny-warnings <files>` on the files you changed. The
  pre-commit hook runs the same command over the whole tree and refuses the commit on any finding.
