import { SiteSnippet } from '@/components/site/site-snippet'
import { DOCS_BASH } from '@/constants/docs'
import { HOMEPAGE_INSTALL_SNIPPET_CLASS, homepageInstallFile } from '@/constants/homepage-install'
import type { HomepageInstallRecipeProps } from '@/types/interfaces/homepage-install'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'

export function HomepageInstallRecipe({ recipe }: HomepageInstallRecipeProps) {
  return (
    <div aria-live="polite" className="flex min-w-0 flex-1 flex-col">
      <div className="grid gap-1.5 px-5 py-4">
        <h3 className="text-foreground text-[15px] font-medium leading-6">{recipe.title()}</h3>
        <p className="text-muted-foreground text-[13px] leading-5">{recipe.line()}</p>
        {recipe.note ? (
          <p className="text-muted-foreground text-[13px] leading-5">{recipe.note()}</p>
        ) : null}
      </div>
      {recipe.commands.map((command) => (
        <SiteSnippet
          key={command.id}
          code={command.code}
          language={DOCS_BASH}
          caption={command.caption()}
          copyLabel={m['site.selfHost.heroCopy']()}
          className={HOMEPAGE_INSTALL_SNIPPET_CLASS}
        />
      ))}
      <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 border-t px-5 py-3.5">
        {recipe.file ? (
          <MoreLink to={homepageInstallFile(recipe.file)} external>
            {m['homepage.install.file']({ file: recipe.file })}
          </MoreLink>
        ) : null}
        <MoreLink to={recipe.guide}>{m['site.selfHost.installGuide']()}</MoreLink>
        <MoreLink to={APP_PATHS.SELF_HOST} className="sm:ml-auto">
          {m['homepage.install.more']()}
        </MoreLink>
      </div>
    </div>
  )
}
