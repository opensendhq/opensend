export interface GitRuleModes {
  COMMIT_MSG: 'commit-msg'
  BRANCH: 'branch'
  PUSH: 'push'
}

export interface GitRuleArguments {
  CURRENT_BRANCH: string[]
  ORIGIN_URL: string[]
  NEW_COMMITS: string[]
  NEW_COMMIT_BODIES: string[]
  NOT_ON_REMOTE: string[]
  STAGED_FILES: string[]
  COMMIT_FILES: string[]
}

export interface GitDocsCase {
  files: string[]
  message: string
}
