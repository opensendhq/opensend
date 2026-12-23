import type { DashboardSignInBodyProps } from '@/types/interfaces/dashboard-sign-in'
import { ArrowLeft } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { SHELL_TITLE_TAGS } from '@repo/ui/constants/shell'
import { FigureContext } from '@repo/ui/lib/figure-context'
import { use } from 'react'

export function DashboardSignInBody({ title, description, back, children }: DashboardSignInBodyProps) {
  const Title = use(FigureContext) ? SHELL_TITLE_TAGS.FIGURE : SHELL_TITLE_TAGS.PAGE

  return (
    <div className="w-full max-w-[360px]">
      {back ? (
        <Button
          type="button"
          variant="quiet"
          size="sm"
          disabled={back.disabled}
          onClick={back.onClick}
          className="-ml-2 mb-4"
        >
          <ArrowLeft />
          {back.label}
        </Button>
      ) : null}
      <Title className="text-2xl font-semibold tracking-[-0.02em] wrap-anywhere">{title}</Title>
      <p className="text-muted-foreground mt-2 text-sm wrap-anywhere">{description}</p>
      <div className="mt-8 flex flex-col gap-4">{children}</div>
    </div>
  )
}
