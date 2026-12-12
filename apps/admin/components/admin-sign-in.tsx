import { AdminOutOfReach } from '@/components/admin-out-of-reach'
import { AdminSignInCode } from '@/components/admin-sign-in-code'
import { AdminSignInEmail } from '@/components/admin-sign-in-email'
import { ADMIN_SIGN_IN_STEPS } from '@/constants/admin'
import { useAdminSignIn } from '@/hooks/use-admin-sign-in'
import { Warning } from '@phosphor-icons/react'
import { DashboardSignInFrame } from '@repo/app/components/dashboard/dashboard-sign-in-frame'
import { m } from '@repo/messages/paraglide/messages'
import { Notice } from '@repo/ui/components/notice'
import { Spinner } from '@repo/ui/components/spinner'

export function AdminSignIn() {
  const state = useAdminSignIn()
  const coding = state.step === ADMIN_SIGN_IN_STEPS.CODE

  if (state.unreachable) return <AdminOutOfReach message={state.unreachable} onRetry={state.retry} />

  if (state.checking) {
    return (
      <DashboardSignInFrame
        title={m['admin.signIn.checkingTitle']()}
        description={m['admin.signIn.checkingDescription']()}
      >
        <Spinner />
      </DashboardSignInFrame>
    )
  }

  return (
    <DashboardSignInFrame
      back={
        coding ? { label: m['admin.signIn.anotherAddress'](), onClick: state.startAgain } : undefined
      }
      title={coding ? m['admin.signIn.codeHeading']() : m['admin.signIn.heading']()}
      description={
        coding
          ? m['admin.signIn.codeSent']({ email: state.address })
          : m['admin.signIn.description']()
      }
    >
      <div role="alert" className="flex flex-col gap-2 empty:hidden">
        {state.options.signIn ? null : (
          <Notice tone="warn" icon={Warning}>
            {m['admin.signIn.off']()}
          </Notice>
        )}
        {state.fault ? (
          <Notice tone="bad" icon={Warning}>
            {state.fault}
          </Notice>
        ) : null}
      </div>
      {coding ? <AdminSignInCode state={state} /> : <AdminSignInEmail state={state} />}
    </DashboardSignInFrame>
  )
}
