import { BRAND_EVEN_ODD_CLASS, BRAND_MARK_CLASS, BRAND_VIEW_BOX } from '#ui/constants/docs'
import { cn } from '#ui/lib/utils'
import type { BrandLayer, BrandMarkProps } from '#ui/types/interfaces/docs'
import { useId } from 'react'

const fillOf = (scope: string, layer: BrandLayer): string | undefined =>
  layer.glow ? `url(#${scope}${layer.glow.id})` : layer.hex

export function BrandMark({ brand, className, mono = false }: BrandMarkProps) {
  const scope = useId()
  const layers = mono ? undefined : brand.layers
  const tinted = !mono && !layers

  return (
    <svg
      viewBox={brand.viewBox ?? BRAND_VIEW_BOX}
      role="img"
      aria-hidden
      style={tinted ? { color: brand.hex } : undefined}
      className={cn(
        BRAND_MARK_CLASS,
        'fill-current',
        tinted && brand.dim ? 'dark:text-current!' : null,
        layers ? 'text-foreground!' : null,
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
            <path
              key={layer.id}
              d={layer.path}
              fill={fillOf(scope, layer)}
              className={layer.evenOdd ? BRAND_EVEN_ODD_CLASS : undefined}
            />
          ))}
        </>
      ) : (
        <path
          d={brand.path}
          stroke={brand.stroke ? 'currentColor' : undefined}
          strokeWidth={brand.stroke}
          className={brand.evenOdd ? BRAND_EVEN_ODD_CLASS : undefined}
        />
      )}
    </svg>
  )
}
