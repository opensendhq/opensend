import type {
  SdkLanguageIds,
  SdkShapeKinds,
} from '#api/types/interfaces/sdk-languages'
import type { SdkShapeKind } from '#api/types/types/sdk-languages'

export const SDK_SHAPE_KINDS: SdkShapeKinds = {
  OBJECT: 'object',
  MAP: 'map',
  LIST: 'list',
  UNION: 'union',
  LITERAL: 'literal',
  STRING: 'string',
  INTEGER: 'integer',
  NUMBER: 'number',
  BOOLEAN: 'boolean',
  NULL: 'null',
  ANY: 'any',
}

export const SDK_LANGUAGE_IDS: SdkLanguageIds = {
  PYTHON: 'python',
  RUBY: 'ruby',
  GO: 'go',
  PHP: 'php',
  JAVA: 'java',
  DOTNET: 'dotnet',
  RUST: 'rust',
}

export const SDK_FOLDER: string = 'sdks'

export const SDK_LICENSE_MIT_HEADING: string = 'MIT License'

export const SDK_ID_FIELD: string = 'id'

export const SDK_IDEMPOTENCY_FIELD: string = 'idempotencyKey'

export const SDK_PAGE_ITEMS: string = 'data'

export const SDK_PAGE_MORE: string = 'hasMore'

export const SDK_PAGE_NEXT: string = 'next'

export const SDK_SCHEMA_OBJECT: string = 'object'

export const SDK_SCHEMA_ARRAY: string = 'array'

export const SDK_SCHEMA_KINDS: Record<string, SdkShapeKind> = {
  string: SDK_SHAPE_KINDS.STRING,
  integer: SDK_SHAPE_KINDS.INTEGER,
  number: SDK_SHAPE_KINDS.NUMBER,
  boolean: SDK_SHAPE_KINDS.BOOLEAN,
  null: SDK_SHAPE_KINDS.NULL,
}

export const SDK_WORLD_HOST: string = '127.0.0.1'

export const SDK_WORLD_BODYLESS: string[] = ['GET', 'HEAD']

export const SDK_WORLD_NOT_READY: number = 503

export const SDK_SIGNATURE_TIME: RegExp = /(?:^|,)t=(\d+)/

export const SDK_LINE_BREAK: RegExp = /\r?\n/

export const SDK_SPACES: RegExp = /\s+/
