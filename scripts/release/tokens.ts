import { RELEASE_GPG_PASSPHRASE, RELEASE_TOKENS, RELEASE_TOKENS_TITLE, releaseTokenLine } from '@/release/constants'

const tokens = [...Object.values(RELEASE_TOKENS).flat(), RELEASE_GPG_PASSPHRASE].filter(
  (token, index, all) => all.findIndex((other) => other.name === token.name) === index,
)
console.log(RELEASE_TOKENS_TITLE)
for (const token of tokens) console.log(releaseTokenLine(token, Boolean((process.env[token.name] ?? '').trim())))
