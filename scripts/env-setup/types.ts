export interface EnvSetupProject {
  slug: string
  example: string
}

export interface EnvSetupRun {
  ok: boolean
  out: string
  err: string
}

export interface EnvSetupSlugged {
  slug?: string
  name?: string
}

export interface EnvSetupWalk {
  code: number | null
  said: string
  calls: string[]
  pushed: string[]
  root: string
}

export interface EnvSetupWalkInput {
  signedIn?: boolean
  workspaces?: string[]
  products?: string[]
  projects?: string[]
  environments?: string[]
  variables?: string[]
  args?: string[]
}
