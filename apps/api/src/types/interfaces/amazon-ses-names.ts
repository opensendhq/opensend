export interface AmazonSesRegion {
  id: string
  name: string
  receives: boolean
  isOffAtFirst: boolean
}

export interface AmazonSesStatement {
  Effect: string
  Action: readonly string[]
  Resource: readonly string[]
}

export interface AmazonSesPolicy {
  Version: string
  Statement: readonly AmazonSesStatement[]
}
