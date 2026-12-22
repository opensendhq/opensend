import {
  PRODUCT_RUBY_GEM,
  PRODUCT_RUBY_REQUIRE,
  PRODUCT_SLUG,
} from '#api/constants/product-config'
import { SDK_FOLDER } from '#api/constants/sdk-languages'
import type { SdkRubyFiles } from '#api/types/interfaces/sdk-languages'

export const SDK_RUBY_VERSION: string = '1.2.0'

export const SDK_RUBY_FLOOR: string = '3.3'

export const SDK_RUBY_ROOT: string = `${SDK_FOLDER}/ruby`

export const SDK_RUBY_LIB: string = `${SDK_RUBY_ROOT}/lib`

export const SDK_RUBY_PACKAGE_ROOT: string = `${SDK_RUBY_LIB}/${PRODUCT_RUBY_REQUIRE}`

export const SDK_RUBY_GEMSPEC: string = `${PRODUCT_RUBY_GEM}.gemspec`

export const SDK_RUBY_EXTENSION: string = '.rb'

export const SDK_RUBY_FILES: SdkRubyFiles = {
  VERSION: 'version',
  CONSTANTS: 'constants',
  ERROR: 'error',
  CLIENT: 'client',
  RESOURCES: 'resources',
  WEBHOOKS: 'webhooks',
  PAGING: 'paging',
}

export const SDK_RUBY_REQUIRES: string[] = [
  SDK_RUBY_FILES.VERSION,
  SDK_RUBY_FILES.CONSTANTS,
  SDK_RUBY_FILES.ERROR,
  SDK_RUBY_FILES.CLIENT,
  SDK_RUBY_FILES.RESOURCES,
  SDK_RUBY_FILES.WEBHOOKS,
  SDK_RUBY_FILES.PAGING,
]

export const SDK_RUBY_AGENT: string = `${PRODUCT_SLUG}-ruby/${SDK_RUBY_VERSION}`

export const SDK_RUBY_MAGIC: string = '# frozen_string_literal: true'

export const SDK_RUBY_INDENT: string = '  '

export const SDK_RUBY_WIDTH: number = 120

export const SDK_RUBY_EXAMPLE_WIDTH: number = 80

export const SDK_RUBY_LABEL: RegExp = /^[A-Za-z_][A-Za-z0-9_]*$/

export const SDK_RUBY_INTERPOLATION: RegExp = /#([{$@])/g

export const SDK_RUBY_ESCAPED_INTERPOLATION: string = '\\#$1'

export const SDK_RUBY_NIL: string = 'nil'

export const SDK_RUBY_ID_PARAMS: string[] = ['id = nil']

export const SDK_RUBY_INPUT_PARAMS: string[] = ['params = nil']

export const SDK_RUBY_FIELD_PARAMS: string[] = ['**fields']

export const SDK_RUBY_IDEMPOTENT_PARAMS: string[] = ['idempotency_key: nil']

export const SDK_RUBY_IDEMPOTENT_ARGS: string[] = ['idempotency_key']

export const SDK_RUBY_CLIENT: string = 'Client'

export const SDK_RUBY_RESOURCE_BASE: string = 'Resource'

export const SDK_RUBY_RESOURCES_MODULE: string = 'Resources'

export const SDK_RUBY_SEND: string = 'transmit'

export const SDK_RUBY_PUBLIC_CONSTANTS: string[] = ['SIGNATURE_HEADER']

export const SDK_RUBY_RESERVED: string[] = [
  '__id__',
  '__send__',
  'base_url',
  'class',
  'clone',
  'define_singleton_method',
  'display',
  'dup',
  'enum_for',
  'extend',
  'freeze',
  'hash',
  'initialize',
  'inspect',
  'instance_eval',
  'instance_exec',
  'instance_variable_get',
  'instance_variable_set',
  'instance_variables',
  'itself',
  'max_retries',
  'method',
  'methods',
  'object_id',
  'private_methods',
  'protected_methods',
  'public_method',
  'public_methods',
  'public_send',
  'remove_instance_variable',
  'singleton_class',
  'singleton_method',
  'singleton_methods',
  'tap',
  'then',
  'timeout',
  'to_enum',
  'to_s',
  'transmit',
  'yield_self',
]

export const SDK_RUBY_CODE_DETAILS: Record<string, string> = {
  invalid_option:
    'A setting of the client is wrong: an address that is not https, a timeout that is not a number of seconds above 0, or a `max_retries` outside 0 to 10. `OpenSend.each` says the same when it is given something that is not a list call of the client, or a list input with `before`.',
}
