export const EMAIL_ADDRESS_MAX: number = 254

export const EMAIL_ADDRESS_TAG: string = '+'

export const EMAIL_ADDRESS_LONG: string = `An address has at most ${EMAIL_ADDRESS_MAX} characters.`

export const EMAIL_ADDRESS_SHAPE: RegExp =
  /^(?:[A-Za-z0-9_'+-]+\.)*[A-Za-z0-9_'+-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/
