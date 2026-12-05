import { APP_ORIGIN } from '@repo/api/constants/app-config'
import { DOCS_PATHS } from '@repo/api/constants/docs-paths'

import { version } from '@/prebuild/package.json'

export const VERSION: string = version

export const NPM_REGISTRY_URL: string = 'https://registry.npmjs.org/@nextmail/sdk'

export interface ReleaseBumps {
    PATCH: string
    MINOR: string
    MAJOR: string
}

export const RELEASE_BUMPS: ReleaseBumps = {
    PATCH: 'patch',
    MINOR: 'minor',
    MAJOR: 'major'
}

export interface ReleasePreflight {
    REQUIRED_FILES: string[]
    ALLOWED_FILES: string[]
    BUNDLES: string[]
    CODE_BUNDLES: string[]
    PUBLIC_TEXT: string[]
    FORBIDDEN: string[]
    PRIVATE_LINKS: string[]
}

export const PREFLIGHT: ReleasePreflight = {
    REQUIRED_FILES: ['package.json', 'README.md', 'index.js', 'index.cjs', 'index.d.ts', 'index.d.cts'],
    ALLOWED_FILES: ['package.json', 'README.md', 'index.js', 'index.cjs', 'index.d.ts', 'index.d.cts'],
    BUNDLES: ['index.js', 'index.cjs', 'index.d.ts', 'index.d.cts'],
    CODE_BUNDLES: ['index.js', 'index.cjs'],
    PUBLIC_TEXT: ['package.json', 'README.md'],
    FORBIDDEN: [
        'nm_live_0',
        'nm_test_0',
        'NEXTMAIL_TEST',
        'devDependencies',
        'prepublishOnly',
        'registry.npmjs.org/:_authToken',
        'BEGIN PRIVATE KEY',
        '//localhost',
        '//127.0.0.1'
    ],
    PRIVATE_LINKS: ['github.com', '//localhost', '//127.0.0.1']
}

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