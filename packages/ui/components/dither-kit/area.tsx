import type { AreaProps } from '#ui/types/types/dither-kit'
import { SERIES_KINDS } from '#ui/constants/dither-kit'
import { CartesianSeries } from '#ui/components/dither-kit/area/cartesian-series'

export function Area(props: AreaProps) {
  return <CartesianSeries part="Area" kind={SERIES_KINDS.AREA} {...props} />
}
