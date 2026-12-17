(.tool_input.command // "")
| gsub("\\\\\\r?\\n"; " ")
| gsub("[\"'`]"; "")
| gsub("\\r?\\n"; " ; ")
| . as $cmd
| if ($cmd | test("(^|[^A-Za-z0-9_-])wrangler(@\\S*|\\.js|-dist/cli\\.js)?(\\s[^|;&]*)?\\s(deploy|publish|rollback|versions\\s+(upload|deploy)|triggers\\s+deploy|pages\\s+(deploy|publish|deployment\\s+create))([^A-Za-z0-9_-]|$)"))
    or ($cmd | test("WORKERS_CI\\s*="))
  then {
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: "Nothing deploys from this machine (AGENTS.md, Build & Deploy). Workers deploy only through Workers Builds on a push to main, and the web client through Pages. Setting a Worker secret with wrangler secret put or bulk is allowed. If you were only searching for these words, split them in your pattern."
    }
  }
  elif ($cmd | test("(^|[^A-Za-z0-9_-])(npm|pnpm|yarn|bun)(@\\S*)?(\\s[^|;&]*)?\\s(publish|unpublish|deprecate|dist-tag)([^A-Za-z0-9_-]|$)"))
    or ($cmd | test("(^|[^A-Za-z0-9_-])(npm|pnpm|yarn|bun)(@\\S*)?(\\s+--?[A-Za-z][^\\s|;&]*(\\s+[^-\\s|;&][^\\s|;&]*)?)*\\s+(pu|unp|dep|dist-tags?|stag|ow|ac|tr|to|or|tea)[a-z-]*([^A-Za-z0-9_-]|$)"))
    or ($cmd | test("scripts/release/index\\.ts(\\s[^|;&]*)?\\s--publish"))
    or ($cmd | test("(^|[^A-Za-z0-9_-])NPM_((CONFIG|AUTH)_)?TOKEN([^A-Za-z0-9_]|$)|_authToken|\\.npmrc([^A-Za-z0-9_-]|$)"))
    or ($cmd | test("envless\\.sh\\s+(release|sdk)([^A-Za-z0-9_-]|$)|--project(\\s+|=)(release|sdk)([^A-Za-z0-9_-]|$)|envless\\.sh\\s+\\$|--project(\\s+|=)\\$"))
  then {
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: "Packages are published only by bun run release:publish, which publishes what the release check built from the pushed commit with the tokens in envless. An agent may run it, and nothing else that publishes (AGENTS.md, the versioning rule in Rules that hold in every feature; docs/dashboard.md, Releasing). Build and pack instead: npm pack --dry-run, bun pm pack, bun run release:check and bun run release:tokens are allowed, and so are the MCP Registry listing and the GitHub release of a version a registry serves. If you were only searching for these words, split them in your pattern."
    }
  }
  elif ($cmd | test("(^|[^A-Za-z0-9_-])twine(\\s[^|;&]*)?\\supload([^A-Za-z0-9_-]|$)"))
    or ($cmd | test("(^|[^A-Za-z0-9_-])(uv|poetry|flit|hatch|pdm)(\\s[^|;&]*)?\\spublish([^A-Za-z0-9_-]|$)"))
    or ($cmd | test("(^|[^A-Za-z0-9_-])gem(\\s[^|;&]*)?\\s(pu|pus|push|y|ya|yan|yank|ow|own|owne|owner|release|tag)([^A-Za-z0-9_-]|$)"))
    or ($cmd | test("GEM_HOST_API_KEY|\\.gem/credentials"))
    or ($cmd | test("(^|[^A-Za-z0-9_-])rake(\\s[^|;&]*)?\\srelease([^A-Za-z0-9_-]|$)"))
    or ($cmd | test("(^|[^A-Za-z0-9_-])(mvn|mvnw|mvnd)(\\.cmd)?(\\s[^|;&]*)?\\s(deploy|[A-Za-z0-9.-]*:(deploy|deploy-file|sign-and-deploy-file|publish|perform|stage))([^A-Za-z0-9_:-]|$)"))
    or ($cmd | test("(^|[^A-Za-z0-9_-])cargo(\\s[^|;&]*)?\\s(publish|yank|owner|login)([^A-Za-z0-9_-]|$)"))
    or ($cmd | test("(^|[^A-Za-z0-9_-])nuget(\\.exe)?(\\s[^|;&]*)?\\s(push|delete|setapikey)([^A-Za-z0-9_-]|$)"; "i"))
    or ($cmd | test("CARGO_REGISTRY_TOKEN|NUGET_API_KEY|CENTRAL_TOKEN|GPG_PASSPHRASE|UV_PUBLISH_TOKEN|\\.cargo/credentials|\\.m2/settings(-security)?\\.xml"))
    or ($cmd | test("(^|[^A-Za-z0-9_-])git(\\s[^|;&]*)?\\spush(\\s[^|;&]*)?(\\s|/|:)v[0-9]+\\.[0-9]+\\.[0-9]+"))
    or ($cmd | test("(^|[^A-Za-z0-9_-])git(\\s[^|;&]*)?\\spush(\\s[^|;&]*)?\\s--(tags|follow-tags|mirror)([^A-Za-z0-9_-]|$)"))
    or ([$cmd | splits("[|;&]")] | any(test("(^|[^A-Za-z0-9_-])gh(\\s[^|;&]*)?\\srelease\\s+create(\\s[^|;&]*)?(\\s|/|:)v[0-9]+\\.[0-9]+\\.[0-9]+") and (test("\\s--verify-tag(\\s|$)") | not)))
  then {
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: "The SDKs in other languages are published only by bun run release:publish, which uploads to PyPI, RubyGems, Maven Central, crates.io and NuGet and pushes the version tags that publish the Go module and the Composer packages. An agent may run it, and nothing else that publishes (docs/dashboard.md, Releasing). A GitHub release of a version tag that is already in its repository is allowed with --verify-tag, which cannot make the tag. Build and test instead: bun run sdk:python, bun run sdk:ruby, bun run sdk:go and bun run sdk:java in apps/api, and bun run release:check, are allowed. If you were only searching for these words, split them in your pattern."
    }
  }
  elif ($cmd | test("(^|[^A-Za-z0-9_-])(docker|podman|nerdctl)(\\s[^|;&]*)?\\s(push|login)([^A-Za-z0-9_-]|$)"))
    or ($cmd | test("(^|[^A-Za-z0-9_-])(docker|podman|nerdctl|buildctl)(\\s[^|;&]*)?\\s--push([^A-Za-z0-9_-]|$)"))
    or ($cmd | test("(^|[^A-Za-z0-9_-])(docker|podman|nerdctl|buildctl)(\\s[^|;&]*)?(type=registry|push=true)"))
    or ($cmd | test("(^|[^A-Za-z0-9_-])docker(\\s[^|;&]*)?\\simagetools\\s+create([^A-Za-z0-9_-]|$)"))
    or ($cmd | test("(^|[^A-Za-z0-9_-])(crane(\\s[^|;&]*)?\\s(push|copy|cp|tag|append|mutate|rebase|delete)|skopeo(\\s[^|;&]*)?\\s(copy|sync|delete))([^A-Za-z0-9_-]|$)"))
    or ($cmd | test("image\\.ts(\\s[^|;&]*)?\\spublish"))
  then {
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: "The server's image is published only by bun run image:publish in apps/server, which an agent may run: a push to a registry or a login to one by hand stays refused (docs/dashboard.md, On a server of one's own, Publishing the image). Build and run it instead: docker build, docker compose up and bun run image:check in apps/server are allowed. If you were only searching for these words, split them in your pattern."
    }
  }
  else empty
  end
