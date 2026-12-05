import type { ImportFileDescriptor } from '@/ts/imports/ImportFileDescriptor'
import type { ImportOptions } from '@/ts/imports/ImportOptions'

export type ImportCreate = {
    addressId: string
    files: Array<ImportFileDescriptor>
    options?: ImportOptions
}