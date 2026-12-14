import { APP_ORIGIN } from '@repo/api/constants/app-config'
import { DOCS_PATHS } from '@repo/api/constants/docs-paths'

import { version } from '@/prebuild/package.json'

export const VERSION: string = version

export const NPM_REGISTRY_URL: string = 'https://registry.npmjs.org/@nextmail/sdk'

export interface UpdateNoticeSettings {
    ENV_DISABLE: string
    TIMEOUT_MS: number
    PACKAGE: string
    CHANGELOG_URL: string
    ICON: string
}

export const UPDATE_NOTICE: UpdateNoticeSettings = {
    ENV_DISABLE: 'NEXTMAIL_DISABLE_UPDATE_NOTICE',
    TIMEOUT_MS: 2_000,
    PACKAGE: '@nextmail/sdk',
    CHANGELOG_URL: `${APP_ORIGIN}${DOCS_PATHS.SDK_CHANGELOG}`,
    ICON: 'ℹ'
}

export const VERSION_TAG_PREFIX: RegExp = /^v/
