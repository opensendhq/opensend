import { SITE_RENDER_TAKE_OVER_MS } from '@repo/app/constants/site-render'
import { loadSitePage } from '@repo/app/lib/site-page-warm'
import { syncMotionLibrary } from '@repo/ui/lib/motion-gate'
import { startTransition, StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { HydratedRouter } from 'react-router/dom'

syncMotionLibrary()

const takeOver = (): void =>
  startTransition(() => {
    hydrateRoot(
      document,
      <StrictMode>
        <HydratedRouter />
      </StrictMode>,
    )
  })

const longEnough = new Promise<void>((resolve) => setTimeout(resolve, SITE_RENDER_TAKE_OVER_MS))

void Promise.race([loadSitePage(window.location.pathname), longEnough]).then(takeOver, takeOver)
