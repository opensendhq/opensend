import type { AppPasswordResource } from '@/ts/domains/AppPasswordResource'
import type { MailAppSettingsResource } from '@/ts/domains/MailAppSettingsResource'

export type CreatedAppPasswordResource = AppPasswordResource & {
    password: string
    servers: MailAppSettingsResource
    appleProfile: string
}