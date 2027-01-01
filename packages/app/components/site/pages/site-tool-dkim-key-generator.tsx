import { SiteToolPage } from '@/components/site/site-tool-page'
import { DkimKeyGenerator } from '@/components/site/tools/dkim-key-generator'
import { DkimKeyGeneratorReference } from '@/components/site/tools/dkim-key-generator-reference'
import { SITE_TOOL_DKIM_KEY_GENERATOR_COPY } from '@/constants/site-tool-dkim-key-generator'

export function SiteToolDkimKeyGenerator() {
  return (
    <SiteToolPage
      copy={SITE_TOOL_DKIM_KEY_GENERATOR_COPY}
      reference={<DkimKeyGeneratorReference />}
    >
      <DkimKeyGenerator />
    </SiteToolPage>
  )
}
