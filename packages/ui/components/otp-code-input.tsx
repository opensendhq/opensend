import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '#ui/components/input-otp'
import { OTP_CODE_LENGTH, OTP_FIRST_GROUP_SLOTS, OTP_SECOND_GROUP_SLOTS } from '#ui/constants/ui'
import type { OtpCodeInputProps } from '#ui/types/interfaces/ui'

export function OtpCodeInput({
  value,
  onChange,
  onComplete,
  autoFocus,
  disabled,
  variant,
  label,
}: OtpCodeInputProps) {
  return (
    <InputOTP
      maxLength={OTP_CODE_LENGTH}
      value={value}
      onChange={onChange}
      onComplete={onComplete}
      autoFocus={autoFocus}
      disabled={disabled}
      variant={variant}
      label={label}
    >
      <InputOTPGroup>
        {OTP_FIRST_GROUP_SLOTS.map((slot) => (
          <InputOTPSlot key={slot} index={slot} />
        ))}
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        {OTP_SECOND_GROUP_SLOTS.map((slot) => (
          <InputOTPSlot key={slot} index={slot} />
        ))}
      </InputOTPGroup>
    </InputOTP>
  )
}
