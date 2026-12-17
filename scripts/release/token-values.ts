import {
  RELEASE_ENVLESS_ENVIRONMENT,
  RELEASE_GPG_PASSPHRASE,
  RELEASE_TOKENS,
  releaseLocalLine,
  releaseTokenLine,
} from '@/release/constants'

const environment = process.argv[2] ?? RELEASE_ENVLESS_ENVIRONMENT
const tokens = [...Object.values(RELEASE_TOKENS).flat(), RELEASE_GPG_PASSPHRASE].filter(
  (token, index, all) => all.findIndex((other) => other.name === token.name) === index,
)
for (const token of tokens) {
  const set = Boolean((process.env[token.name] ?? '').trim())
  console.log(environment === RELEASE_ENVLESS_ENVIRONMENT ? releaseTokenLine(token, set) : releaseLocalLine(token.name, set))
}
