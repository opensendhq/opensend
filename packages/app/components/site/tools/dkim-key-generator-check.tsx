import { SiteToolCode } from '@/components/site/site-tool-code'
import { SiteToolWide } from '@/components/site/site-tool-wide'
import { DKIM_KEY_TYPES } from '@/constants/dkim-key'
import { SITE_TOOL_WIDE_LINE_CLASS } from '@/constants/site-tool-wide'
import { dkimLookupCommand, dkimPublicKeyCommand } from '@/lib/dkim-server'
import type { SiteToolDkimMadeProps } from '@/types/interfaces/site-tool-dkim-key-generator'
import { m } from '@repo/messages/paraglide/messages'

export function DkimKeyGeneratorCheck({ made }: SiteToolDkimMadeProps) {
  const { key, names } = made
  const isEd25519 = key.type === DKIM_KEY_TYPES.ED25519

  return (
    <SiteToolWide
      title={m['site.tools.dkimKeyGenerator.check.title']()}
      line={m['site.tools.dkimKeyGenerator.check.line']()}
    >
      <div className="grid min-w-0 gap-4 md:grid-cols-2">
        <SiteToolCode
          name={m['site.tools.dkimKeyGenerator.check.record']()}
          code={dkimLookupCommand(names)}
        />
        <SiteToolCode
          name={m['site.tools.dkimKeyGenerator.check.key']()}
          code={dkimPublicKeyCommand(key.type, names)}
        />
      </div>
      <div className="grid gap-2">
        {isEd25519 ? (
          <p className={SITE_TOOL_WIDE_LINE_CLASS}>
            {m['site.tools.dkimKeyGenerator.check.ed25519']()}
          </p>
        ) : null}
        <p className={SITE_TOOL_WIDE_LINE_CLASS}>
          {m['site.tools.dkimKeyGenerator.check.sent']({ domain: names.domain })}
        </p>
        {isEd25519 ? (
          <p className={SITE_TOOL_WIDE_LINE_CLASS}>
            {m['site.tools.dkimKeyGenerator.check.mixed']()}
          </p>
        ) : null}
      </div>
    </SiteToolWide>
  )
}
