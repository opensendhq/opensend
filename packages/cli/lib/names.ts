import { CLI_BIN, CLI_DASHED, CLI_UPPER } from '#cli/constants/cli'
import { OPENSEND_PATH_PARAM } from '@open-send/opensend/constants/client'
import { OPENSEND_INPUTS } from '@open-send/opensend/constants/inputs.generated'
import { OPENSEND_METHODS } from '@open-send/opensend/constants/methods.generated'
import type { OpenSendMethod } from '@open-send/opensend/types/interfaces/client'
import type { OpenSendInputField } from '@open-send/opensend/types/interfaces/methods'

export const kebabOf = (name: string): string =>
  name.replace(CLI_UPPER, (letter) => `-${letter.toLowerCase()}`)

export const camelOf = (name: string): string =>
  name.replace(CLI_DASHED, (_whole: string, letter: string) => letter.toUpperCase())

export const commandMethods = (): OpenSendMethod[] =>
  OPENSEND_METHODS.filter((method) => method.tool !== null)

export const groupOf = (method: OpenSendMethod): string => kebabOf(method.namespace)

export const actionOf = (method: OpenSendMethod): string => kebabOf(method.call)

export const commandOf = (method: OpenSendMethod): string =>
  `${CLI_BIN} ${groupOf(method)} ${actionOf(method)}`

export const groupsOf = (): string[] => [...new Set(commandMethods().map(groupOf))].sort()

export const methodsIn = (group: string): OpenSendMethod[] =>
  commandMethods().filter((method) => groupOf(method) === group)

export const fieldsOf = (method: OpenSendMethod): OpenSendInputField[] =>
  OPENSEND_INPUTS[method.name] ?? []

export const paramsOf = (method: OpenSendMethod): string[] =>
  [...method.path.matchAll(OPENSEND_PATH_PARAM)].map((match) => match[1] ?? '')
