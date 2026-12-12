export interface ServerImageModes {
  CHECK: 'check'
  PUBLISH: 'publish'
}

export interface ServerImageManifest {
  version: string
  description: string
  license: string
}
