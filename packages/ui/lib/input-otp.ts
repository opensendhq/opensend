export const digitsOnly = (text: string) => text.replace(/\D/g, '')

export const isOtpComplete = (value: string, maxLength: number) =>
  value.length === maxLength && !value.includes(' ')

export const withDigitsFrom = (value: string, from: number, digits: string, maxLength: number) => {
  const slots = value.padEnd(maxLength, ' ').slice(0, maxLength).split('')
  for (let offset = 0; offset < digits.length && from + offset < maxLength; offset++) {
    slots[from + offset] = digits[offset]!
  }
  return slots.join('').trimEnd()
}
