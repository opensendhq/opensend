import { HomepageInstallRecipe } from '@/components/homepage/homepage-install-recipe'
import { HOMEPAGE_INSTALL_DEFAULT_WAY, HOMEPAGE_INSTALL_WAYS } from '@/constants/homepage-install'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { FigureTabs } from '@repo/ui/components/figure-tabs'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { useState } from 'react'

export function HomepageInstallWays() {
  const [chosen, setChosen] = useState(HOMEPAGE_INSTALL_DEFAULT_WAY)
  const recipe = HOMEPAGE_INSTALL_WAYS.find((way) => way.id === chosen)?.recipe

  return (
    <div className="flex min-h-0 flex-1 overflow-y-auto max-sm:flex-col">
      <div className="bg-background shrink-0 border-b sm:w-48 sm:border-b-0 sm:border-r">
        <FigureTabs
          rail
          items={HOMEPAGE_INSTALL_WAYS.map((way) => ({
            value: way.id,
            icon: way.icon,
            disabled: !way.recipe,
            label: way.recipe ? (
              way.name()
            ) : (
              <span className="flex items-center gap-2">
                {way.name()}
                <Badge variant={TIMELINE_TONES.NEUTRAL}>{m['homepage.menu.soon']()}</Badge>
              </span>
            ),
          }))}
          value={chosen}
          onValueChange={setChosen}
          aria-label={m['homepage.install.ways']()}
          className="sm:shadow-[0_1px_0_0_var(--border)]"
        />
      </div>
      {recipe ? <HomepageInstallRecipe recipe={recipe} /> : null}
    </div>
  )
}
