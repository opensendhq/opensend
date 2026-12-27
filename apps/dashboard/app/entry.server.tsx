import { DashboardOpeningPlanContext } from '@repo/app/lib/dashboard-opening-plan-context'
import { dashboardOpeningPlanOf } from '@repo/app/lib/dashboard-opening-plan'
import { renderToReadableStream } from 'react-dom/server.browser'
import type { EntryContext } from 'react-router'
import { ServerRouter } from 'react-router'

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  routerContext: EntryContext,
) {
  const plan = await dashboardOpeningPlanOf(routerContext.manifest)
  const body = await renderToReadableStream(
    <DashboardOpeningPlanContext value={plan}>
      <ServerRouter context={routerContext} url={request.url} />
    </DashboardOpeningPlanContext>,
  )
  await body.allReady
  responseHeaders.set('Content-Type', 'text/html')
  return new Response(body, { headers: responseHeaders, status: responseStatusCode })
}
