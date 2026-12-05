import type { ApiScope } from '@/ts/common/ApiScope'
import type { ConsolePermission } from '@/ts/common/ConsolePermission'

export type Permission = ApiScope | ConsolePermission | (string & {})