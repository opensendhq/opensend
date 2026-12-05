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
  else empty
  end
