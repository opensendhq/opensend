import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { APP_PATHS } from '#api/constants/app-paths'
import { fillPath } from '#api/constants/paths'
import {
  OPENSEND_KEY_ENV,
  OPENSEND_MS_PER_SECOND,
  OPENSEND_SIGNATURE_TOLERANCE_S,
  OPENSEND_TIMEOUT_MS,
  OPENSEND_URL_ENV,
} from '@open-send/sdk/constants/client'
import {
  PRODUCT_API_URL,
  PRODUCT_CLASS,
  PRODUCT_CRATE,
  PRODUCT_DOMAIN,
  PRODUCT_DOTNET_NAMESPACE,
  PRODUCT_GO_MODULE,
  PRODUCT_GO_PACKAGE,
  PRODUCT_GO_REPOSITORY,
  PRODUCT_JAVA_PACKAGE,
  PRODUCT_LARAVEL_NAMESPACE,
  PRODUCT_LARAVEL_PACKAGE,
  PRODUCT_LARAVEL_REPOSITORY,
  PRODUCT_LARAVEL_REPOSITORY_URL,
  PRODUCT_MAVEN_ARTIFACT,
  PRODUCT_MAVEN_GROUP,
  PRODUCT_MAVEN_PACKAGE,
  PRODUCT_NAME,
  PRODUCT_NUGET_PACKAGE,
  PRODUCT_PACKAGIST_PACKAGE,
  PRODUCT_PHP_NAMESPACE,
  PRODUCT_PHP_REPOSITORY,
  PRODUCT_PHP_REPOSITORY_URL,
  PRODUCT_PYPI_PACKAGE,
  PRODUCT_PYTHON_MODULE,
  PRODUCT_REPOSITORY_OWNER,
  PRODUCT_REPOSITORY_URL,
  PRODUCT_RUBY_GEM,
  PRODUCT_RUBY_REQUIRE,
  PRODUCT_SITE_URL,
  PRODUCT_SLUG,
} from '#api/constants/product-config'
import { DASHBOARD_DOCS_SNIPPET_FILES } from '#api/constants/dashboard-docs-world'
import { DASHBOARD_EMAIL_RESERVED_HEADERS } from '#api/constants/dashboard-emails'
import { DASHBOARD_WEBHOOK_SIGNATURE_HEADER } from '#api/constants/dashboard-webhooks'
import {
  SDK_DOTNET_BASE,
  SDK_DOTNET_BODY,
  SDK_DOTNET_CLIENT,
  SDK_DOTNET_ERROR,
  SDK_DOTNET_FILES,
  SDK_DOTNET_FLOOR,
  SDK_DOTNET_FRAMEWORK,
  SDK_DOTNET_MANIFEST,
  SDK_DOTNET_OPTIONS,
  SDK_DOTNET_ROOT,
  SDK_DOTNET_SOURCE,
  SDK_DOTNET_VERSION,
  SDK_DOTNET_WEBHOOK,
} from '#api/constants/sdk-dotnet'
import {
  SDK_RUST_CLIENT,
  SDK_RUST_DEPENDENCIES,
  SDK_RUST_EDITION,
  SDK_RUST_ERROR,
  SDK_RUST_FILES,
  SDK_RUST_FLOOR,
  SDK_RUST_MANIFEST,
  SDK_RUST_ROOT,
  SDK_RUST_SOURCE,
  SDK_RUST_VERSION,
  SDK_RUST_WEBHOOK,
} from '#api/constants/sdk-rust'
import {
  SDK_GO_CLIENT,
  SDK_GO_CONTEXT,
  SDK_GO_FILES,
  SDK_GO_FLOOR,
  SDK_GO_RESULT,
  SDK_GO_ROOT,
  SDK_GO_VERSION,
} from '#api/constants/sdk-go'
import {
  SDK_JAVA_BASE,
  SDK_JAVA_BODY,
  SDK_JAVA_CLIENT,
  SDK_JAVA_ERROR,
  SDK_JAVA_FILES,
  SDK_JAVA_FLOOR,
  SDK_JAVA_MANIFEST,
  SDK_JAVA_ROOT,
  SDK_JAVA_SENDER,
  SDK_JAVA_SOURCE,
  SDK_JAVA_VERSION,
  SDK_JAVA_WEBHOOK,
} from '#api/constants/sdk-java'
import { SDK_LANGUAGE_IDS, SDK_LICENSE_MIT_HEADING } from '#api/constants/sdk-languages'
import {
  SDK_LARAVEL_CONFIG,
  SDK_LARAVEL_CONFIG_TAG,
  SDK_LARAVEL_FRAMEWORKS,
  SDK_LARAVEL_MAILER,
  SDK_LARAVEL_MAILER_RANGE,
  SDK_LARAVEL_PROVIDER,
  SDK_LARAVEL_ROOT,
  SDK_LARAVEL_SDK_RANGE,
  SDK_LARAVEL_SECRET_ENV,
  SDK_LARAVEL_SNIPPETS,
  SDK_LARAVEL_SOURCE,
  SDK_LARAVEL_TRANSPORT,
  SDK_LARAVEL_VERSION,
  SDK_LARAVEL_WEBHOOK_PATH,
} from '#api/constants/sdk-laravel'
import {
  SDK_PHP_CLIENT,
  SDK_PHP_ERROR,
  SDK_PHP_FILES,
  SDK_PHP_FLOOR,
  SDK_PHP_MANIFEST,
  SDK_PHP_ROOT,
  SDK_PHP_SOURCE,
  SDK_PHP_VERSION,
} from '#api/constants/sdk-php'
import {
  dotnetCallName,
  dotnetExample,
  dotnetSignatureOf,
  dotnetString,
} from '#api/lib/sdk-languages/dotnet'
import {
  rustCallName,
  rustExample,
  rustGroupName,
  rustSignaturesOf,
  rustString,
} from '#api/lib/sdk-languages/rust'
import { goCallName, goExample, goName, goResourceName } from '#api/lib/sdk-languages/go'
import {
  javaCallName,
  javaExample,
  javaSignaturesOf,
  javaString,
} from '#api/lib/sdk-languages/java'
import {
  SDK_RUBY_FLOOR,
  SDK_RUBY_GEMSPEC,
  SDK_RUBY_PACKAGE_ROOT,
  SDK_RUBY_RESERVED,
  SDK_RUBY_ROOT,
  SDK_RUBY_VERSION,
} from '#api/constants/sdk-ruby'
import { rubyCallName, rubyExample, rubyString } from '#api/lib/sdk-languages/ruby'
import {
  SDK_PYTHON_FLOOR,
  SDK_PYTHON_PACKAGE_ROOT,
  SDK_PYTHON_ROOT,
  SDK_PYTHON_VERSION,
} from '#api/constants/sdk-python'
import { dashboardSdkMethods } from '#api/lib/dashboard/methods'
import { sdkLanguageFiles, sdkLanguages } from '#api/lib/sdk-languages/languages'
import { sdkModel } from '#api/lib/sdk-languages/model'
import { phpCallName, phpExample, phpString } from '#api/lib/sdk-languages/php'
import { pythonCallName, pythonExample } from '#api/lib/sdk-languages/python'

const REPOSITORY = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
const read = (path: string): string => readFileSync(join(REPOSITORY, path), 'utf8')

const mitLicence = (): string => {
  const whole = read('LICENSE')
  return whole.slice(whole.indexOf(SDK_LICENSE_MIT_HEADING)).trim()
}

describe('the SDKs in other languages', () => {
  test('every generated file is what the method list builds today', () => {
    const files = sdkLanguageFiles()
    expect(files.length).toBeGreaterThan(0)
    for (const file of files) {
      expect({ path: file.path, current: read(file.path) === file.content }).toEqual({
        path: file.path,
        current: true,
      })
    }
  })

  test('every language calls every method the TypeScript SDK calls, and no other', () => {
    const model = sdkModel()
    expect(model.methods.map((method) => method.name)).toEqual(dashboardSdkMethods().map((method) => method.name))
    expect(model.namespaces.flatMap((namespace) => namespace.methods)).toHaveLength(model.methods.length)
    for (const language of sdkLanguages()) {
      for (const method of model.methods) expect(language.example(method)).not.toBe('')
    }
  })

  test('every README names the calls that take an idempotency key, all of them and no other', () => {
    const keyed = sdkModel().methods.filter((method) => method.idempotent).map((method) => method.name.toLowerCase())
    const roots = [
      SDK_PYTHON_ROOT, SDK_RUBY_ROOT, SDK_GO_ROOT, SDK_PHP_ROOT, SDK_JAVA_ROOT, SDK_DOTNET_ROOT, SDK_RUST_ROOT,
      `packages/${PRODUCT_SLUG}/prebuild`,
    ]
    for (const root of roots) {
      const items = read(`${root}/README.md`).replace(/\n +/g, ' ').split('\n')
      const item = items.find((line) => line.includes('repeat with the same key')) ?? ''
      const calls = [...item.matchAll(/`(\w+)(?:\(\))?(?:\.|->)([a-z]+?)(?:_idempotent|Async)?`/gi)]
      expect({ root, calls: calls.map(([, group, call]) => `${group}.${call}`.toLowerCase()) }).toEqual({ root, calls: keyed })
    }
  })

  test('a method takes its id first exactly when its input needs a text id', () => {
    for (const method of sdkModel().methods) {
      expect({ name: method.name, idFirst: method.idFirst }).toEqual({
        name: method.name,
        idFirst: method.path.includes(':id'),
      })
    }
  })

  test('the Python calls keep the words of the method list, in the case Python writes', () => {
    const model = sdkModel()
    const named = (name: string) => model.methods.find((method) => method.name === name)!
    expect(pythonCallName(named('apiKeys.create'))).toBe('api_keys.create')
    expect(pythonCallName(named('contactProperties.list'))).toBe('contact_properties.list')
    expect(pythonExample(named('emails.get'))).toBe(`${PRODUCT_SLUG}.emails.get("em_02")`)
    expect(pythonExample(named('audiences.leave'))).toStartWith(`${PRODUCT_SLUG}.audiences.leave("aud_`)
    expect(pythonExample(named('workspace.get'))).toBe(`${PRODUCT_SLUG}.workspace.get()`)
  })

  test('the package and the gem are not named the slug, which another project holds on both registries', () => {
    expect(PRODUCT_PYPI_PACKAGE).toBe(`${PRODUCT_SLUG}-sdk`)
    expect(PRODUCT_RUBY_GEM).toBe(`${PRODUCT_SLUG}-sdk`)
    expect(PRODUCT_PYTHON_MODULE).toBe(PRODUCT_SLUG)
    expect(PRODUCT_RUBY_REQUIRE).toBe(PRODUCT_SLUG)
  })

  test('the Python package is named from the config, at the version and the Python its manifest names', () => {
    const manifest = read(`${SDK_PYTHON_ROOT}/pyproject.toml`)
    expect(manifest).toContain(`\nname = "${PRODUCT_PYPI_PACKAGE}"\n`)
    expect(manifest).toContain(`\nversion = "${SDK_PYTHON_VERSION}"\n`)
    expect(manifest).toContain(`\nrequires-python = ">=${SDK_PYTHON_FLOOR}"\n`)
    expect(manifest).toContain(`[tool.flit.module]\nname = "${PRODUCT_PYTHON_MODULE}"\n`)
    expect(manifest).toContain(`"${PRODUCT_SITE_URL}${fillPath(APP_PATHS.DOCS_TOPIC, { topic: 'sdk' })}"`)
    expect(SDK_PYTHON_PACKAGE_ROOT).toBe(`${SDK_PYTHON_ROOT}/src/${PRODUCT_PYTHON_MODULE}`)
    expect(read(`${SDK_PYTHON_PACKAGE_ROOT}/_errors.py`)).toContain(`class ${PRODUCT_CLASS}Error(Exception):`)
    const constants = read(`${SDK_PYTHON_PACKAGE_ROOT}/_constants.py`)
    expect(constants).toContain(`\nDEFAULT_URL = "${PRODUCT_API_URL}"\n`)
    expect(constants).toContain(`\nKEY_ENV = "${OPENSEND_KEY_ENV}"\n`)
    expect(constants).toContain(`\nURL_ENV = "${OPENSEND_URL_ENV}"\n`)
  })

  test('the Ruby calls keep the words of the method list in the case Ruby writes, and leave Ruby its own names', () => {
    const model = sdkModel()
    const named = (name: string) => model.methods.find((method) => method.name === name)!
    expect(rubyCallName(named('apiKeys.create'))).toBe('api_keys.create')
    expect(rubyCallName(named('contactProperties.list'))).toBe('contact_properties.list')
    expect(rubyCallName(named('emails.send'))).toBe('emails.send')
    expect(rubyCallName(named('runs.retry'))).toBe('runs.retry')
    expect(rubyCallName(named('metrics.inspect'))).toBe('metrics.inspect_')
    expect(rubyCallName(named('methods.list'))).toBe('methods_.list')
    for (const method of model.methods) {
      for (const word of rubyCallName(method).split('.')) {
        expect({ method: method.name, word, reserved: SDK_RUBY_RESERVED.includes(word) }).toEqual({
          method: method.name,
          word,
          reserved: false,
        })
      }
    }
    expect(rubyExample(named('emails.get'))).toBe(`${PRODUCT_SLUG}.emails.get("em_02")`)
    expect(rubyExample(named('workspace.get'))).toBe(`${PRODUCT_SLUG}.workspace.get`)
    expect(rubyExample(named('audiences.leave'))).toStartWith(`${PRODUCT_SLUG}.audiences.leave("aud_`)
    expect(rubyString('#{a} #@b #$c "d"')).toBe('"\\#{a} \\#@b \\#$c \\"d\\""')
  })

  test('the Ruby gem is named from the config, at the version and the Ruby its manifest names', () => {
    const manifest = read(`${SDK_RUBY_ROOT}/${SDK_RUBY_GEMSPEC}`)
    expect(SDK_RUBY_GEMSPEC).toBe(`${PRODUCT_RUBY_GEM}.gemspec`)
    expect(manifest).toContain(`\nrequire_relative "lib/${PRODUCT_RUBY_REQUIRE}/version"\n`)
    expect(manifest).toContain(`\n  spec.name = "${PRODUCT_RUBY_GEM}"\n`)
    expect(manifest).toContain(`\n  spec.version = ${PRODUCT_CLASS}::VERSION\n`)
    expect(manifest).toContain(`\n  spec.required_ruby_version = ">= ${SDK_RUBY_FLOOR}"\n`)
    expect(manifest).toContain(`\n  spec.homepage = "${PRODUCT_SITE_URL}"\n`)
    expect(manifest).toContain(`"${PRODUCT_SITE_URL}${fillPath(APP_PATHS.DOCS_TOPIC, { topic: 'sdk' })}"`)
    expect(manifest).toContain(
      `"${PRODUCT_SITE_URL}${fillPath(APP_PATHS.CHANGELOG_TRACK, { track: SDK_LANGUAGE_IDS.RUBY })}"`,
    )
    expect(SDK_RUBY_PACKAGE_ROOT).toBe(`${SDK_RUBY_ROOT}/lib/${PRODUCT_RUBY_REQUIRE}`)
    expect(read(`${SDK_RUBY_ROOT}/lib/${PRODUCT_RUBY_GEM}.rb`)).toContain(
      `\nrequire_relative "${PRODUCT_RUBY_REQUIRE}"\n`,
    )
    expect(read(`${SDK_RUBY_PACKAGE_ROOT}/version.rb`)).toContain(`\n  VERSION = "${SDK_RUBY_VERSION}"\n`)
    expect(read(`${SDK_RUBY_PACKAGE_ROOT}/error.rb`)).toContain(
      `\nmodule ${PRODUCT_CLASS}\n  class Error < StandardError\n`,
    )
    for (const file of ['client', 'webhooks']) {
      expect(read(`${SDK_RUBY_PACKAGE_ROOT}/${file}.rb`)).toContain(`\nmodule ${PRODUCT_CLASS}\n`)
    }
    const constants = read(`${SDK_RUBY_PACKAGE_ROOT}/constants.rb`)
    expect(constants).toContain(`\n  DEFAULT_URL = "${PRODUCT_API_URL}"\n`)
    expect(constants).toContain(`\n  KEY_ENV = "${OPENSEND_KEY_ENV}"\n`)
    expect(constants).toContain(`\n  URL_ENV = "${OPENSEND_URL_ENV}"\n`)
  })

  test('the Ruby gem carries the MIT licence of the product and opens its README with the mark', () => {
    expect(read(`${SDK_RUBY_ROOT}/LICENSE`).trim()).toBe(mitLicence())
    const readme = read(`${SDK_RUBY_ROOT}/README.md`)
    expect(readme.split('\n')[0]).toBe('<p align="center">')
    expect(readme).toContain(`<img src="${PRODUCT_SITE_URL}${APP_PATHS.FAVICON_VECTOR}" alt="${PRODUCT_NAME}" width="68">`)
    expect(readme.split('\n')).toContain(`# ${PRODUCT_RUBY_GEM}`)
    expect(readme).toContain(`gem install ${PRODUCT_RUBY_GEM}`)
    expect(readme).toContain(`gem "${PRODUCT_RUBY_GEM}"`)
    expect(readme).toContain(`require "${PRODUCT_RUBY_REQUIRE}"`)
    expect(readme).toContain(`Ruby ${SDK_RUBY_FLOOR} or newer`)
    expect(readme.includes('—')).toBe(false)
  })

  test('the Go calls keep the words of the method list, in the case Go exports them', () => {
    const model = sdkModel()
    const named = (name: string) => model.methods.find((method) => method.name === name)!
    const call = `${SDK_GO_RESULT}, err := ${SDK_GO_CLIENT}`
    expect(goResourceName('apiKeys')).toBe('APIKeys')
    expect(goResourceName('contactProperties')).toBe('ContactProperties')
    expect(goResourceName('timeout')).toBe('TimeoutResource')
    expect(goCallName('send')).toBe('Send')
    expect(goCallName('string')).toBe('StringCall')
    expect(['emailId', 'ids', 'html', 'replyTo', 'utf8', '2xl', 'x-entity-ref'].map(goName)).toEqual([
      'EmailID',
      'IDs',
      'HTML',
      'ReplyTo',
      'UTF8',
      'X2xl',
      'XEntityRef',
    ])
    expect(goExample(named('emails.get'))).toBe(`${call}.Emails.Get(${SDK_GO_CONTEXT}, "em_02")`)
    expect(goExample(named('workspace.get'))).toBe(`${call}.Workspace.Get(${SDK_GO_CONTEXT})`)
    expect(goExample(named('audiences.leave'))).toStartWith(`${call}.Audiences.Leave(${SDK_GO_CONTEXT}, "aud_`)
    expect(goExample(named('emails.send'))).toStartWith(
      `${call}.Emails.Send(${SDK_GO_CONTEXT}, &${PRODUCT_GO_PACKAGE}.EmailsSendInput{\n`,
    )
  })

  test('the Go module is named from the config, at the Go its module file names', () => {
    expect(PRODUCT_GO_MODULE).toBe(`github.com/${PRODUCT_REPOSITORY_OWNER}/${PRODUCT_GO_REPOSITORY}`)
    expect(PRODUCT_GO_REPOSITORY).toBe(`${PRODUCT_SLUG}-go`)
    expect(read(`${SDK_GO_ROOT}/${SDK_GO_FILES.MODULE}`)).toBe(`module ${PRODUCT_GO_MODULE}\n\ngo ${SDK_GO_FLOOR}\n`)
    const constants = read(`${SDK_GO_ROOT}/${SDK_GO_FILES.CONSTANTS}`)
    expect(constants).toMatch(new RegExp(`\\n\\tVersion +=\\s"${SDK_GO_VERSION}"\\n`))
    expect(constants).toMatch(new RegExp(`\\n\\tdefaultBaseURL +=\\s"${PRODUCT_API_URL}"\\n`))
    expect(constants).toMatch(new RegExp(`\\n\\tapiKeyEnv +=\\s"${OPENSEND_KEY_ENV}"\\n`))
    expect(constants).toMatch(new RegExp(`\\n\\tbaseURLEnv +=\\s"${OPENSEND_URL_ENV}"\\n`))
    const generated = Object.values(SDK_GO_FILES)
    const sources = readdirSync(join(REPOSITORY, SDK_GO_ROOT)).filter(
      (file) => file.endsWith('.go') && !generated.includes(file),
    )
    expect(sources.length).toBeGreaterThan(10)
    for (const file of sources) {
      const text = read(`${SDK_GO_ROOT}/${file}`)
      const clause = `package ${PRODUCT_GO_PACKAGE}\n`
      expect({ file, clause: text.startsWith(clause) || text.includes(`\n\n${clause}`) }).toEqual({ file, clause: true })
    }
    const importers = [
      `${SDK_GO_ROOT}/testdata/e2e/main.go`,
      ...Object.values(DASHBOARD_DOCS_SNIPPET_FILES)
        .filter((file) => file.endsWith('.go'))
        .map((file) => `apps/api/test/docs/${file}`),
    ]
    expect(importers).toHaveLength(7)
    for (const file of importers) expect({ file, imports: read(file).includes(`\t"${PRODUCT_GO_MODULE}"\n`) }).toEqual({ file, imports: true })
  })

  test('the Go module carries the MIT licence of the product and opens its README with the mark', () => {
    expect(read(`${SDK_GO_ROOT}/LICENSE`).trim()).toBe(mitLicence())
    const readme = read(`${SDK_GO_ROOT}/README.md`)
    expect(readme.split('\n')[0]).toBe('<p align="center">')
    expect(readme).toContain(`<img src="${PRODUCT_SITE_URL}${APP_PATHS.FAVICON_VECTOR}" alt="${PRODUCT_NAME}" width="68">`)
    expect(readme.split('\n')).toContain(`# ${PRODUCT_GO_REPOSITORY}`)
    expect(readme).toContain(`go get ${PRODUCT_GO_MODULE}`)
    expect(readme).toContain(`Go ${SDK_GO_FLOOR} or newer`)
    expect(readme).toContain(`${PRODUCT_SITE_URL}${fillPath(APP_PATHS.CHANGELOG_TRACK, { track: SDK_LANGUAGE_IDS.GO })}`)
    expect(readme.includes('—')).toBe(false)
  })

  test('the Python package carries the MIT licence of the product and opens its README with the mark', () => {
    expect(read(`${SDK_PYTHON_ROOT}/LICENSE`).trim()).toBe(mitLicence())
    const readme = read(`${SDK_PYTHON_ROOT}/README.md`)
    expect(readme.split('\n')[0]).toBe('<p align="center">')
    expect(readme).toContain(`<img src="${PRODUCT_SITE_URL}${APP_PATHS.FAVICON_VECTOR}" alt="${PRODUCT_NAME}" width="68">`)
    expect(readme.split('\n')).toContain(`# ${PRODUCT_PYPI_PACKAGE}`)
    expect(readme).toContain(`pip install ${PRODUCT_PYPI_PACKAGE}`)
    expect(readme).toContain(`from ${PRODUCT_PYTHON_MODULE} import ${PRODUCT_CLASS}`)
    expect(readme.includes('—')).toBe(false)
  })

  test('the PHP calls keep the words of the method list as they are', () => {
    const model = sdkModel()
    const named = (name: string) => model.methods.find((method) => method.name === name)!
    expect(phpCallName(named('apiKeys.create'))).toBe('apiKeys->create')
    expect(phpCallName(named('contactProperties.list'))).toBe('contactProperties->list')
    expect(phpExample(named('emails.get'))).toBe(`$${PRODUCT_SLUG}->emails->get('em_02')`)
    expect(phpExample(named('workspace.get'))).toBe(`$${PRODUCT_SLUG}->workspace->get()`)
    expect(phpExample(named('audiences.leave'))).toStartWith(`$${PRODUCT_SLUG}->audiences->leave('aud_`)
    expect(phpExample(named('emails.send'))).toStartWith(`$${PRODUCT_SLUG}->emails->send([\n    'from' => `)
    expect(phpString("it's a \\ path")).toBe("'it\\'s a \\\\ path'")
    expect(phpString('a $b "c"')).toBe(`'a $b "c"'`)
    expect(phpString('line\nbreak $x "q" \b')).toBe('"line\\nbreak \\$x \\"q\\" \\u{8}"')
  })

  test('the PHP package is named from the config, at the PHP its manifest names', () => {
    const manifest = JSON.parse(read(`${SDK_PHP_ROOT}/${SDK_PHP_MANIFEST}`))
    expect(PRODUCT_PACKAGIST_PACKAGE).toBe(`${PRODUCT_SLUG}/sdk`)
    expect(PRODUCT_PHP_REPOSITORY).toBe(`${PRODUCT_SLUG}-php`)
    expect(PRODUCT_PHP_REPOSITORY_URL).toBe(`https://github.com/${PRODUCT_REPOSITORY_OWNER}/${PRODUCT_PHP_REPOSITORY}`)
    expect(manifest.name).toBe(PRODUCT_PACKAGIST_PACKAGE)
    expect(manifest.license).toBe('MIT')
    expect(manifest.require).toEqual({ php: `>=${SDK_PHP_FLOOR}`, 'ext-curl': '*', 'ext-json': '*' })
    expect(manifest.autoload).toEqual({ 'psr-4': { [`${PRODUCT_PHP_NAMESPACE}\\`]: 'src/' } })
    expect(manifest.homepage).toBe(PRODUCT_SITE_URL)
    expect(manifest.support.docs).toBe(`${PRODUCT_SITE_URL}${fillPath(APP_PATHS.DOCS_TOPIC, { topic: 'sdk' })}`)
    expect(manifest.support.source).toBe(PRODUCT_PHP_REPOSITORY_URL)
    expect('version' in manifest).toBe(false)
    const constants = read(`${SDK_PHP_SOURCE}/${SDK_PHP_FILES.CONSTANTS}.php`)
    expect(constants).toContain(`\n    public const VERSION = '${SDK_PHP_VERSION}';\n`)
    expect(constants).toContain(`\n    public const DEFAULT_URL = '${PRODUCT_API_URL}';\n`)
    expect(constants).toContain(`\n    public const KEY_ENV = '${OPENSEND_KEY_ENV}';\n`)
    expect(constants).toContain(`\n    public const URL_ENV = '${OPENSEND_URL_ENV}';\n`)
    const generated = new Set(sdkLanguageFiles().map((file) => file.path))
    const sources = readdirSync(join(REPOSITORY, SDK_PHP_SOURCE)).filter(
      (file) => file.endsWith('.php') && !generated.has(`${SDK_PHP_SOURCE}/${file}`),
    )
    expect(sources.sort()).toEqual([
      `${SDK_PHP_CLIENT}.php`,
      'Connections.php',
      `${SDK_PHP_ERROR}.php`,
      'ResourceGroup.php',
      'Webhook.php',
    ])
    for (const file of sources) {
      const text = read(`${SDK_PHP_SOURCE}/${file}`)
      expect({ file, named: text.includes(`\nnamespace ${PRODUCT_PHP_NAMESPACE};\n`) }).toEqual({ file, named: true })
    }
    expect(read(`${SDK_PHP_SOURCE}/${SDK_PHP_ERROR}.php`)).toContain(`\nfinal class ${SDK_PHP_ERROR} extends Exception\n`)
    const snippets = Object.values(DASHBOARD_DOCS_SNIPPET_FILES).filter((file) => file.startsWith('php-'))
    expect(snippets).toHaveLength(6)
    for (const file of snippets) {
      expect({ file, named: read(`apps/api/test/docs/${file}`).includes(`${PRODUCT_PHP_NAMESPACE}\\`) }).toEqual({
        file,
        named: true,
      })
    }
  })

  test('the PHP package carries the MIT licence of the product and opens its README with the mark', () => {
    expect(read(`${SDK_PHP_ROOT}/LICENSE`).trim()).toBe(mitLicence())
    const readme = read(`${SDK_PHP_ROOT}/README.md`)
    expect(readme.split('\n')[0]).toBe('<p align="center">')
    expect(readme).toContain(`<img src="${PRODUCT_SITE_URL}${APP_PATHS.FAVICON_VECTOR}" alt="${PRODUCT_NAME}" width="68">`)
    expect(readme.split('\n')).toContain(`# ${PRODUCT_PACKAGIST_PACKAGE}`)
    expect(readme).toContain(`composer require ${PRODUCT_PACKAGIST_PACKAGE}`)
    expect(readme).toContain(`new ${PRODUCT_PHP_NAMESPACE}\\${SDK_PHP_CLIENT}(`)
    expect(readme).toContain(`PHP ${SDK_PHP_FLOOR} or newer`)
    expect(readme).toContain(`${PRODUCT_SITE_URL}${fillPath(APP_PATHS.CHANGELOG_TRACK, { track: SDK_LANGUAGE_IDS.PHP })}`)
    expect(readme.includes('—')).toBe(false)
  })

  test('the Java calls keep the words of the method list as they are', () => {
    const model = sdkModel()
    const named = (name: string) => model.methods.find((method) => method.name === name)!
    expect(javaCallName(named('apiKeys.create'))).toBe('apiKeys().create')
    expect(javaCallName(named('contactProperties.list'))).toBe('contactProperties().list')
    expect(javaExample(named('emails.get'))).toBe(`${PRODUCT_SLUG}.emails().get("em_02")`)
    expect(javaExample(named('workspace.get'))).toBe(`${PRODUCT_SLUG}.workspace().get()`)
    expect(javaExample(named('audiences.leave'))).toStartWith(`${PRODUCT_SLUG}.audiences().leave("aud_`)
    expect(javaExample(named('emails.send'))).toStartWith(
      `${PRODUCT_SLUG}.emails().send(${SDK_JAVA_BODY}.of(\n    "from", `,
    )
    expect(javaString('a "quoted" \\ path\n')).toBe('"a \\"quoted\\" \\\\ path\\n"')
    const taken = (name: string) =>
      javaSignaturesOf(named(name)).map((signature) => signature.params.join(', '))
    expect(taken('emails.send')).toEqual([
      'Map<String, Object> input',
      'Map<String, Object> input, String idempotencyKey',
    ])
    expect(taken('emails.list')).toEqual(['', 'Map<String, Object> input'])
    expect(taken('emails.get')).toEqual(['String id'])
    expect(taken('runs.get')).toEqual(['String id, Map<String, Object> input'])
    expect(taken('account.get')).toEqual([''])
  })

  test('the Java package is named from the config, at the Java its manifest names', () => {
    const manifest = read(`${SDK_JAVA_ROOT}/${SDK_JAVA_MANIFEST}`)
    const valueOf = (tag: string): string =>
      new RegExp(`<${tag}>([^<]*)</${tag}>`).exec(manifest)?.[1] ?? ''
    expect(PRODUCT_MAVEN_GROUP).toBe(PRODUCT_DOMAIN.split('.').reverse().join('.'))
    expect(PRODUCT_MAVEN_PACKAGE).toBe(`${PRODUCT_MAVEN_GROUP}:${PRODUCT_SLUG}`)
    expect(PRODUCT_JAVA_PACKAGE).toBe(PRODUCT_MAVEN_GROUP)
    expect([valueOf('groupId'), valueOf('artifactId'), valueOf('version')]).toEqual([
      PRODUCT_MAVEN_GROUP,
      PRODUCT_MAVEN_ARTIFACT,
      SDK_JAVA_VERSION,
    ])
    expect(valueOf('maven.compiler.release')).toBe(SDK_JAVA_FLOOR)
    expect(valueOf('name')).toBe(PRODUCT_NAME)
    expect(valueOf('url')).toBe(`${PRODUCT_SITE_URL}${fillPath(APP_PATHS.DOCS_TOPIC, { topic: 'sdk' })}`)
    expect(manifest).toContain(`<Automatic-Module-Name>${PRODUCT_JAVA_PACKAGE}</Automatic-Module-Name>`)
    expect(manifest).toContain(`<url>${PRODUCT_REPOSITORY_URL}/tree/main/${SDK_JAVA_ROOT}</url>`)
    expect(manifest.includes('<dependency>')).toBe(false)
    expect(SDK_JAVA_SOURCE).toBe(
      `${SDK_JAVA_ROOT}/src/main/java/${PRODUCT_JAVA_PACKAGE.split('.').join('/')}`,
    )
    const constants = read(`${SDK_JAVA_SOURCE}/${SDK_JAVA_FILES.CONSTANTS}.java`)
    expect(constants).toContain(`\n    static final String VERSION = "${SDK_JAVA_VERSION}";\n`)
    expect(constants).toContain(`\n    static final String DEFAULT_URL = "${PRODUCT_API_URL}";\n`)
    expect(constants).toContain(`\n    static final String KEY_ENV = "${OPENSEND_KEY_ENV}";\n`)
    expect(constants).toContain(`\n    static final String URL_ENV = "${OPENSEND_URL_ENV}";\n`)
    const generated = new Set(sdkLanguageFiles().map((file) => file.path))
    const sources = readdirSync(join(REPOSITORY, SDK_JAVA_SOURCE)).filter(
      (file) => file.endsWith('.java') && !generated.has(`${SDK_JAVA_SOURCE}/${file}`),
    )
    expect(sources.sort()).toEqual([
      `${SDK_JAVA_BODY}.java`,
      'Json.java',
      `${SDK_JAVA_CLIENT}.java`,
      `${SDK_JAVA_ERROR}.java`,
      'Paging.java',
      `${SDK_JAVA_BASE}.java`,
      `${SDK_JAVA_SENDER}.java`,
      `${SDK_JAVA_WEBHOOK}.java`,
    ])
    for (const file of sources) {
      const text = read(`${SDK_JAVA_SOURCE}/${file}`)
      expect({ file, named: text.startsWith(`package ${PRODUCT_JAVA_PACKAGE};\n`) }).toEqual({
        file,
        named: true,
      })
    }
    expect(read(`${SDK_JAVA_SOURCE}/${SDK_JAVA_ERROR}.java`)).toContain(
      `\npublic final class ${SDK_JAVA_ERROR} extends RuntimeException {\n`,
    )
    const snippets = Object.values(DASHBOARD_DOCS_SNIPPET_FILES).filter((file) => file.startsWith('java-'))
    expect(snippets).toHaveLength(6)
    for (const file of snippets) {
      expect({
        file,
        named: read(`apps/api/test/docs/${file}`).includes(`import ${PRODUCT_JAVA_PACKAGE}.`),
      }).toEqual({ file, named: true })
    }
  })

  test('the Java package carries the MIT licence of the product and opens its README with the mark', () => {
    expect(read(`${SDK_JAVA_ROOT}/LICENSE`).trim()).toBe(mitLicence())
    const readme = read(`${SDK_JAVA_ROOT}/README.md`)
    expect(readme.split('\n')[0]).toBe('<p align="center">')
    expect(readme).toContain(`<img src="${PRODUCT_SITE_URL}${APP_PATHS.FAVICON_VECTOR}" alt="${PRODUCT_NAME}" width="68">`)
    expect(readme.split('\n')).toContain(`# ${PRODUCT_MAVEN_PACKAGE}`)
    expect(readme).toContain(
      `<artifactId>${PRODUCT_MAVEN_ARTIFACT}</artifactId>\n    <version>${SDK_JAVA_VERSION}</version>`,
    )
    expect(readme).toContain(`implementation("${PRODUCT_MAVEN_PACKAGE}:${SDK_JAVA_VERSION}")`)
    expect(readme).toContain(`new ${SDK_JAVA_CLIENT}(`)
    expect(readme).toContain(`Java ${SDK_JAVA_FLOOR} or newer`)
    expect(readme).toContain(`${PRODUCT_SITE_URL}${fillPath(APP_PATHS.CHANGELOG_TRACK, { track: SDK_LANGUAGE_IDS.JAVA })}`)
    expect(readme.includes('—')).toBe(false)
  })

  test('the .NET calls keep the words of the method list, in the case C# writes them', () => {
    const model = sdkModel()
    const named = (name: string) => model.methods.find((method) => method.name === name)!
    expect(dotnetCallName(named('apiKeys.create'))).toBe('ApiKeys.CreateAsync')
    expect(dotnetCallName(named('contactProperties.list'))).toBe('ContactProperties.ListAsync')
    expect(dotnetExample(named('emails.get'))).toBe(`await ${PRODUCT_SLUG}.Emails.GetAsync("em_02")`)
    expect(dotnetExample(named('workspace.get'))).toBe(`await ${PRODUCT_SLUG}.Workspace.GetAsync()`)
    expect(dotnetExample(named('audiences.leave'))).toStartWith(
      `await ${PRODUCT_SLUG}.Audiences.LeaveAsync("aud_`,
    )
    expect(dotnetExample(named('emails.send'))).toStartWith(
      `await ${PRODUCT_SLUG}.Emails.SendAsync(new ${SDK_DOTNET_BODY}\n{\n    ["from"] = `,
    )
    expect(dotnetString('a "quoted" \\ path\n')).toBe('"a \\"quoted\\" \\\\ path\\n"')
    const taken = (name: string) => dotnetSignatureOf(named(name)).params
    expect(taken('emails.send')).toEqual([
      'IReadOnlyDictionary<string, object?> input',
      'string? idempotencyKey = null',
      'CancellationToken cancellationToken = default',
    ])
    expect(taken('emails.list')).toEqual([
      'IReadOnlyDictionary<string, object?>? input = null',
      'CancellationToken cancellationToken = default',
    ])
    expect(taken('emails.get')).toEqual(['string id', 'CancellationToken cancellationToken = default'])
    expect(taken('account.get')).toEqual(['CancellationToken cancellationToken = default'])
  })

  test('the .NET package is named from the config, at the framework its manifest names', () => {
    const manifest = read(`${SDK_DOTNET_SOURCE}/${SDK_DOTNET_MANIFEST}`)
    const valueOf = (tag: string): string =>
      new RegExp(`<${tag}>([^<]*)</${tag}>`).exec(manifest)?.[1] ?? ''
    expect(PRODUCT_NUGET_PACKAGE).toBe(PRODUCT_CLASS)
    expect(PRODUCT_DOTNET_NAMESPACE).toBe(PRODUCT_CLASS)
    expect([
      valueOf('PackageId'),
      valueOf('RootNamespace'),
      valueOf('AssemblyName'),
      valueOf('Version'),
    ]).toEqual([
      PRODUCT_NUGET_PACKAGE,
      PRODUCT_DOTNET_NAMESPACE,
      PRODUCT_DOTNET_NAMESPACE,
      SDK_DOTNET_VERSION,
    ])
    expect(valueOf('TargetFramework')).toBe(SDK_DOTNET_FRAMEWORK)
    expect(valueOf('PackageLicenseExpression')).toBe('MIT')
    expect(valueOf('PackageProjectUrl')).toBe(
      `${PRODUCT_SITE_URL}${fillPath(APP_PATHS.DOCS_TOPIC, { topic: 'sdk' })}`,
    )
    expect(valueOf('RepositoryUrl')).toBe(PRODUCT_REPOSITORY_URL)
    expect(manifest.includes('<PackageReference')).toBe(false)
    expect(SDK_DOTNET_SOURCE).toBe(`${SDK_DOTNET_ROOT}/src/${PRODUCT_DOTNET_NAMESPACE}`)
    const constants = read(`${SDK_DOTNET_SOURCE}/${SDK_DOTNET_FILES.CONSTANTS}.cs`)
    expect(constants).toContain(`\n    internal const string Version = "${SDK_DOTNET_VERSION}";\n`)
    expect(constants).toContain(`\n    internal const string DefaultUrl = "${PRODUCT_API_URL}";\n`)
    expect(constants).toContain(`\n    internal const string KeyEnv = "${OPENSEND_KEY_ENV}";\n`)
    expect(constants).toContain(`\n    internal const string UrlEnv = "${OPENSEND_URL_ENV}";\n`)
    const generated = new Set(sdkLanguageFiles().map((file) => file.path))
    const sources = readdirSync(join(REPOSITORY, SDK_DOTNET_SOURCE)).filter(
      (file) => file.endsWith('.cs') && !generated.has(`${SDK_DOTNET_SOURCE}/${file}`),
    )
    expect(sources.sort()).toEqual([
      `${SDK_DOTNET_BODY}.cs`,
      'Json.cs',
      `${SDK_DOTNET_CLIENT}.cs`,
      `${SDK_DOTNET_ERROR}.cs`,
      `${SDK_DOTNET_OPTIONS}.cs`,
      'Paging.cs',
      `${SDK_DOTNET_BASE}.cs`,
      `${SDK_DOTNET_WEBHOOK}.cs`,
    ])
    for (const file of sources) {
      const text = read(`${SDK_DOTNET_SOURCE}/${file}`)
      const named = `\n${text}`.includes(`\nnamespace ${PRODUCT_DOTNET_NAMESPACE};\n`)
      expect({ file, named }).toEqual({
        file,
        named: true,
      })
    }
    expect(read(`${SDK_DOTNET_SOURCE}/${SDK_DOTNET_ERROR}.cs`)).toContain(
      `\npublic sealed class ${SDK_DOTNET_ERROR} : Exception\n`,
    )
    const snippets = Object.values(DASHBOARD_DOCS_SNIPPET_FILES).filter((file) => file.startsWith('dotnet-'))
    expect(snippets).toHaveLength(6)
    for (const file of snippets) {
      expect({
        file,
        named: read(`apps/api/test/docs/${file}`).startsWith(`using ${PRODUCT_DOTNET_NAMESPACE};\n`),
      }).toEqual({ file, named: true })
    }
  })

  test('the .NET package carries the MIT licence of the product and opens its README with the mark', () => {
    expect(read(`${SDK_DOTNET_ROOT}/LICENSE`).trim()).toBe(mitLicence())
    const readme = read(`${SDK_DOTNET_ROOT}/README.md`)
    expect(readme.split('\n')[0]).toBe('<p align="center">')
    expect(readme).toContain(`<img src="${PRODUCT_SITE_URL}${APP_PATHS.FAVICON_VECTOR}" alt="${PRODUCT_NAME}" width="68">`)
    expect(readme.split('\n')).toContain(`# ${PRODUCT_NUGET_PACKAGE}`)
    expect(readme).toContain(`dotnet add package ${PRODUCT_NUGET_PACKAGE}`)
    expect(readme).toContain(`new ${SDK_DOTNET_CLIENT}(`)
    expect(readme).toContain(`.NET ${SDK_DOTNET_FLOOR} or newer`)
    expect(readme).toContain(`${PRODUCT_SITE_URL}${fillPath(APP_PATHS.CHANGELOG_TRACK, { track: SDK_LANGUAGE_IDS.DOTNET })}`)
    expect(readme.includes('—')).toBe(false)
  })

  test('the Rust calls keep the words of the method list, in the case Rust writes them', () => {
    const model = sdkModel()
    const named = (name: string) => model.methods.find((method) => method.name === name)!
    expect(rustCallName(named('apiKeys.create'))).toBe('api_keys().create')
    expect(rustCallName(named('contactProperties.list'))).toBe('contact_properties().list')
    expect(rustExample(named('emails.get'))).toBe(`let result = ${PRODUCT_SLUG}.emails().get("em_02")?;`)
    expect(rustExample(named('account.get'))).toBe(`let result = ${PRODUCT_SLUG}.account().get()?;`)
    expect(rustExample(named('audiences.leave'))).toStartWith(
      `let result = ${PRODUCT_SLUG}.audiences().leave("aud_`,
    )
    expect(rustExample(named('emails.send'))).toStartWith(
      `let result = ${PRODUCT_SLUG}.emails().send(json!({\n    "from": `,
    )
    expect(rustExample(named('emails.send'))).toEndWith('\n}))?;')
    expect(rustString('a "quoted" \\ path\n\u0001é')).toBe('"a \\"quoted\\" \\\\ path\\n\\u{1}é"')
    const taken = (name: string) =>
      rustSignaturesOf(named(name)).map((signature) => [signature.name, ...signature.params])
    expect(taken('emails.send')).toEqual([
      ['send', 'input: Value'],
      ['send_idempotent', 'input: Value', 'idempotency_key: &str'],
    ])
    expect(taken('emails.list')).toEqual([['list', 'input: impl Into<Option<Value>>']])
    expect(taken('emails.get')).toEqual([['get', 'id: &str']])
    expect(taken('account.get')).toEqual([['get']])
    for (const method of model.methods) {
      const example = rustExample(method)
      expect({ name: method.name, whole: example.startsWith('let result = ') && example.endsWith(')?;') }).toEqual({
        name: method.name,
        whole: true,
      })
    }
  })

  test('the Rust crate is named from the config, at the version and the floor its manifest names', () => {
    const manifest = read(`${SDK_RUST_ROOT}/${SDK_RUST_MANIFEST}`)
    const valueOf = (name: string): string =>
      new RegExp(`^${name} = "([^"]*)"$`, 'm').exec(manifest)?.[1] ?? ''
    expect(PRODUCT_CRATE).toBe(PRODUCT_SLUG)
    expect([
      valueOf('name'),
      valueOf('version'),
      valueOf('edition'),
      valueOf('rust-version'),
      valueOf('license'),
    ]).toEqual([PRODUCT_CRATE, SDK_RUST_VERSION, SDK_RUST_EDITION, SDK_RUST_FLOOR, 'MIT'])
    expect(valueOf('repository')).toBe(PRODUCT_REPOSITORY_URL)
    expect(valueOf('homepage')).toBe(PRODUCT_SITE_URL)
    expect(valueOf('documentation')).toBe(
      `${PRODUCT_SITE_URL}${fillPath(APP_PATHS.DOCS_TOPIC, { topic: 'sdk' })}`,
    )
    const listed = (manifest.split('[dependencies]\n')[1] ?? '')
      .split('\n')
      .filter((line) => line.includes(' = '))
      .map((line) => line.split(' = ')[0])
    expect(listed).toEqual(SDK_RUST_DEPENDENCIES)
    expect(read(`${SDK_RUST_ROOT}/Cargo.lock`)).toContain(
      `name = "${PRODUCT_CRATE}"\nversion = "${SDK_RUST_VERSION}"\n`,
    )
    const constants = read(`${SDK_RUST_SOURCE}/${SDK_RUST_FILES.CONSTANTS}.rs`)
    expect(constants).toContain(`pub(crate) const VERSION: &str = "${SDK_RUST_VERSION}";\n`)
    expect(constants).toContain(`pub(crate) const DEFAULT_URL: &str = "${PRODUCT_API_URL}";\n`)
    expect(constants).toContain(`pub(crate) const KEY_ENV: &str = "${OPENSEND_KEY_ENV}";\n`)
    expect(constants).toContain(`pub(crate) const URL_ENV: &str = "${OPENSEND_URL_ENV}";\n`)
    const generated = new Set(sdkLanguageFiles().map((file) => file.path))
    const sources = readdirSync(join(REPOSITORY, SDK_RUST_SOURCE)).filter(
      (file) => file.endsWith('.rs') && !generated.has(`${SDK_RUST_SOURCE}/${file}`),
    )
    expect(sources.sort()).toEqual(['client.rs', 'error.rs', 'lib.rs', 'paging.rs', 'text.rs', `${SDK_RUST_WEBHOOK}.rs`])
    const root = read(`${SDK_RUST_SOURCE}/lib.rs`)
    expect(root).toContain(`pub use client::{${SDK_RUST_CLIENT}, ${SDK_RUST_CLIENT}Builder};\n`)
    expect(root).toContain(`pub use error::${SDK_RUST_ERROR};\n`)
    expect(root).toContain(`pub mod ${SDK_RUST_WEBHOOK};\n`)
    expect(root).toContain('#![forbid(unsafe_code)]\n')
    const groups = readdirSync(join(REPOSITORY, SDK_RUST_SOURCE, SDK_RUST_FILES.RESOURCES))
    expect(groups.sort()).toEqual(
      [`${SDK_RUST_FILES.INDEX}.rs`, ...sdkModel().namespaces.map((namespace) => `${rustGroupName(namespace.name)}.rs`)].sort(),
    )
    const snippets = Object.values(DASHBOARD_DOCS_SNIPPET_FILES).filter((file) => file.startsWith('rust-'))
    expect(snippets).toHaveLength(6)
    for (const file of snippets) {
      expect({
        file,
        named: read(`apps/api/test/docs/${file}`).includes(`use ${PRODUCT_CRATE}::`),
      }).toEqual({ file, named: true })
    }
  })

  test('the Rust crate carries the MIT licence of the product and opens its README with the mark', () => {
    expect(read(`${SDK_RUST_ROOT}/LICENSE`).trim()).toBe(mitLicence())
    const readme = read(`${SDK_RUST_ROOT}/README.md`)
    expect(readme.split('\n')[0]).toBe('<p align="center">')
    expect(readme).toContain(`<img src="${PRODUCT_SITE_URL}${APP_PATHS.FAVICON_VECTOR}" alt="${PRODUCT_NAME}" width="68">`)
    expect(readme.split('\n')).toContain(`# ${PRODUCT_NAME}`)
    expect(readme).toContain(`cargo add ${PRODUCT_CRATE}`)
    expect(readme).toContain(`${SDK_RUST_CLIENT}::with_key(`)
    expect(readme).toContain(`Rust ${SDK_RUST_FLOOR} or newer`)
    expect(readme).toContain(`${PRODUCT_SITE_URL}${fillPath(APP_PATHS.CHANGELOG_TRACK, { track: SDK_LANGUAGE_IDS.RUST })}`)
    expect(readme.includes('—')).toBe(false)
  })

  test('the Laravel package is named from the config, on the PHP SDK and the frameworks its manifest names', () => {
    const manifest = JSON.parse(read(`${SDK_LARAVEL_ROOT}/${SDK_PHP_MANIFEST}`))
    const frameworks = SDK_LARAVEL_FRAMEWORKS.map((major) => `^${major}.0`).join('|')
    expect(PRODUCT_LARAVEL_PACKAGE).toBe(`${PRODUCT_SLUG}/laravel`)
    expect(PRODUCT_LARAVEL_NAMESPACE).toBe(`${PRODUCT_PHP_NAMESPACE}\\Laravel`)
    expect(PRODUCT_LARAVEL_REPOSITORY).toBe(`${PRODUCT_SLUG}-laravel`)
    expect(PRODUCT_LARAVEL_REPOSITORY_URL).toBe(
      `https://github.com/${PRODUCT_REPOSITORY_OWNER}/${PRODUCT_LARAVEL_REPOSITORY}`,
    )
    expect(manifest.name).toBe(PRODUCT_LARAVEL_PACKAGE)
    expect(manifest.license).toBe('MIT')
    expect(manifest.require).toEqual({
      php: `>=${SDK_PHP_FLOOR}`,
      'illuminate/contracts': frameworks,
      'illuminate/http': frameworks,
      'illuminate/mail': frameworks,
      'illuminate/routing': frameworks,
      'illuminate/support': frameworks,
      [PRODUCT_PACKAGIST_PACKAGE]: SDK_LARAVEL_SDK_RANGE,
      'symfony/mailer': SDK_LARAVEL_MAILER_RANGE,
    })
    expect(manifest.autoload).toEqual({ 'psr-4': { [`${PRODUCT_LARAVEL_NAMESPACE}\\`]: 'src/' } })
    expect(manifest.extra.laravel.providers).toEqual([`${PRODUCT_LARAVEL_NAMESPACE}\\${SDK_LARAVEL_PROVIDER}`])
    expect(manifest.homepage).toBe(PRODUCT_SITE_URL)
    expect(manifest.support.docs).toBe(`${PRODUCT_SITE_URL}${fillPath(APP_PATHS.DOCS_TOPIC, { topic: 'sdk' })}`)
    expect(manifest.support.source).toBe(PRODUCT_LARAVEL_REPOSITORY_URL)
    expect('version' in manifest).toBe(false)
    expect('repositories' in manifest).toBe(false)
    const provider = read(`${SDK_LARAVEL_SOURCE}/${SDK_LARAVEL_PROVIDER}.php`)
    expect(provider).toContain(`\n    public const VERSION = '${SDK_LARAVEL_VERSION}';\n`)
    expect(provider).toContain(`\n    public const NAME = '${SDK_LARAVEL_MAILER}';\n`)
    expect(provider).toContain(`\n    public const CONFIG_TAG = '${SDK_LARAVEL_CONFIG_TAG}';\n`)
    const config = read(SDK_LARAVEL_CONFIG)
    expect(config).toContain(`\n    'key' => env('${OPENSEND_KEY_ENV}'),\n`)
    expect(config).toContain(`\n    'url' => env('${OPENSEND_URL_ENV}'),\n`)
    expect(config).toContain(`\n    'timeout' => ${OPENSEND_TIMEOUT_MS / OPENSEND_MS_PER_SECOND},\n`)
    expect(config).toContain(`\n        'secret' => env('${SDK_LARAVEL_SECRET_ENV}'),\n`)
    expect(config).toContain(`\n        'path' => '${SDK_LARAVEL_WEBHOOK_PATH}',\n`)
    expect(config).toContain(`\n        'tolerance' => ${OPENSEND_SIGNATURE_TOLERANCE_S},\n`)
    const transport = read(`${SDK_LARAVEL_SOURCE}/${SDK_LARAVEL_TRANSPORT}.php`)
    const reserved = /public const RESERVED_HEADERS = \[([^\]]*)\]/.exec(transport)?.[1] ?? ''
    expect([...reserved.matchAll(/'([^']+)'/g)].map((found) => found[1])).toEqual([
      ...DASHBOARD_EMAIL_RESERVED_HEADERS,
    ])
    expect(transport).toContain(`\n    public const NAME = '${SDK_LARAVEL_MAILER}';\n`)
    const sources = (folder: string): string[] =>
      readdirSync(join(REPOSITORY, folder), { withFileTypes: true }).flatMap((entry) =>
        entry.isDirectory() ? sources(`${folder}/${entry.name}`) : [`${folder}/${entry.name}`],
      )
    const files = sources(SDK_LARAVEL_SOURCE)
    expect(files.length).toBeGreaterThan(5)
    for (const file of files) {
      const space = dirname(file.slice(SDK_LARAVEL_SOURCE.length + 1))
      const named = `\nnamespace ${[PRODUCT_LARAVEL_NAMESPACE, ...(space === '.' ? [] : space.split('/'))].join('\\')};\n`
      expect({ file, named: read(file).includes(named) }).toEqual({ file, named: true })
    }
    const snippets = Object.entries(DASHBOARD_DOCS_SNIPPET_FILES).filter(([name]) =>
      SDK_LARAVEL_SNIPPETS.includes(name),
    )
    expect(snippets.map(([name]) => name).toSorted()).toEqual(SDK_LARAVEL_SNIPPETS.toSorted())
    expect(read(`apps/api/test/docs/${DASHBOARD_DOCS_SNIPPET_FILES.laravelMailer}`)).toContain(
      `'transport' => '${SDK_LARAVEL_MAILER}',`,
    )
    expect(read(`apps/api/test/docs/${DASHBOARD_DOCS_SNIPPET_FILES.laravelFacade}`)).toContain(
      `use ${PRODUCT_LARAVEL_NAMESPACE}\\Facades\\${PRODUCT_PHP_NAMESPACE};`,
    )
    expect(read(`apps/api/test/docs/${DASHBOARD_DOCS_SNIPPET_FILES.laravelWebhook}`)).toContain(
      `use ${PRODUCT_LARAVEL_NAMESPACE}\\Events\\WebhookReceived;`,
    )
    expect(read(`${SDK_PHP_SOURCE}/${SDK_PHP_FILES.CONSTANTS}.php`)).toContain(
      `\n    public const SIGNATURE_HEADER = '${DASHBOARD_WEBHOOK_SIGNATURE_HEADER}';\n`,
    )
  })

  test('the Laravel package carries the MIT licence of the product and opens its README with the mark', () => {
    expect(read(`${SDK_LARAVEL_ROOT}/LICENSE`).trim()).toBe(mitLicence())
    const readme = read(`${SDK_LARAVEL_ROOT}/README.md`)
    expect(readme.split('\n')[0]).toBe('<p align="center">')
    expect(readme).toContain(`<img src="${PRODUCT_SITE_URL}${APP_PATHS.FAVICON_VECTOR}" alt="${PRODUCT_NAME}" width="68">`)
    expect(readme.split('\n')).toContain(`# ${PRODUCT_LARAVEL_PACKAGE}`)
    expect(readme).toContain(`composer require ${PRODUCT_LARAVEL_PACKAGE}`)
    expect(readme).toContain(`Laravel ${SDK_LARAVEL_FRAMEWORKS.join(' and ')}`)
    expect(readme).toContain(`PHP ${SDK_PHP_FLOOR} or newer`)
    expect(readme).toContain(`${OPENSEND_KEY_ENV}=`)
    expect(readme).toContain(`${SDK_LARAVEL_SECRET_ENV}=`)
    expect(readme).toContain(`/${SDK_LARAVEL_WEBHOOK_PATH}\``)
    expect(readme).toContain(`--tag=${SDK_LARAVEL_CONFIG_TAG}`)
    expect(readme).toContain(`${PRODUCT_SITE_URL}${fillPath(APP_PATHS.CHANGELOG_TRACK, { track: 'laravel' })}`)
    expect(readme.includes('\u2014')).toBe(false)
  })
})
