import { SiteToolCode } from '@/components/site/site-tool-code'
import { SiteToolFindings } from '@/components/site/site-tool-findings'
import { SiteToolWide } from '@/components/site/site-tool-wide'
import { DKIM_SERVERS } from '@/constants/dkim-key'
import { SITE_TOOL_DKIM_SERVER_FACES } from '@/constants/site-tool-dkim-key-generator'
import { SITE_TOOL_WIDE_LINE_CLASS } from '@/constants/site-tool-wide'
import { SITE_TOOL_FINDING_KINDS } from '@/constants/site-tools'
import { dkimServerLines } from '@/lib/dkim-key-text'
import { dkimServerFiles } from '@/lib/dkim-server'
import type { SiteToolDkimMadeProps } from '@/types/interfaces/site-tool-dkim-key-generator'
import type { DkimServer } from '@/types/types/dkim-key'
import { m } from '@repo/messages/paraglide/messages'
import { SegmentedTabs } from '@repo/ui/components/segmented-tabs'
import { SEGMENTED_TABS_SIZES } from '@repo/ui/constants/ui'
import { useState } from 'react'

export function DkimKeyGeneratorServer({ made }: SiteToolDkimMadeProps) {
  const [server, setServer] = useState<DkimServer>(DKIM_SERVERS.OPENDKIM)
  const { key, names } = made
  const files = dkimServerFiles(server, key.type, names)

  return (
    <SiteToolWide title={m['site.tools.dkimKeyGenerator.server.title']()}>
      <SegmentedTabs
        size={SEGMENTED_TABS_SIZES.PANEL}
        aria-label={m['site.tools.dkimKeyGenerator.server.programs']()}
        items={SITE_TOOL_DKIM_SERVER_FACES}
        value={server}
        onValueChange={setServer}
      />
      {dkimServerLines(server, key.type, names).map((line) => (
        <p key={line} className={SITE_TOOL_WIDE_LINE_CLASS}>
          {line}
        </p>
      ))}
      {files.map((file) => (
        <SiteToolCode key={file.name} {...file} />
      ))}
      {files.length === 0 ? (
        <SiteToolFindings
          items={[
            {
              id: 'rsa-only',
              kind: SITE_TOOL_FINDING_KINDS.WARN,
              title: m['site.tools.dkimKeyGenerator.server.nodemailerEd25519Title'](),
              line: m['site.tools.dkimKeyGenerator.server.nodemailerEd25519Line'](),
            },
          ]}
        />
      ) : null}
    </SiteToolWide>
  )
}
