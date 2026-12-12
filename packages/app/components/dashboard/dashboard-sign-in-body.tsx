import type { DashboardSignInBodyProps } from '@/types/interfaces/dashboard-sign-in'
import { ArrowLeft } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'

export function DashboardSignInBody({ title, description, back, children }: DashboardSignInBodyProps) {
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
      <h1 className="text-2xl font-semibold tracking-[-0.02em]">{title}</h1>
      <p className="text-muted-foreground mt-2 text-sm">{description}</p>
      <div className="mt-8 flex flex-col gap-4">{children}</div>
    </div>
  )
}
