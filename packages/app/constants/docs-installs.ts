import {
  DOCS_BASH,
  DOCS_DOTNET,
  DOCS_GO,
  DOCS_JAVA,
  DOCS_LARAVEL,
  DOCS_PACKAGE,
  DOCS_PHP,
  DOCS_PYTHON,
  DOCS_RUBY,
  DOCS_RUST,
  DOCS_XML,
  docsCode,
  docsNote,
  docsText,
} from '@/constants/docs'
import { siteNpmRelease } from '@/constants/site-changelog-npm'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import type { DocsBlock } from '@/types/types/docs'
import type { SiteChangelogTrack } from '@/types/types/site-changelog'
import {
  PRODUCT_MAVEN_ARTIFACT,
  PRODUCT_MAVEN_GROUP,
  PRODUCT_SLUG,
} from '@repo/api/constants/product-config'
import { SDK_JAVA_MANIFEST } from '@repo/api/constants/sdk-java'

export const docsReleased = (track: SiteChangelogTrack, coming: string): string =>
  siteNpmRelease(track)?.version ?? coming

export const docsSdkInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.SDK)
    ? [
        docsCode(DOCS_BASH, `npm install ${DOCS_PACKAGE}`),
        docsText(
          `\`bun add ${DOCS_PACKAGE}\`, \`pnpm add ${DOCS_PACKAGE}\` and \`deno add npm:${DOCS_PACKAGE}\` work the same way. The npm package called just \`${PRODUCT_SLUG}\` belongs to a different project.`,
        ),
      ]
    : [
        docsNote(
          `The package is not on npm yet. It will install as \`${DOCS_PACKAGE}\`, and <changelogSdk>its changelog</changelogSdk> says when it is out.`,
        ),
      ]

export const docsPythonInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.PYTHON)
    ? [
        docsCode(DOCS_BASH, `pip install ${DOCS_PYTHON.package}`),
        docsText(
          `\`uv add ${DOCS_PYTHON.package}\` and \`poetry add ${DOCS_PYTHON.package}\` work the same way. The package called just \`${PRODUCT_SLUG}\` on PyPI belongs to a different project.`,
        ),
      ]
    : [
        docsNote(
          `The Python package is not on PyPI yet. It will install as \`${DOCS_PYTHON.package}\`, and <changelogPython>its changelog</changelogPython> says when it is out.`,
        ),
      ]

export const docsRubyInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.RUBY)
    ? [
        docsCode(DOCS_BASH, `gem install ${DOCS_RUBY.package}`),
        docsText(
          `Or add \`gem "${DOCS_RUBY.package}"\` to your Gemfile and run \`bundle install\`. The gem called just \`${PRODUCT_SLUG}\` belongs to a different project.`,
        ),
      ]
    : [
        docsNote(
          `The Ruby gem is not on RubyGems yet. It will install as \`${DOCS_RUBY.package}\`, and <changelogRuby>its changelog</changelogRuby> says when it is out.`,
        ),
      ]

export const docsGoInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.GO)
    ? [
        docsCode(DOCS_BASH, `go get ${DOCS_GO.package}`),
        docsText(`The package is \`${DOCS_GO.module}\`, and its import path \`${DOCS_GO.package}\`.`),
      ]
    : [
        docsNote(
          `The Go module is not published yet. It will install with \`go get ${DOCS_GO.package}\`, and <changelogGo>its changelog</changelogGo> says when it is out.`,
        ),
      ]

export const docsPhpInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.PHP)
    ? [
        docsCode(DOCS_BASH, `composer require ${DOCS_PHP.package}`),
        docsText(
          "Laravel, Symfony and any project that loads Composer's autoloader find it by themselves.",
        ),
      ]
    : [
        docsNote(
          `The PHP package is not on Packagist yet. It will install as \`${DOCS_PHP.package}\`, and <changelogPhp>its changelog</changelogPhp> says when it is out.`,
        ),
      ]

export const docsJavaInstall = (): DocsBlock[] => {
  const release = siteNpmRelease(SITE_CHANGELOG_TRACKS.JAVA)

  return release
    ? [
        docsCode(
          DOCS_XML,
          [
            '<dependency>',
            `    <groupId>${PRODUCT_MAVEN_GROUP}</groupId>`,
            `    <artifactId>${PRODUCT_MAVEN_ARTIFACT}</artifactId>`,
            `    <version>${release.version}</version>`,
            '</dependency>',
          ].join('\n'),
          SDK_JAVA_MANIFEST,
        ),
        docsText(
          `With Gradle it is \`implementation("${DOCS_JAVA.package}:${release.version}")\`.`,
        ),
      ]
    : [
        docsNote(
          `The Java SDK is not on Maven Central yet. It will install as \`${DOCS_JAVA.package}\`, and <changelogJava>its changelog</changelogJava> says when it is out.`,
        ),
      ]
}

export const docsDotnetInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.DOTNET)
    ? [docsCode(DOCS_BASH, `dotnet add package ${DOCS_DOTNET.package}`)]
    : [
        docsNote(
          `The .NET SDK is not on NuGet yet. It will install as \`${DOCS_DOTNET.package}\`, and <changelogDotnet>its changelog</changelogDotnet> says when it is out.`,
        ),
      ]

export const docsRustInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.RUST)
    ? [docsCode(DOCS_BASH, `cargo add ${DOCS_RUST.package}`)]
    : [
        docsNote(
          `The Rust SDK is not on crates.io yet. It will install as \`${DOCS_RUST.package}\`, and <changelogRust>its changelog</changelogRust> says when it is out.`,
        ),
      ]

export const docsLaravelInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.LARAVEL)
    ? [docsCode(DOCS_BASH, `composer require ${DOCS_LARAVEL.package}`)]
    : [
        docsNote(
          `The Laravel package is not on Packagist yet. It will install as \`${DOCS_LARAVEL.package}\`, and <changelogLaravel>its changelog</changelogLaravel> says when it is out.`,
        ),
      ]
