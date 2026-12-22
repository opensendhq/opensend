import { SITE_RENDER_INLINE_BYTES } from '@repo/app/constants/site-render'
import { renderToReadableStream } from 'react-dom/server.browser'
import type { EntryContext } from 'react-router'
import { ServerRouter } from 'react-router'

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  routerContext: EntryContext,
) {
  const body = await renderToReadableStream(
    <ServerRouter context={routerContext} url={request.url} />,
    { progressiveChunkSize: SITE_RENDER_INLINE_BYTES },
  )
  await body.allReady
  responseHeaders.set('Content-Type', 'text/html')
  return new Response(body, { headers: responseHeaders, status: responseStatusCode })
}
