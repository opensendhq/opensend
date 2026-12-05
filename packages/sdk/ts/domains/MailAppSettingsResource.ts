import type { MailAppCalDavServer } from '@/ts/domains/MailAppCalDavServer'
import type { MailAppProtocolSwitches } from '@/ts/domains/MailAppProtocolSwitches'
import type { MailAppServer } from '@/ts/domains/MailAppServer'

export type MailAppSettingsResource = {
    object: 'mail_app_settings'
    address: string
    username: string
    imap: MailAppServer
    smtp: MailAppServer
    smtpSubmission: MailAppServer
    pop3: MailAppServer
    caldav: MailAppCalDavServer
    carddav?: MailAppCalDavServer
    protocols: MailAppProtocolSwitches
}