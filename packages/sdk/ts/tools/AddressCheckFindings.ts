import type { AddressCheckMailbox } from '@/ts/tools/AddressCheckMailbox'
import type { AddressCheckMx } from '@/ts/tools/AddressCheckMx'

export type AddressCheckFindings = {
    syntax: boolean
    mx: AddressCheckMx
    nullMx: boolean
    disposable: boolean
    role: boolean
    freeProvider: boolean
    mailbox: AddressCheckMailbox | null
}