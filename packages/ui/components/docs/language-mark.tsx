import { cn } from '#ui/lib/utils'
import { BRAND_VIEW_BOX, BRANDS, TILES } from '#ui/constants/docs'
import type { BrandLayer, LanguageMarkProps } from '#ui/types/interfaces/docs'
import { useId } from 'react'

const fillOf = (scope: string, layer: BrandLayer): string | undefined =>
  layer.glow ? `url(#${scope}${layer.glow.id})` : layer.hex

export function LanguageMark({ language, className, mono = false }: LanguageMarkProps) {
  const scope = useId()
  const key = language.toLowerCase()
  const logo = BRANDS[key]

  if (logo) {
    const layers = mono ? undefined : logo.layers
    const tinted = !mono && !layers

    return (
      <svg
        viewBox={logo.viewBox ?? BRAND_VIEW_BOX}
        role="img"
        aria-hidden
        style={tinted ? { color: logo.hex } : undefined}
        className={cn(
          'size-[14px] shrink-0 fill-current',
          tinted && logo.dim ? 'dark:text-current!' : null,
          className,
        )}
      >
        {layers ? (
          <>
            <defs>
              {layers.map((layer) =>
                layer.glow ? (
                  <radialGradient
                    key={layer.glow.id}
                    id={`${scope}${layer.glow.id}`}
                    cx="0"
                    cy="0"
                    r="1"
                    gradientUnits="userSpaceOnUse"
                    gradientTransform={layer.glow.transform}
                  >
                    {layer.glow.stops.map(([offset, opacity]) => (
                      <stop
                        key={offset}
                        offset={offset}
                        stopColor={layer.glow?.hex}
                        stopOpacity={opacity}
                      />
                    ))}
                  </radialGradient>
                ) : null,
              )}
            </defs>
            {layers.map((layer) => (
              <path key={layer.id} d={layer.path} fill={fillOf(scope, layer)} />
            ))}
          </>
        ) : (
          <path
            d={logo.path}
            stroke={logo.stroke ? 'currentColor' : undefined}
            strokeWidth={logo.stroke}
            className={logo.evenOdd ? '[fill-rule:evenodd]' : undefined}
          />
        )}
      </svg>
    )
  }

  const tile = TILES[key] ?? {
    short: language.slice(0, 2).toUpperCase(),
    className: 'bg-muted-foreground/20 text-foreground/70',
  }

  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex size-[15px] shrink-0 items-center justify-center rounded-[3px] font-mono text-[8.5px] font-bold leading-none tracking-tight',
        tile.className,
        className,
      )}
    >
      {tile.short}
    </span>
  )
}
