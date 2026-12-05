import type { ImportOptions } from '@/ts/imports/ImportOptions'
import type { ImportProgress } from '@/ts/imports/ImportProgress'
import type { ImportSource } from '@/ts/imports/ImportSource'

export type ImportFilesInput = {
    addressId: string
    files: Array<ImportSource>
    options?: ImportOptions
    onProgress?: ImportProgress
}