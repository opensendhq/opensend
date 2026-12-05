import * as React from 'react'
import { OtpContext } from '#ui/components/input-otp/otp-context'

export const useOtp = () => {
  const context = React.useContext(OtpContext)
  if (!context) throw new Error('InputOTPSlot must be rendered inside an InputOTP')
  return context
}
