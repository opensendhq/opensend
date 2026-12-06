import { DAY_MS, MINUTE_MS } from '#api/constants/generals'
import { CLOUDFLARE_ACCESS_PATHS } from '#api/constants/vendor-paths'
import type {
  AdminAccessApplication,
  AdminAccessKeyErrors,
  AdminAccessKeys,
} from '#api/types/interfaces/admin-access'
import type { JWTVerifyOptions } from 'jose'

export const ADMIN_ACCESS_APPLICATION: AdminAccessApplication = {
  TEAM_URL: 'https://blog-5id-pages.cloudflareaccess.com',
  AUDIENCE: 'f97fdda65b681f365670ddac0397f1c6443716723140101192014a38e093c5d7',
  TOKEN_HEADER: 'Cf-Access-Jwt-Assertion',
  TOKEN_TYPE: 'app',
  ALGORITHMS: ['RS256'],
  REQUIRED_CLAIMS: ['exp'],
  CLOCK_TOLERANCE_SECONDS: 60,
}

export const ADMIN_ACCESS_KEYS: AdminAccessKeys = {
  URL: `${ADMIN_ACCESS_APPLICATION.TEAM_URL}${CLOUDFLARE_ACCESS_PATHS.CERTS}`,
  TTL: 60 * MINUTE_MS,
  REFETCH_COOLDOWN: 30_000,
  MAX_STALE: DAY_MS,
  TIMEOUT: 5_000,
  REDIRECT: 'manual',
  KEY_TYPE: 'RSA',
  KEY_USE: 'sig',
  KEY_OPERATION: 'verify',
  KEY_KIND: 'public',
  ALGORITHM: 'RS256',
  MIN_KEY_BITS: 2048,
}

export const ADMIN_ACCESS_VERIFY_OPTIONS: JWTVerifyOptions = {
  issuer: ADMIN_ACCESS_APPLICATION.TEAM_URL,
  audience: ADMIN_ACCESS_APPLICATION.AUDIENCE,
  algorithms: ADMIN_ACCESS_APPLICATION.ALGORITHMS,
  requiredClaims: ADMIN_ACCESS_APPLICATION.REQUIRED_CLAIMS,
  clockTolerance: ADMIN_ACCESS_APPLICATION.CLOCK_TOLERANCE_SECONDS,
}

export const ADMIN_ACCESS_KEY_ERRORS: AdminAccessKeyErrors = {
  READING: 'The Access signing keys are being read by another request',
  FAILED_LATELY: 'The last read of the Access signing keys failed moments ago',
  STATUS: 'The Access signing keys answered with status',
  NOT_A_SET: 'The Access signing keys answer holds no list of keys',
  NONE_USABLE: 'No Access signing key can check a token',
}

export const ADMIN_ACCESS_OK_STATUS: number = 200

export const ADMIN_LOCAL_PROTOCOL: string = 'http:'

export const ADMIN_LOCAL_HOSTNAMES: readonly string[] = ['localhost', '127.0.0.1', '[::1]']

export const ADMIN_PANEL_PROTOCOLS: readonly string[] = ['http:', 'https:']
