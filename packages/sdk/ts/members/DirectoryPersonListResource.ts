import type { DirectoryPersonResource } from '@/ts/members/DirectoryPersonResource'

export type DirectoryPersonListResource = {
    object: 'list'
    data: Array<DirectoryPersonResource>
    total: number
    startIndex: number
}