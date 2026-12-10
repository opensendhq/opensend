import type { DashboardSignInBodyProps } from '@/types/interfaces/dashboard-sign-in'

export function DashboardSignInBody({ title, description, children }: DashboardSignInBodyProps) {
  return (
    <div className="w-full max-w-[360px]">
      <h1 className="text-2xl font-semibold tracking-[-0.02em]">{title}</h1>
      <p className="text-muted-foreground mt-2 text-sm">{description}</p>
      <div className="mt-8 flex flex-col gap-4">{children}</div>
    </div>
  )
}
