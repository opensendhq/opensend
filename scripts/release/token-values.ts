import {
  RELEASE_ENVLESS_ENVIRONMENT,
  RELEASE_GPG_PASSPHRASE,
  RELEASE_NPM_TOKEN_ENV,
  RELEASE_NPM_WHOAMI_URL,
  RELEASE_TOKENS,
  releaseLocalLine,
  releaseNpmAnswer,
  releaseTokenLine,
} from '@/release/constants'
import type { ReleaseNpmUser } from '@/release/types'

const environment = process.argv[2] ?? RELEASE_ENVLESS_ENVIRONMENT
const tokens = [...Object.values(RELEASE_TOKENS).flat(), RELEASE_GPG_PASSPHRASE].filter(
  (token, index, all) => all.findIndex((other) => other.name === token.name) === index,
)
for (const token of tokens) {
  const set = Boolean((process.env[token.name] ?? '').trim())
  console.log(environment === RELEASE_ENVLESS_ENVIRONMENT ? releaseTokenLine(token, set) : releaseLocalLine(token.name, set))
}

const npmToken = (process.env[RELEASE_NPM_TOKEN_ENV] ?? '').trim()
if (environment === RELEASE_ENVLESS_ENVIRONMENT && npmToken) {
  const answer = await fetch(RELEASE_NPM_WHOAMI_URL, { headers: { authorization: `Bearer ${npmToken}` } }).catch(() => null)
  const user = answer?.ok ? ((await answer.json()) as ReleaseNpmUser).username ?? null : null
  console.log(releaseNpmAnswer(user))
}
