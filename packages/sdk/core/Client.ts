import type { ApiKeyMode, ClientOptions } from '@/ts'

import { AssertCredential, ModeOf } from '@/core/ApiKey'
import IsBrowser from '@/core/IsBrowser'
import { Transport } from '@/core/Transport'

import {
    Me,
    Security,
    Keys,
    Addresses,
    Languages,
    LiveEvents,
    Emails,
    Tracking,
    Threads,
    Events,
    Domains,
    AppHost,
    Branding,
    Webhooks,
    Imports,
    Settings,
    Roles,
    Members,
    Suppressions,
    Traffic,
    Sending,
    Files,
    Signups,
    Tools,
    Support,
    Limits,
    Encryption,
    Senders,
    Analytics,
    Exports,
    DnsConnections,
    Billing,
    Workspaces,
    Profiles,
    Account,
    Notifications
} from '@/resources'

import { BROWSER_REFUSAL } from '@/data/runtime'

export class Nextmail {
    private readonly transport: Transport

    readonly mode: ApiKeyMode

    readonly me: ReturnType<typeof Me>
    readonly security: ReturnType<typeof Security>
    readonly keys: ReturnType<typeof Keys>
    readonly addresses: ReturnType<typeof Addresses>
    readonly languages: ReturnType<typeof Languages>
    readonly liveEvents: ReturnType<typeof LiveEvents>
    readonly emails: ReturnType<typeof Emails>
    readonly tracking: ReturnType<typeof Tracking>
    readonly threads: ReturnType<typeof Threads>
    readonly events: ReturnType<typeof Events>
    readonly domains: ReturnType<typeof Domains>
    readonly appHost: ReturnType<typeof AppHost>
    readonly branding: ReturnType<typeof Branding>
    readonly webhooks: ReturnType<typeof Webhooks>
    readonly imports: ReturnType<typeof Imports>
    readonly settings: ReturnType<typeof Settings>
    readonly roles: ReturnType<typeof Roles>
    readonly members: ReturnType<typeof Members>
    readonly suppressions: ReturnType<typeof Suppressions>
    readonly traffic: ReturnType<typeof Traffic>
    readonly sending: ReturnType<typeof Sending>
    readonly files: ReturnType<typeof Files>
    readonly signups: ReturnType<typeof Signups>
    readonly tools: ReturnType<typeof Tools>
    readonly support: ReturnType<typeof Support>
    readonly limits: ReturnType<typeof Limits>
    readonly encryption: ReturnType<typeof Encryption>
    readonly senders: ReturnType<typeof Senders>
    readonly analytics: ReturnType<typeof Analytics>
    readonly exports: ReturnType<typeof Exports>
    readonly dnsConnections: ReturnType<typeof DnsConnections>
    readonly billing: ReturnType<typeof Billing>
    readonly workspaces: ReturnType<typeof Workspaces>
    readonly profiles: ReturnType<typeof Profiles>
    readonly account: ReturnType<typeof Account>
    readonly notifications: ReturnType<typeof Notifications>

    constructor(configuration: ClientOptions | string) {
        const options: ClientOptions = typeof configuration === 'string' ? { apiKey: configuration } : configuration

        AssertCredential(options.apiKey, options.accessToken, true)

        if (IsBrowser() && options.dangerouslyAllowBrowser !== true) throw new Error(BROWSER_REFUSAL)

        this.transport = new Transport(options)
        this.mode = ModeOf(options.apiKey)

        this.me = Me(this.transport)
        this.security = Security(this.transport)
        this.keys = Keys(this.transport)
        this.addresses = Addresses(this.transport)
        this.languages = Languages(this.transport)
        this.liveEvents = LiveEvents(this.transport)
        this.emails = Emails(this.transport)
        this.tracking = Tracking(this.transport)
        this.threads = Threads(this.transport)
        this.events = Events(this.transport)
        this.domains = Domains(this.transport)
        this.appHost = AppHost(this.transport)
        this.branding = Branding(this.transport)
        this.webhooks = Webhooks(this.transport)
        this.imports = Imports(this.transport)
        this.settings = Settings(this.transport)
        this.roles = Roles(this.transport)
        this.members = Members(this.transport)
        this.suppressions = Suppressions(this.transport)
        this.traffic = Traffic(this.transport)
        this.sending = Sending(this.transport)
        this.files = Files(this.transport)
        this.signups = Signups(this.transport)
        this.tools = Tools(this.transport)
        this.support = Support(this.transport)
        this.limits = Limits(this.transport)
        this.encryption = Encryption(this.transport)
        this.senders = Senders(this.transport)
        this.analytics = Analytics(this.transport)
        this.exports = Exports(this.transport)
        this.dnsConnections = DnsConnections(this.transport)
        this.billing = Billing(this.transport)
        this.workspaces = Workspaces(this.transport)
        this.profiles = Profiles(this.transport)
        this.account = Account(this.transport)
        this.notifications = Notifications(this.transport)
    }

    get raw(): Transport {
        return this.transport
    }
}
