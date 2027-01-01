import { SiteToolPane } from '@/components/site/site-tool-pane'
import { SiteToolPanes } from '@/components/site/site-tool-panes'
import { BounceDecoderAnswer } from '@/components/site/tools/bounce-decoder-answer'
import { BounceDecoderInput } from '@/components/site/tools/bounce-decoder-input'
import { useSiteToolBounceDecoder } from '@/hooks/use-site-tool-bounce-decoder'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'

export function BounceDecoder() {
  const state = useSiteToolBounceDecoder()

  return (
    <SiteToolPanes>
      <SiteToolPane
        title={m['site.tools.bounceDecoder.inTitle']()}
        actions={
          state.text ? (
            <Button type="button" variant="ghost" size="sm" onClick={state.onClear}>
              {m['site.tools.bounceDecoder.clear']()}
            </Button>
          ) : null
        }
      >
        <BounceDecoderInput state={state} />
      </SiteToolPane>
      <SiteToolPane title={m['site.tools.bounceDecoder.outTitle']()}>
        <BounceDecoderAnswer state={state} />
      </SiteToolPane>
    </SiteToolPanes>
  )
}
