import { SiteToolPage } from '@/components/site/site-tool-page'
import { BounceDecoder } from '@/components/site/tools/bounce-decoder'
import { BounceDecoderReference } from '@/components/site/tools/bounce-decoder-reference'
import { SITE_TOOL_BOUNCE_DECODER_COPY } from '@/constants/site-tool-bounce-decoder'

export function SiteToolBounceDecoder() {
  return (
    <SiteToolPage copy={SITE_TOOL_BOUNCE_DECODER_COPY} reference={<BounceDecoderReference />}>
      <BounceDecoder />
    </SiteToolPage>
  )
}
