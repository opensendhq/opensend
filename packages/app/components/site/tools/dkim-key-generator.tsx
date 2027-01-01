import { SiteToolPane } from '@/components/site/site-tool-pane'
import { SiteToolPanes } from '@/components/site/site-tool-panes'
import { DkimKeyGeneratorCheck } from '@/components/site/tools/dkim-key-generator-check'
import { DkimKeyGeneratorForm } from '@/components/site/tools/dkim-key-generator-form'
import { DkimKeyGeneratorPrivate } from '@/components/site/tools/dkim-key-generator-private'
import { DkimKeyGeneratorRecord } from '@/components/site/tools/dkim-key-generator-record'
import { DkimKeyGeneratorServer } from '@/components/site/tools/dkim-key-generator-server'
import { useSiteToolDkimKeyGenerator } from '@/hooks/use-site-tool-dkim-key-generator'
import { m } from '@repo/messages/paraglide/messages'

export function DkimKeyGenerator() {
  const state = useSiteToolDkimKeyGenerator()
  const { made } = state

  return (
    <>
      <SiteToolPanes>
        <SiteToolPane title={m['site.tools.dkimKeyGenerator.inTitle']()}>
          <DkimKeyGeneratorForm state={state} />
        </SiteToolPane>
        <SiteToolPane title={m['site.tools.dkimKeyGenerator.outTitle']()}>
          <DkimKeyGeneratorRecord state={state} />
        </SiteToolPane>
      </SiteToolPanes>
      {made ? (
        <>
          <DkimKeyGeneratorPrivate key={made.count} made={made} />
          <DkimKeyGeneratorServer made={made} />
          <DkimKeyGeneratorCheck made={made} />
        </>
      ) : null}
    </>
  )
}
