import { APP_PATHS } from '@repo/api/constants/app-paths'

export const DASHBOARD_LAYOUT_ROUTE_FILE: string = 'dashboard/layout.tsx'

export const DASHBOARD_INDEX_ROUTE_FILE: string = 'dashboard/index.tsx'

export const DASHBOARD_SIGN_IN_ROUTE_FILE: string = 'dashboard/sign-in.tsx'

export const DASHBOARD_INVITATION_ROUTE_FILE: string = 'dashboard/invitation.tsx'

export const DASHBOARD_SETUP_ROUTE_FILE: string = 'dashboard/setup.tsx'

export const DASHBOARD_PASSWORD_RESET_ROUTE_FILE: string = 'dashboard/password-reset.tsx'

export const DASHBOARD_AUTHORIZE_ROUTE_FILE: string = 'dashboard/authorize.tsx'

export const DASHBOARD_PAGE_ROUTES: Array<[path: string, file: string, id: string]> = [
  [APP_PATHS.DASHBOARD_EMAILS, 'dashboard/emails.tsx', 'dashboard-emails'],
  [APP_PATHS.DASHBOARD_RECEIVED, 'dashboard/received.tsx', 'dashboard-received'],
  [APP_PATHS.DASHBOARD_SUPPRESSED, 'dashboard/suppressed.tsx', 'dashboard-suppressed'],
  [
    APP_PATHS.DASHBOARD_RECEIVED_EMAIL,
    'dashboard/received-email.tsx',
    'dashboard-received-email',
  ],
  [APP_PATHS.DASHBOARD_EMAIL, 'dashboard/email.tsx', 'dashboard-email'],
  [APP_PATHS.DASHBOARD_INBOXES, 'dashboard/inboxes.tsx', 'dashboard-inboxes'],
  [APP_PATHS.DASHBOARD_INBOX, 'dashboard/inbox.tsx', 'dashboard-inbox'],
  [APP_PATHS.DASHBOARD_THREAD, 'dashboard/thread.tsx', 'dashboard-thread'],
  [APP_PATHS.DASHBOARD_DRAFT, 'dashboard/draft.tsx', 'dashboard-draft'],
  [APP_PATHS.DASHBOARD_BROADCASTS, 'dashboard/broadcasts.tsx', 'dashboard-broadcasts'],
  [APP_PATHS.DASHBOARD_BROADCAST, 'dashboard/broadcast.tsx', 'dashboard-broadcast'],
  [APP_PATHS.DASHBOARD_AUDIENCES, 'dashboard/audiences.tsx', 'dashboard-audiences'],
  [APP_PATHS.DASHBOARD_AUDIENCE, 'dashboard/audience.tsx', 'dashboard-audience'],
  [APP_PATHS.DASHBOARD_TEMPLATE, 'dashboard/template.tsx', 'dashboard-template'],
  [APP_PATHS.DASHBOARD_TEMPLATES, 'dashboard/templates.tsx', 'dashboard-templates'],
  [APP_PATHS.DASHBOARD_AUTOMATIONS, 'dashboard/automations.tsx', 'dashboard-automations'],
  [APP_PATHS.DASHBOARD_AUTOMATION, 'dashboard/automation.tsx', 'dashboard-automation'],
  [APP_PATHS.DASHBOARD_EVENTS, 'dashboard/events.tsx', 'dashboard-events'],
  [APP_PATHS.DASHBOARD_METRICS, 'dashboard/metrics.tsx', 'dashboard-metrics'],
  [APP_PATHS.DASHBOARD_DOMAINS, 'dashboard/domains.tsx', 'dashboard-domains'],
  [APP_PATHS.DASHBOARD_DNS_RETURN, 'dashboard/dns-connected.tsx', 'dashboard-dns-connected'],
  [APP_PATHS.DASHBOARD_DOMAIN, 'dashboard/domain.tsx', 'dashboard-domain'],
  [APP_PATHS.DASHBOARD_API_KEYS, 'dashboard/api-keys.tsx', 'dashboard-api-keys'],
  [APP_PATHS.DASHBOARD_WEBHOOKS, 'dashboard/webhooks.tsx', 'dashboard-webhooks'],
  [APP_PATHS.DASHBOARD_LOGS, 'dashboard/logs.tsx', 'dashboard-logs'],
  [APP_PATHS.DASHBOARD_LOG, 'dashboard/log.tsx', 'dashboard-log'],
  [APP_PATHS.DASHBOARD_SETTINGS, 'dashboard/settings.tsx', 'dashboard-settings'],
  [APP_PATHS.DASHBOARD_PROFILE, 'dashboard/profile.tsx', 'dashboard-profile'],
]

export const DOCS_LAYOUT_ROUTE_FILE: string = 'docs/layout.tsx'

export const DOCS_PAGE_ROUTES: Array<[path: string, file: string, id: string]> = [
  [APP_PATHS.DOCS, 'docs/index.tsx', 'docs-index'],
  [APP_PATHS.DOCS_API_RESOURCE, 'docs/resource.tsx', 'docs-resource'],
  [APP_PATHS.DOCS_API_METHOD, 'docs/method.tsx', 'docs-method'],
  [APP_PATHS.DOCS_SDK_RESOURCE, 'docs/resource.tsx', 'docs-sdk-resource'],
  [APP_PATHS.DOCS_SDK_METHOD, 'docs/method.tsx', 'docs-sdk-method'],
  [APP_PATHS.DOCS_CLI_RESOURCE, 'docs/resource.tsx', 'docs-cli-resource'],
  [APP_PATHS.DOCS_CLI_METHOD, 'docs/method.tsx', 'docs-cli-method'],
  [APP_PATHS.DOCS_MCP_RESOURCE, 'docs/resource.tsx', 'docs-mcp-resource'],
  [APP_PATHS.DOCS_MCP_METHOD, 'docs/method.tsx', 'docs-mcp-method'],
  [APP_PATHS.DOCS_TOPIC, 'docs/topic.tsx', 'docs-topic'],
]

export const BLOG_PAGE_ROUTES: Array<[path: string, file: string, id: string]> = [
  [APP_PATHS.BLOG, 'blog/index.tsx', 'blog-index'],
  [APP_PATHS.BLOG_TOPIC, 'blog/topic.tsx', 'blog-topic'],
  [APP_PATHS.BLOG_TAG, 'blog/tag.tsx', 'blog-tag'],
  [APP_PATHS.BLOG_AUTHOR, 'blog/author.tsx', 'blog-author'],
  [APP_PATHS.BLOG_COVER_SHEET, 'blog/cover-sheet.tsx', 'blog-cover-sheet'],
  [APP_PATHS.BLOG_POST, 'blog/post.tsx', 'blog-post'],
]

export const TEMPLATE_PAGE_ROUTES: Array<[path: string, file: string, id: string]> = [
  [APP_PATHS.TEMPLATES, 'templates/index.tsx', 'templates-index'],
  [APP_PATHS.TEMPLATE_CATEGORY, 'templates/category.tsx', 'templates-category'],
  [APP_PATHS.TEMPLATE, 'templates/template.tsx', 'templates-template'],
]

export const PRODUCT_SITE_ROUTE_FILE: string = 'site.tsx'

export const SHARE_SHEET_ROUTE_FILE: string = 'share-sheet.tsx'

export const SITE_CHANGELOG_ROUTE_FILE: string = 'changelog.tsx'

export const PRODUCT_SITE_ROUTES: Array<[path: string, id: string]> = [
  [APP_PATHS.FEATURES, 'site-features'],
  [APP_PATHS.FEATURE, 'site-feature'],
  [APP_PATHS.SELF_HOST, 'site-self-host'],
  [APP_PATHS.PROVIDER, 'site-provider'],
  [APP_PATHS.SENDING_ENGINE, 'site-sending-engine'],
  [APP_PATHS.SENDING_PLATFORM, 'site-sending-platform'],
  [APP_PATHS.SENDING_OPEN_EMAIL, 'site-sending-open-email'],
  [APP_PATHS.SENDING_CLOUDFLARE, 'site-sending-cloudflare'],
  [APP_PATHS.SENDING_AMAZON_SES, 'site-sending-amazon-ses'],
  [APP_PATHS.HOSTING_CHOICE, 'site-hosting-choice'],
  [APP_PATHS.REACT_EMAIL, 'site-react-email'],
  [APP_PATHS.TOOLS, 'site-tools'],
  [APP_PATHS.TOOL, 'site-tool'],
  [APP_PATHS.AGENTS, 'site-agents'],
  [APP_PATHS.DEVELOPERS, 'site-developers'],
  [APP_PATHS.MARKETING, 'site-marketing'],
  [APP_PATHS.TRANSACTIONAL, 'site-transactional'],
  [APP_PATHS.AGENT_CLIENT, 'site-agent-client'],
  [APP_PATHS.ABOUT, 'site-about'],
  [APP_PATHS.CONTACT, 'site-contact'],
  [APP_PATHS.SECURITY, 'site-security'],
  [APP_PATHS.CONTRIBUTE, 'site-contribute'],
  [APP_PATHS.SUPPORT, 'site-support'],
  [APP_PATHS.MIGRATE, 'site-moves'],
  [APP_PATHS.MIGRATE_PROVIDER, 'site-migrate'],
  [APP_PATHS.TERMS, 'site-terms'],
  [APP_PATHS.PRIVACY, 'site-privacy'],
  [APP_PATHS.ACCESSIBILITY, 'site-accessibility'],
]
