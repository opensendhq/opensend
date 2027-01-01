import {
  HTML_CHECKER_PLACES_SHOWN,
  HTML_CHECKER_PLACE_CLASS,
} from '@/constants/site-tool-html-email-checker'
import { htmlCheckerPlaceLabels } from '@/lib/html-checker'
import { emailNumber } from '@/lib/html-email-size'
import type { HtmlCheckerPlacesProps } from '@/types/interfaces/site-tool-html-email-checker'
import { m } from '@repo/messages/paraglide/messages'
import { useState } from 'react'

export function HtmlEmailCheckerPlaces({ places, onShow }: HtmlCheckerPlacesProps) {
  const [open, setOpen] = useState(false)
  const labels = htmlCheckerPlaceLabels(places)
  const shown = open ? places : places.slice(0, HTML_CHECKER_PLACES_SHOWN)
  const left = places.length - shown.length

  return (
    <div className="flex flex-wrap gap-1.5">
      {shown.map((place, index) => (
        <button
          key={place.from}
          type="button"
          onClick={() => onShow(place)}
          aria-label={m['site.tools.htmlEmailChecker.showPlace']({
            line: place.line,
            column: place.column,
          })}
          className={HTML_CHECKER_PLACE_CLASS}
        >
          {labels[index]}
        </button>
      ))}
      {left > 0 ? (
        <button type="button" onClick={() => setOpen(true)} className={HTML_CHECKER_PLACE_CLASS}>
          {m['site.tools.htmlEmailChecker.morePlaces']({ count: emailNumber(left) })}
        </button>
      ) : null}
    </div>
  )
}
