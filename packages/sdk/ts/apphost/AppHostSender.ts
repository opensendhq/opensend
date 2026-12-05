import type { AppHostSenderWait } from '@/ts/apphost/AppHostSenderWait'

export type AppHostSender = {
    address: string
    domain: string
    waitingOn: AppHostSenderWait | null
}