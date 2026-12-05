import type { AppPasswordResource } from '@/ts/domains/AppPasswordResource'

export type AppPasswordListResource = {
    object: 'list'
    data: Array<AppPasswordResource>
}