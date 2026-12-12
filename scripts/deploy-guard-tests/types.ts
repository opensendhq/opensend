export interface DeployGuardReasons {
  DEPLOY: 'deploy'
  NPM: 'npm'
  LANGUAGES: 'languages'
}

export type DeployGuardReason = DeployGuardReasons[keyof DeployGuardReasons]

export interface DeployGuardCase {
  command: string
  reason: DeployGuardReason
}

export interface DeployGuardOutput {
  permissionDecision?: string
  permissionDecisionReason?: string
}

export interface DeployGuardAnswer {
  hookSpecificOutput?: DeployGuardOutput
}
