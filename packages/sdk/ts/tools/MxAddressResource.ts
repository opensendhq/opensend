import type { MxAddressFamily } from '@/ts/tools/MxAddressFamily'

export type MxAddressResource = {
    address: string
    family: MxAddressFamily
    reverse: string | null
    reserved: boolean
}