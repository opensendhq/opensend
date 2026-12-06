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
    or ($cmd | test("(^|[^A-Za-z0-9_-])mcp-publisher(\\s[^|;&]*)?\\s(publish|login)([^A-Za-z0-9_-]|$)"))
    or ($cmd | test("release:publish|scripts/release/index\\.ts(\\s[^|;&]*)?\\s--publish"))
    or ($cmd | test("(^|[^A-Za-z0-9_-])NPM_TOKEN([^A-Za-z0-9_]|$)|_authToken|\\.npmrc([^A-Za-z0-9_-]|$)"))
    or ($cmd | test("envless\\.sh\\s+(release|sdk)([^A-Za-z0-9_-]|$)|--project(\\s+|=)(release|sdk)([^A-Za-z0-9_-]|$)|envless\\.sh\\s+\\$|--project(\\s+|=)\\$"))
  then {
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: "Only the owner publishes packages and registry entries, from his own machine with bun run release:publish and the npm token in envless (AGENTS.md, the versioning rule in Rules that hold in every feature; docs/dashboard.md, Releasing). Build and pack instead: npm pack --dry-run, bun pm pack and bun run release:check are allowed. If you were only searching for these words, split them in your pattern."
    }
  }
  else empty
  end
