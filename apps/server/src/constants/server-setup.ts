import { APP_SLUG } from '@repo/api/constants/app-config'
import {
  PRODUCT_NAME,
  PRODUCT_SERVER_COMMAND,
  PRODUCT_SERVER_PACKAGE,
  PRODUCT_SLUG,
} from '@repo/api/constants/product-config'
import { SMTP_ENV } from '#server/constants/smtp'
import type { ServerSetupInput, ServerSetupProblems } from '#server/types/interfaces/server-setup'
import type { ServerSystemPaths } from '#server/types/interfaces/server-system-paths'

export const SERVER_COMMAND_NAME: string = PRODUCT_SERVER_COMMAND

export const SERVER_SERVICE_NAME: string = PRODUCT_SLUG

export const SERVER_SERVICE_USER: string = PRODUCT_SLUG

export const SERVER_ENGINE_PACKAGE: string = `@${APP_SLUG}/engine`

export const SERVER_PACKAGES: string[] = [PRODUCT_SERVER_PACKAGE, SERVER_ENGINE_PACKAGE]

export const SERVER_SETUP_URL_FLAG: string = '--url'

export const SERVER_SETUP_ROOT_FLAG: string = '--root'

export const SERVER_SETUP_CODE_FLAG: string = '--setup-code'

export const SERVER_SETUP_DEFAULT_ROOT: string = '/'

export const SERVER_SETUP_SECRET_BYTES: number = 32

export const SERVER_SETUP_PRIVATE_MODE: number = 0o600

export const SERVER_SETUP_PUBLIC_MODE: number = 0o644

export const SERVER_SETUP_RUN_MODE: number = 0o755

export const SERVER_SETUP_WRITTEN: string = 'written'

export const SERVER_SETUP_KEPT: string = 'kept'

export const SERVER_SETUP_FRESH_SUFFIX: string = '.new'

export const SERVER_SETUP_NEWEST_KEY: string = '"$${crt%%.crt}.key"'

export const SERVER_SETUP_HTTPS: string = 'https:'

export const SERVER_UNIT_GUARDS: string[] = [
  'NoNewPrivileges=true',
  'ProtectSystem=strict',
  'ProtectHome=true',
  'PrivateTmp=true',
  'PrivateDevices=true',
  'ProtectClock=true',
  'ProtectControlGroups=true',
  'ProtectHostname=true',
  'ProtectKernelLogs=true',
  'ProtectKernelModules=true',
  'ProtectKernelTunables=true',
  'LockPersonality=true',
  'RestrictNamespaces=true',
  'RestrictRealtime=true',
  'RestrictSUIDSGID=true',
  'SystemCallArchitectures=native',
  'UMask=0077',
]

export const SERVER_FILE_LINE: string = '\n'

export const SERVER_FIRST_BOOT_ADDRESS: string = 'https://mail.example.com'

export const SERVER_FIRST_BOOT_LINE: string = `SERVER_URL=${SERVER_FIRST_BOOT_ADDRESS}`

export const SERVER_FIRST_BOOT_CODE_LINE: string = 'SETUP_CODE='

export const SERVER_FIRST_BOOT_HEAD_LINES: number = 2

export const SERVER_SETUP_PROBLEMS: ServerSetupProblems = {
  noUrl: (flag) => `Say where people will open it, with ${flag} https://mail.example.com.`,
  notHttps: (value) =>
    `"${value}" has to be an https address with a host name and nothing after it, such as https://mail.example.com.`,
  notCode: (flag, min) =>
    `The code after ${flag} needs at least ${min} letters or digits, with nothing but dashes, dots and underscores between them.`,
}

export const serverSettingsFile = (input: ServerSetupInput, paths: ServerSystemPaths): string =>
  [
    `SERVER_URL=${input.url}`,
    `AUTH_SECRET=${input.secret}`,
    `SERVER_DATA_DIR=${paths.dataDir}`,
    'SERVER_HOST=127.0.0.1',
    'SERVER_PORT=3000',
    'ENGINE_SMTP_HOST=0.0.0.0',
    'ENGINE_SMTP_PORT=25',
    `ENGINE_TLS_CERT=${paths.certificateFile}`,
    `ENGINE_TLS_KEY=${paths.certificateKeyFile}`,
    `${SMTP_ENV.CERT}=${paths.certificateFile}`,
    `${SMTP_ENV.KEY}=${paths.certificateKeyFile}`,
    ...(input.setupCode ? [`SERVER_SETUP_CODE=${input.setupCode}`] : []),
    '',
  ].join('\n')

export const serverServiceUnit = (paths: ServerSystemPaths): string =>
  [
    '[Unit]',
    `Description=${PRODUCT_NAME}`,
    'After=network-online.target',
    'Wants=network-online.target',
    '',
    '[Service]',
    `User=${SERVER_SERVICE_USER}`,
    `Group=${SERVER_SERVICE_USER}`,
    `EnvironmentFile=${paths.settingsFile}`,
    `WorkingDirectory=${paths.dataDir}`,
    `ExecStart=${paths.runtime} ${paths.program} start`,
    'Restart=on-failure',
    'RestartSec=3',
    'TimeoutStopSec=30',
    'AmbientCapabilities=CAP_NET_BIND_SERVICE',
    'CapabilityBoundingSet=CAP_NET_BIND_SERVICE',
    'RestrictAddressFamilies=AF_INET AF_INET6 AF_NETLINK AF_UNIX',
    `ReadWritePaths=${paths.dataDir}`,
    ...SERVER_UNIT_GUARDS,
    '',
    '[Install]',
    'WantedBy=multi-user.target',
    '',
  ].join('\n')

export const serverCertificateUnit = (host: string, paths: ServerSystemPaths): string => {
  const owner = `-o ${SERVER_SERVICE_USER} -g ${SERVER_SERVICE_USER} -m 0600`
  const issued = `${paths.proxyStore}/*/${host}/${host}.crt`
  const copy = [
    `crt="$$(ls -t ${issued} | head -n 1)"`,
    `install ${owner} "$$crt" ${paths.certificateFile}`,
    `install ${owner} ${SERVER_SETUP_NEWEST_KEY} ${paths.certificateKeyFile}`,
  ].join(' && ')
  return [
    '[Unit]',
    `Description=Copy the certificate of ${host} to ${PRODUCT_NAME}`,
    'StartLimitIntervalSec=0',
    '',
    '[Service]',
    'Type=oneshot',
    `ExecStart=/bin/sh -c '${copy}'`,
    'Restart=on-failure',
    'RestartSec=30',
    'CapabilityBoundingSet=CAP_CHOWN CAP_DAC_OVERRIDE CAP_FOWNER',
    'RestrictAddressFamilies=AF_UNIX',
    'PrivateNetwork=true',
    `ReadWritePaths=${paths.dataDir}`,
    ...SERVER_UNIT_GUARDS,
    '',
  ].join('\n')
}

export const serverCertificateTimer = (): string =>
  [
    '[Unit]',
    `Description=Keep the certificate of ${PRODUCT_NAME} current`,
    '',
    '[Timer]',
    'OnBootSec=1min',
    'OnUnitActiveSec=12h',
    '',
    '[Install]',
    'WantedBy=timers.target',
    '',
  ].join('\n')

export const serverProxyFile = (host: string): string =>
  [`${host} {`, '\tencode zstd gzip', '\treverse_proxy 127.0.0.1:3000', '}', ''].join('\n')

export const serverWrapper = (paths: ServerSystemPaths): string =>
  [
    '#!/bin/sh',
    'set -eu',
    'case "${1:-}" in',
    '  upgrade)',
    `    cd ${paths.appDir}`,
    `    ${paths.runtime} add ${PRODUCT_SERVER_PACKAGE}@latest`,
    `    [ ! -d node_modules/${SERVER_ENGINE_PACKAGE} ] || ${paths.runtime} add "${SERVER_ENGINE_PACKAGE}@$(${paths.runtime} -e "process.stdout.write(require('./node_modules/${PRODUCT_SERVER_PACKAGE}/package.json').peerDependencies?.['${SERVER_ENGINE_PACKAGE}'] ?? 'latest')")"`,
    `    . ${paths.settingsFile}`,
    `    ${paths.runtime} ${paths.program} setup ${SERVER_SETUP_URL_FLAG} "$SERVER_URL"`,
    '    systemctl daemon-reload',
    `    systemctl restart ${SERVER_SERVICE_NAME}`,
    '    ;;',
    `  status) systemctl status ${SERVER_SERVICE_NAME} --no-pager ;;`,
    `  logs) journalctl -u ${SERVER_SERVICE_NAME} -f ;;`,
    `  start|stop|restart) systemctl "$1" ${SERVER_SERVICE_NAME} ;;`,
    '  *)',
    '    set -a',
    `    . ${paths.settingsFile}`,
    '    set +a',
    `    cd ${paths.appDir}`,
    `    exec runuser -u ${SERVER_SERVICE_USER} -- ${paths.runtime} ${paths.program} "$@"`,
    '    ;;',
    'esac',
    '',
  ].join('\n')
