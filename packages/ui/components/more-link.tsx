import type { MoreLinkProps } from '#ui/types/interfaces/ui'
import { cva } from 'class-variance-authority'
import { MORE_LINK_TONES } from '#ui/constants/ui'
import { ArrowRight, ArrowUpRight } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { cn } from '#ui/lib/utils'

const moreLinkVariants = cva(
  'group touch-target inline-flex items-center gap-2 text-support transition-hover [--touch-reach-y:0.75rem]',
  {
    variants: {
      tone: {
        default: 'text-muted-foreground hover:text-foreground',
        paper: 'text-black/55 hover:text-black',
      },
    },
    defaultVariants: {
      tone: MORE_LINK_TONES.DEFAULT,
    },
  },
)

export function MoreLink({
  to,
  children,
  tone,
  external = false,
  label,
  className,
}: MoreLinkProps) {
  return (
    <Link
      to={to}
      aria-label={label}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      className={cn(moreLinkVariants({ tone }), className)}
    >
      {children}
      {external ? (
        <ArrowUpRight className="size-3.5 shrink-0" />
      ) : (
        <ArrowRight className="size-3.5 shrink-0 transition-hover motion-safe:group-hover:translate-x-0.5" />
      )}
    </Link>
  )
}
