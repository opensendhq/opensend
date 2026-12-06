export interface GitRuleModes {
  COMMIT_MSG: 'commit-msg'
  BRANCH: 'branch'
  PUSH: 'push'
}

export interface GitRuleArguments {
  CURRENT_BRANCH: string[]
  NEW_COMMITS: string[]
  NEW_COMMIT_BODIES: string[]
  NOT_ON_REMOTE: string[]
}
