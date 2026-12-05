import {
  DIALOG_MAX_HEIGHT_CLASS,
  DIALOG_OUTER_BOX_UTILITY_PATTERN,
  FRAME_RADIUS,
} from '#ui/constants/ui'
import { WHITESPACE_RUN } from '#ui/constants/lib'
import { cn } from '#ui/lib/utils'

export const layerFor = (depth: number) => ({
  overlay: 99 + depth * 10,
  content: 100 + depth * 10,
})

export const utilityOf = (token: string) => {
  let depth = 0
  let start = 0
  for (let index = 0; index < token.length; index++) {
    const char = token[index]
    if (char === '[' || char === '(') depth++
    else if (char === ']' || char === ')') depth--
    else if (char === ':' && depth === 0) start = index + 1
  }
  return token.slice(start).replace(/^!|!$/g, '')
}

export const isBoxUtility = (token: string) => {
  const utility = utilityOf(token)
  const variants = token.slice(0, token.length - utility.length)
  return !variants.includes('[') && DIALOG_OUTER_BOX_UTILITY_PATTERN.test(utility)
}

export const splitFramedClassName = (className = '') => {
  const tokens = className.split(WHITESPACE_RUN).filter(Boolean)
  return {
    box: tokens.filter(isBoxUtility).join(' '),
    panel: tokens.filter((token) => !isBoxUtility(token)).join(' '),
  }
}

export const dialogContentClass = (
  framed: boolean,
  stoodDown: boolean,
  box: string,
  className: string | undefined,
) =>
  cn(
    'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 duration-200',
    'outline-none focus:outline-none focus-visible:outline-none',
    stoodDown && 'invisible',

    framed ? `flex ${DIALOG_MAX_HEIGHT_CLASS} flex-col` : '',
    'data-[state=open]:animate-in data-[state=closed]:animate-out',
    'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
    'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',

    'w-[calc(100%-2rem)] max-w-[500px]',
    !framed ? 'rounded-xl border p-6' : '',
    framed ? box : className,
    framed ? FRAME_RADIUS : '',
  )
