import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DESIGN_SYSTEM_TEXT_QUERY, DESIGN_SYSTEM_TEXT_SUBJECTS } from '@/constants/design-system-text'
import { textWords } from '@repo/api/text-match'
import { HighlightedText } from '@repo/ui/components/highlighted-text'
import { SearchField } from '@repo/ui/components/search-field'
import { useState } from 'react'

export function DesignSystemTextHighlight() {
  const [query, setQuery] = useState(DESIGN_SYSTEM_TEXT_QUERY)
  const terms = textWords(query)

  return (
    <DesignSystemExample
      title="Highlighted text"
      uses={['highlighted-text']}
      note="<HighlightedText text highlight> one term or a list"
      bodyClassName="grid items-start gap-6 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]"
    >
      <div className="grid gap-2">
        <SearchField
          value={query}
          onChange={setQuery}
          aria-label="Search the subjects"
          placeholder="Search the subjects"
          clearable
        />
        <p className="text-muted-foreground text-support leading-5">
          Each word is matched on its own. Case and accents do not matter, and a small typo still
          finds its word: try invoce or resume.
        </p>
      </div>
      <ul className="bg-background divide-y rounded-lg border">
        {DESIGN_SYSTEM_TEXT_SUBJECTS.map((subject) => (
          <li key={subject} className="truncate px-4 py-2.5 text-sm">
            <HighlightedText text={subject} highlight={terms} />
          </li>
        ))}
      </ul>
    </DesignSystemExample>
  )
}
