import { SITE_RENDER_INLINE_BYTES } from '@repo/app/constants/site-render'
import { loadSitePage } from '@repo/app/lib/site-page-warm'
import { scriptsLast } from '@repo/app/lib/site-render'
import { renderToReadableStream } from 'react-dom/server.browser'
import type { EntryContext } from 'react-router'
import { ServerRouter } from 'react-router'

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  routerContext: EntryContext,
) {
  await loadSitePage(new URL(request.url).pathname)
  let failed: unknown = null
  const body = await renderToReadableStream(
    <ServerRouter context={routerContext} url={request.url} />,
    {
      progressiveChunkSize: SITE_RENDER_INLINE_BYTES,
      onError: (error) => {
        failed ??= error
      },
    },
  )
  await body.allReady
  if (failed) throw failed
  const html = scriptsLast(await new Response(body).text())
  responseHeaders.set('Content-Type', 'text/html')
  return new Response(html, { headers: responseHeaders, status: responseStatusCode })
}
