import type { DirectoryPersonState } from '@/ts/members/DirectoryPersonState'

export type DirectoryPersonResource = {
    object: 'directory_person'
    id: string
    userName: string
    email: string | null
    name: string | null
    state: DirectoryPersonState
    groups: Array<string>
    updatedAt: string
}