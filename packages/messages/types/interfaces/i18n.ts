export interface ParsedMessageModule {
  file: string
  key: string
  imports: string[]
  declared: string[]
  body: string
}

export interface PackedMessages {
  key: string
  modules: ParsedMessageModule[]
}

export interface MessageGroup extends PackedMessages {
  file: string
}
