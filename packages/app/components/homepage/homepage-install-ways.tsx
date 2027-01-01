import { HomepageInstallRecipe } from '@/components/homepage/homepage-install-recipe'
import { HOMEPAGE_INSTALL_DEFAULT_WAY, HOMEPAGE_INSTALL_WAYS } from '@/constants/homepage-install'
import { m } from '@repo/messages/paraglide/messages'
import { FigureTabs } from '@repo/ui/components/figure-tabs'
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
            label: way.name(),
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
