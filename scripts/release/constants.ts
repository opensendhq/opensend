import {
  PRODUCT_DOMAIN,
  PRODUCT_GO_MODULE,
  PRODUCT_GO_PACKAGE,
  PRODUCT_GO_REPOSITORY,
  PRODUCT_LARAVEL_NAMESPACE,
  PRODUCT_LARAVEL_PACKAGE,
  PRODUCT_LARAVEL_REPOSITORY,
  PRODUCT_LARAVEL_REPOSITORY_URL,
  PRODUCT_PACKAGE,
  PRODUCT_PACKAGE_PREFIX,
  PRODUCT_PACKAGIST_PACKAGE,
  PRODUCT_DOTNET_NAMESPACE,
  PRODUCT_JAVA_PACKAGE,
  PRODUCT_MAVEN_ARTIFACT,
  PRODUCT_MAVEN_GROUP,
  PRODUCT_MAVEN_PACKAGE,
  PRODUCT_NUGET_PACKAGE,
  PRODUCT_PHP_NAMESPACE,
  PRODUCT_PHP_REPOSITORY,
  PRODUCT_PHP_REPOSITORY_URL,
  PRODUCT_CLASS,
  PRODUCT_CRATE,
  PRODUCT_PYPI_PACKAGE,
  PRODUCT_PYTHON_MODULE,
  PRODUCT_RUBY_GEM,
  PRODUCT_RUBY_REQUIRE,
  PRODUCT_SERVER_COMMAND,
  PRODUCT_SERVER_PACKAGE,
  PRODUCT_SLUG,
  PRODUCT_SUPPORT_EMAIL,
} from '@api/constants/product-config'
import { SDK_GO_FILES, SDK_GO_FLOOR, SDK_GO_ROOT } from '@api/constants/sdk-go'
import { SDK_LARAVEL_PROVIDER, SDK_LARAVEL_ROOT } from '@api/constants/sdk-laravel'
import {
  SDK_PHP_CLIENT,
  SDK_PHP_FILES,
  SDK_PHP_FLOOR,
  SDK_PHP_MANIFEST,
  SDK_PHP_ROOT,
} from '@api/constants/sdk-php'
import {
  SDK_JAVA_CLIENT,
  SDK_JAVA_FLOOR,
  SDK_JAVA_MANIFEST,
  SDK_JAVA_ROOT,
} from '@api/constants/sdk-java'
import {
  SDK_DOTNET_CLIENT,
  SDK_DOTNET_FLOOR,
  SDK_DOTNET_FRAMEWORK,
  SDK_DOTNET_MANIFEST,
  SDK_DOTNET_ROOT,
} from '@api/constants/sdk-dotnet'
import {
  SDK_RUST_EDITION,
  SDK_RUST_FLOOR,
  SDK_RUST_ROOT,
} from '@api/constants/sdk-rust'
import { SDK_PYTHON_FLOOR, SDK_PYTHON_ROOT } from '@api/constants/sdk-python'
import { SDK_RUBY_FLOOR, SDK_RUBY_GEMSPEC, SDK_RUBY_ROOT } from '@api/constants/sdk-ruby'
import { devNull } from 'node:os'

import type {
  ReleaseCentralState,
  ReleaseCentralStates,
  ReleaseLanguage,
  ReleaseLaravelManifest,
  ReleaseOnly,
  ReleaseOnlys,
  ReleaseOutcome,
  ReleasePacked,
  ReleaseState,
  ReleaseStep,
  ReleaseToken,
} from '@/release/types'

export const RELEASE_REMOTE: string = 'origin'

export const RELEASE_ONLY: ReleaseOnlys = {
  SDK: 'sdk',
  CLI: 'cli',
  PYTHON: 'python',
  RUBY: 'ruby',
  GO: 'go',
  PHP: 'php',
  LARAVEL: 'laravel',
  JAVA: 'java',
  DOTNET: 'dotnet',
  RUST: 'rust',
  SERVER: 'server',
}

export const RELEASE_NAMES: Record<ReleaseOnly, string> = {
  [RELEASE_ONLY.SDK]: 'SDK',
  [RELEASE_ONLY.CLI]: 'CLI',
  [RELEASE_ONLY.PYTHON]: 'Python SDK',
  [RELEASE_ONLY.RUBY]: 'Ruby SDK',
  [RELEASE_ONLY.GO]: 'Go SDK',
  [RELEASE_ONLY.PHP]: 'PHP SDK',
  [RELEASE_ONLY.LARAVEL]: 'Laravel package',
  [RELEASE_ONLY.JAVA]: 'Java SDK',
  [RELEASE_ONLY.DOTNET]: '.NET SDK',
  [RELEASE_ONLY.RUST]: 'Rust SDK',
  [RELEASE_ONLY.SERVER]: 'server',
}

export const RELEASE_JAVA_FOLDER: string = SDK_JAVA_ROOT

export const RELEASE_JAVA_MANIFEST: string = SDK_JAVA_MANIFEST

export const RELEASE_JAVA_E2E: ReleaseStep = {
  label: 'Test the Java SDK and run it end to end',
  command: ['bun', 'run', 'sdk:java'],
  folder: 'apps/api',
}

export const RELEASE_JAVA_COPY: string = `${PRODUCT_SLUG}-java`

export const RELEASE_JAVA_BUILD: string[] = ['-B', '-q', '-ntp', 'package']

export const RELEASE_JAVA_TARGET: string = 'target'

export const RELEASE_JAVA_JAR: string = '.jar'

export const RELEASE_JAVA_BUILT: string[] = [RELEASE_JAVA_JAR, '-sources.jar', '-javadoc.jar']

export const RELEASE_JAVA_POM: string = '.pom'

export const RELEASE_JAVA_SMOKE: string = '.release-java-smoke'

export const RELEASE_JAVA_SMOKE_CLASS: string = 'Smoke'

export const RELEASE_JAVA_SMOKE_FILE: string = `${RELEASE_JAVA_SMOKE_CLASS}.java`

export const RELEASE_JAVA_SMOKE_MAIN: string = [
  `import ${PRODUCT_JAVA_PACKAGE}.${SDK_JAVA_CLIENT};`,
  '',
  `public final class ${RELEASE_JAVA_SMOKE_CLASS} {`,
  '    public static void main(String[] args) {',
  `        String home = ${SDK_JAVA_CLIENT}.class.getProtectionDomain().getCodeSource().getLocation().getPath();`,
  `        System.out.println(${SDK_JAVA_CLIENT}.VERSION + " " + home);`,
  '    }',
  '}',
  '',
].join('\n')

export const RELEASE_JAVA_TESTS: string = 'src/test/java'

export const RELEASE_JAVA_TESTS_OUT: string = 'tests'

export const RELEASE_JAVA_SUITE: string = `${PRODUCT_JAVA_PACKAGE}.AllTests`

export const RELEASE_JAVA_HOME_ENV: string = 'JAVA_HOME'

export const RELEASE_JAVA_BIN: string = 'bin'

export const RELEASE_BREW_JDK: string[] = ['brew', '--prefix', 'openjdk']

export const RELEASE_BREW_JDK_HOME: string = 'libexec/openjdk.jdk/Contents/Home'

export const RELEASE_NO_JAVA: string = `A JDK ${SDK_JAVA_FLOOR} or newer (java and javac on the PATH, or JAVA_HOME) and Maven (mvn on the PATH) were not found, and the Java SDK is tested and built with them. Install them, or check one package with bun run release:check sdk, cli, python, ruby, go or php.`

export const RELEASE_DOTNET_FOLDER: string = SDK_DOTNET_ROOT

export const RELEASE_DOTNET_PROJECT: string = `src/${PRODUCT_DOTNET_NAMESPACE}/${SDK_DOTNET_MANIFEST}`

export const RELEASE_DOTNET_E2E: ReleaseStep = {
  label: 'Test the .NET SDK and run it end to end',
  command: ['bun', 'run', 'sdk:dotnet'],
  folder: 'apps/api',
}

export const RELEASE_DOTNET_COPY: string = `${PRODUCT_SLUG}-dotnet`

export const RELEASE_DOTNET_PACK: string[] = ['pack', '-c', 'Release', '--nologo', '-v', 'q']

export const RELEASE_DOTNET_RUN: string[] = ['run', '-c', 'Release', '--nologo', '-v', 'q']

export const RELEASE_DOTNET_ARTIFACTS: string = '.release-dotnet-artifacts'

export const RELEASE_DOTNET_SMOKE: string = '.release-dotnet-smoke'

export const RELEASE_DOTNET_PACKAGES: string = 'packages'

export const RELEASE_DOTNET_PACKAGE_ENDING: string = '.nupkg'

export const RELEASE_DOTNET_SMOKE_PROJECT: string = 'Smoke.csproj'

export const RELEASE_DOTNET_SMOKE_FILE: string = 'Program.cs'

export const RELEASE_DOTNET_SOURCE: string = 'https://api.nuget.org/v3/index.json'

export const RELEASE_DOTNET_ROOT_ENV: string = 'DOTNET_ROOT'

export const RELEASE_DOTNET_ENV: Record<string, string> = {
  DOTNET_CLI_TELEMETRY_OPTOUT: '1',
  DOTNET_NOLOGO: '1',
}

export const RELEASE_DOTNET_SMOKE_MAIN: string = [
  `var home = typeof(${PRODUCT_DOTNET_NAMESPACE}.${SDK_DOTNET_CLIENT}).Assembly.Location;`,
  `Console.WriteLine($"{${PRODUCT_DOTNET_NAMESPACE}.${SDK_DOTNET_CLIENT}.Version} {home}");`,
  '',
].join('\n')

export const releaseDotnetSmokeProject = (version: string, folder: string): string =>
  [
    '<Project Sdk="Microsoft.NET.Sdk">',
    '  <PropertyGroup>',
    '    <OutputType>Exe</OutputType>',
    `    <TargetFramework>${SDK_DOTNET_FRAMEWORK}</TargetFramework>`,
    '    <RollForward>Major</RollForward>',
    '    <Nullable>enable</Nullable>',
    '    <ImplicitUsings>enable</ImplicitUsings>',
    `    <RestorePackagesPath>${RELEASE_DOTNET_PACKAGES}</RestorePackagesPath>`,
    `    <RestoreSources>${folder};${RELEASE_DOTNET_SOURCE}</RestoreSources>`,
    '  </PropertyGroup>',
    '  <ItemGroup>',
    `    <PackageReference Include="${PRODUCT_NUGET_PACKAGE}" Version="[${version}]" />`,
    '  </ItemGroup>',
    '</Project>',
    '',
  ].join('\n')

export const RELEASE_NO_DOTNET: string = `The .NET SDK ${SDK_DOTNET_FLOOR} or newer (dotnet on the PATH, or DOTNET_ROOT) was not found, and the .NET SDK of the product is tested and packed with it. Install it, or check one package with bun run release:check sdk, cli, python, ruby, go, php or java.`

export const RELEASE_RUST_FOLDER: string = SDK_RUST_ROOT

export const RELEASE_RUST_E2E: ReleaseStep = {
  label: 'Test the Rust SDK and run it end to end',
  command: ['bun', 'run', 'sdk:rust'],
  folder: 'apps/api',
}

export const RELEASE_RUST_COPY: string = `${PRODUCT_SLUG}-rust`

export const RELEASE_RUST_TARGET: string = 'target/e2e'

export const RELEASE_RUST_PACK: string[] = ['package', '--locked', '--no-verify']

export const RELEASE_RUST_PACKED: string = 'package'

export const RELEASE_RUST_PACKAGE_ENDING: string = '.crate'

export const RELEASE_RUST_UNPACK: string[] = ['tar', '-xzf']

export const RELEASE_RUST_TEST: string[] = ['test']

export const RELEASE_RUST_RUN: string[] = ['run', '--quiet']

export const RELEASE_RUST_SMOKE: string = '.release-rust-smoke'

export const RELEASE_RUST_SMOKE_CRATE: string = 'crate'

export const RELEASE_RUST_SMOKE_APP: string = 'app'

export const RELEASE_RUST_SMOKE_FILE: string = 'src/main.rs'

export const RELEASE_RUST_LEFT_OUT: string[] = ['testdata', 'target', 'e2e']

export const RELEASE_RUST_ENV: Record<string, string> = {
  CARGO_TERM_COLOR: 'never',
  RUSTFLAGS: '-D warnings',
}

export const RELEASE_RUST_SMOKE_MAIN: string = [
  'fn main() {',
  `    println!("{}", ${PRODUCT_CRATE}::VERSION);`,
  '}',
  '',
].join('\n')

export const releaseRustSmokeProject = (folder: string): string =>
  [
    '[package]',
    'name = "smoke"',
    'version = "0.0.0"',
    `edition = "${SDK_RUST_EDITION}"`,
    'publish = false',
    '',
    '[dependencies]',
    `${PRODUCT_CRATE} = { path = ${JSON.stringify(folder)} }`,
    '',
  ].join('\n')

export const RELEASE_NO_RUST: string = `Rust ${SDK_RUST_FLOOR} or newer (cargo on the PATH) was not found, and the Rust SDK of the product is tested and packed with it. Install it, or check one package with bun run release:check sdk, cli, python, ruby, go, php, java or dotnet.`

export const RELEASE_PYTHON_FOLDER: string = SDK_PYTHON_ROOT

export const RELEASE_PYTHON_E2E: ReleaseStep = {
  label: 'Test the Python SDK and run it end to end',
  command: ['bun', 'run', 'sdk:python'],
  folder: 'apps/api',
}

export const RELEASE_PYTHON_TOOLS: string = '.release-python'

export const RELEASE_PYTHON_SMOKE: string = '.release-python-smoke'

export const RELEASE_PYTHON_BIN: string = 'bin'

export const RELEASE_PYTHON_BUILD: string = 'build'

export const RELEASE_PYTHON_ENV: Record<string, string> = {
  PYTHONPATH: '',
  PYTHONNOUSERSITE: '1',
  PYTHONDONTWRITEBYTECODE: '1',
}

export const RELEASE_PYTHON_FILES: RegExp = /\.(whl|tar\.gz)$/

export const RELEASE_PYTHON_WHEEL: string = '.whl'

export const RELEASE_PYTHON_VERSION: string = `import ${PRODUCT_PYTHON_MODULE}; print(${PRODUCT_PYTHON_MODULE}.__version__)`

export const RELEASE_NO_PYTHON: string = `Python ${SDK_PYTHON_FLOOR} or newer is not on the PATH, and the Python SDK is built and tested with it. Install it, or check one package with bun run release:check sdk or cli.`

export const RELEASE_RUBY_FOLDER: string = SDK_RUBY_ROOT

export const RELEASE_RUBY_GEMSPEC: string = SDK_RUBY_GEMSPEC

export const RELEASE_RUBY_E2E: ReleaseStep = {
  label: 'Test the Ruby SDK and run it end to end',
  command: ['bun', 'run', 'sdk:ruby'],
  folder: 'apps/api',
}

export const RELEASE_RUBY_GEMS: string = '.release-ruby-gems'

export const RELEASE_RUBY_ENV: Record<string, string> = {
  RUBYOPT: '',
  RUBYLIB: '',
  BUNDLE_GEMFILE: '',
}

export const RELEASE_RUBY_GEM_PATH: string = 'print Gem.path.join(File::PATH_SEPARATOR)'

export const RELEASE_RUBY_LOADED: string = `require "${PRODUCT_RUBY_REQUIRE}"; print ${PRODUCT_CLASS}::VERSION, " ", Gem.loaded_specs["${PRODUCT_RUBY_GEM}"]&.full_gem_path`

export const RELEASE_RUBY_TESTS: string[] = ['-w', '-Itest', 'test/all.rb']

export const releaseRubyGem = (version: string): string => `${PRODUCT_RUBY_GEM}-${version}.gem`

export const RELEASE_NO_RUBY: string = `Ruby ${SDK_RUBY_FLOOR} or newer, with its gem command, is not on the PATH, and the Ruby SDK is built and tested with it. Install it, or check one package with bun run release:check sdk, cli or python.`

export const RELEASE_GO_FOLDER: string = SDK_GO_ROOT

export const RELEASE_GO_MODULE_FILE: string = SDK_GO_FILES.MODULE

export const RELEASE_GO_E2E: ReleaseStep = {
  label: 'Test the Go SDK and run it end to end',
  command: ['bun', 'run', 'sdk:go'],
  folder: 'apps/api',
}

export const RELEASE_GO_SMOKE: string = '.release-go-smoke'

export const RELEASE_GO_SMOKE_FILE: string = 'main.go'

export const RELEASE_GO_ENV: Record<string, string> = {
  GOPROXY: 'off',
  GOTOOLCHAIN: 'local',
  GOFLAGS: '',
}

export const RELEASE_GO_MODULE_LINE: string = `module ${PRODUCT_GO_MODULE}\n`

export const releaseGoSmokeModule = (version: string, folder: string): string =>
  `module releasecheck\n\ngo ${SDK_GO_FLOOR}\n\nrequire ${PRODUCT_GO_MODULE} v${version}\n\nreplace ${PRODUCT_GO_MODULE} => ${JSON.stringify(folder)}\n`

export const RELEASE_GO_SMOKE_MAIN: string = [
  'package main',
  '',
  'import (',
  '\t"fmt"',
  '',
  `\t"${PRODUCT_GO_MODULE}"`,
  ')',
  '',
  'func main() {',
  `\tfmt.Print(${PRODUCT_GO_PACKAGE}.Version)`,
  '}',
  '',
].join('\n')

export const RELEASE_GO_COPY: string = PRODUCT_GO_REPOSITORY

export const RELEASE_NO_GO: string = `Go ${SDK_GO_FLOOR} or newer, with gofmt, is not on the PATH, and the Go SDK is built and tested with it. Install it, or check one package with bun run release:check sdk, cli, python, ruby or php.`

export const RELEASE_PHP_FOLDER: string = SDK_PHP_ROOT

export const RELEASE_PHP_MANIFEST: string = SDK_PHP_MANIFEST

export const RELEASE_PHP_E2E: ReleaseStep = {
  label: 'Test the PHP SDK and run it end to end',
  command: ['bun', 'run', 'sdk:php'],
  folder: 'apps/api',
}

export const RELEASE_PHP_COPY: string = PRODUCT_PHP_REPOSITORY

export const RELEASE_PHP_SMOKE: string = '.release-php-smoke'

export const RELEASE_PHP_HOME: string = '.release-php-home'

export const RELEASE_PHP_AUTOLOAD: string = 'vendor/autoload.php'

export const RELEASE_PHP_TESTS: string = 'tests/all.php'

export const RELEASE_PHP_ENV: Record<string, string> = {
  COMPOSER_DISABLE_NETWORK: '1',
  COMPOSER_NO_INTERACTION: '1',
  COMPOSER_ALLOW_SUPERUSER: '1',
}

export const RELEASE_PHP_VALIDATE: string[] = ['validate', '--strict', '--no-check-publish']

export const RELEASE_PHP_INSTALL: string[] = [
  'install',
  '--no-progress',
  '--no-scripts',
  '--no-plugins',
  '--prefer-dist',
]

export const RELEASE_PHP_VERSION: string = `require ${JSON.stringify(RELEASE_PHP_AUTOLOAD)}; echo ${PRODUCT_PHP_NAMESPACE}\\${SDK_PHP_FILES.CONSTANTS}::VERSION, " ", (new ReflectionClass(${PRODUCT_PHP_NAMESPACE}\\${SDK_PHP_CLIENT}::class))->getFileName();`

export const releasePhpSmokeManifest = (version: string, folder: string): string =>
  `${JSON.stringify(
    {
      name: 'releasecheck/smoke',
      require: { [PRODUCT_PACKAGIST_PACKAGE]: version },
      repositories: [
        {
          type: 'path',
          url: folder,
          options: { symlink: false, versions: { [PRODUCT_PACKAGIST_PACKAGE]: version } },
        },
        { 'packagist.org': false },
      ],
    },
    null,
    2,
  )}\n`

export const RELEASE_NO_PHP: string = `PHP ${SDK_PHP_FLOOR} or newer with its curl extension, and Composer, are not on the PATH, and the PHP SDK is tested and installed with them. Install them, or check one package with bun run release:check sdk, cli, python, ruby or go.`

export const RELEASE_LARAVEL_FOLDER: string = SDK_LARAVEL_ROOT

export const RELEASE_LARAVEL_E2E: ReleaseStep = {
  label: 'Test the Laravel package and run it end to end',
  command: ['bun', 'run', 'sdk:laravel'],
  folder: 'apps/api',
}

export const RELEASE_LARAVEL_COPY: string = PRODUCT_LARAVEL_REPOSITORY

export const RELEASE_LARAVEL_SMOKE: string = '.release-laravel-smoke'

export const RELEASE_LARAVEL_TESTS: string = 'tests'

export const RELEASE_LARAVEL_SUITES: string = 'phpunit.xml.dist'

export const RELEASE_LARAVEL_ENV: Record<string, string> = {
  COMPOSER_NO_INTERACTION: '1',
  COMPOSER_ALLOW_SUPERUSER: '1',
}

export const RELEASE_LARAVEL_INSTALL: string[] = ['update', '--no-progress', '--prefer-dist']

export const RELEASE_LARAVEL_UNIT: string[] = ['vendor/bin/phpunit', '--testsuite', 'unit']

export const RELEASE_LARAVEL_VERSION: string = `require ${JSON.stringify(RELEASE_PHP_AUTOLOAD)}; echo ${PRODUCT_LARAVEL_NAMESPACE}\\${SDK_LARAVEL_PROVIDER}::VERSION, " ", (new ReflectionClass(${PRODUCT_LARAVEL_NAMESPACE}\\${SDK_LARAVEL_PROVIDER}::class))->getFileName();`

export const releaseLaravelSmokeManifest = (
  version: string,
  sdkVersion: string,
  folder: string,
  sdkFolder: string,
  manifest: ReleaseLaravelManifest,
): string =>
  `${JSON.stringify(
    {
      name: 'releasecheck/laravel-smoke',
      require: { [PRODUCT_LARAVEL_PACKAGE]: version, [PRODUCT_PACKAGIST_PACKAGE]: sdkVersion },
      'require-dev': manifest['require-dev'] ?? {},
      'autoload-dev': manifest['autoload-dev'] ?? {},
      repositories: [
        {
          type: 'path',
          url: folder,
          options: { symlink: false, versions: { [PRODUCT_LARAVEL_PACKAGE]: version } },
        },
        {
          type: 'path',
          url: sdkFolder,
          options: { symlink: false, versions: { [PRODUCT_PACKAGIST_PACKAGE]: sdkVersion } },
        },
      ],
    },
    null,
    2,
  )}\n`

export const RELEASE_SERVER_FOLDER: string = 'apps/server'

export const RELEASE_SERVER_BUILD: ReleaseStep = {
  label: 'Typecheck, test and build the server',
  command: ['bun', 'run', 'server:npm'],
  folder: RELEASE_SERVER_FOLDER,
}

export const RELEASE_SERVER_SMOKE: string = '.release-server-smoke'

export const RELEASE_SERVER_MANIFEST: string = '{"private":true}\n'

export const RELEASE_SERVER_PROGRAM: string = `node_modules/.bin/${PRODUCT_SERVER_COMMAND}`

export const RELEASE_SERVER_VERSION_WORD: string = 'version'

export const RELEASE_SERVER_START: string[] = ['bun', RELEASE_SERVER_PROGRAM, 'start']

export const RELEASE_SERVER_HOST: string = '127.0.0.1'

export const RELEASE_SERVER_ADDRESS: string = 'https://mail.example.com'

export const RELEASE_SERVER_SECRET: string = 'a-release-check-secret-that-is-long-enough-to-be-taken'

export const RELEASE_SERVER_DATA: string = 'data'

export const RELEASE_SERVER_HEALTH_TRIES: number = 80

export const RELEASE_SERVER_HEALTH_WAIT_MS: number = 500

export const RELEASE_SERVER_PAGE: RegExp = /<!doctype html/i

export const releaseServerEnv = (port: number, data: string): Record<string, string> => ({
  SERVER_URL: RELEASE_SERVER_ADDRESS,
  AUTH_SECRET: RELEASE_SERVER_SECRET,
  SERVER_HOST: RELEASE_SERVER_HOST,
  SERVER_PORT: String(port),
  SERVER_DATA_DIR: data,
  SERVER_ENGINE: 'off',
})

export const releaseServerOrigin = (port: number): string => `http://${RELEASE_SERVER_HOST}:${port}`

export const RELEASE_BRANCH: string = 'main'

export const RELEASE_FOLDER_PREFIX: string = `${PRODUCT_SLUG}-release-`

export const RELEASE_TARBALLS_PREFIX: string = `${PRODUCT_SLUG}-tarballs-`

export const RELEASE_INTERRUPT_SIGNAL: NodeJS.Signals = 'SIGINT'

export const RELEASE_INTERRUPTED_EXIT: number = 130

export const RELEASE_CLI_PACKAGE: string = `${PRODUCT_PACKAGE_PREFIX}cli`

export const RELEASE_CLI_FILE: string = `${PRODUCT_SLUG}.js`

export const RELEASE_SDK_FOLDER: string = 'packages/opensend'

export const RELEASE_CLI_FOLDER: string = 'packages/cli'

export const RELEASE_PACKAGE_FOLDER: string = 'package'

export const RELEASE_SMOKE_PREFIX: string = `${PRODUCT_SLUG}-smoke-`

export const RELEASE_MODULES_FOLDER: string = 'node_modules'

export const RELEASE_MANIFEST_FILE: string = 'package.json'

export const RELEASE_STATE_FOLDER: string = 'apps/web'

export const RELEASE_STATE_SCRIPT: string = '../../packages/app/scripts/release-state.ts'

export const RELEASE_TSC: string = 'node_modules/typescript/bin/tsc'

export const RELEASE_SETUP_STEPS: ReleaseStep[] = [
  { label: 'Install', command: ['bun', 'install', '--frozen-lockfile'], folder: '.' },
  {
    label: 'Compile the messages',
    command: ['bun', 'packages/messages/scripts/compile.ts'],
    folder: '.',
    env: { FORCE_COMPILE_MESSAGES: '1' },
  },
]

export const RELEASE_CHECK_STEPS: ReleaseStep[] = [
  { label: 'Typecheck the API', command: ['bun', 'run', 'typecheck'], folder: 'apps/api' },
  { label: 'Typecheck the SDK', command: ['bun', 'run', 'typecheck'], folder: RELEASE_SDK_FOLDER },
  { label: 'Typecheck the CLI', command: ['bun', 'run', 'typecheck'], folder: RELEASE_CLI_FOLDER },
  { label: 'Test the API', command: ['bun', 'run', 'test'], folder: 'apps/api' },
  { label: 'Build the SDK', command: ['bun', 'run', 'sdk:npm'], folder: RELEASE_SDK_FOLDER },
  { label: 'Build the CLI', command: ['bun', 'run', 'cli:npm'], folder: RELEASE_CLI_FOLDER },
]

export const RELEASE_SMOKE_MANIFEST: string = JSON.stringify({
  name: 'release-smoke',
  private: true,
  type: 'module',
})

export const RELEASE_SMOKE_ESM: string = [
  `import { OpenSend, OpenSendError } from '${PRODUCT_PACKAGE}'`,
  "if (typeof Bun !== 'undefined') process.exit(3)",
  "const client = new OpenSend('release_check_key', { fetch: async (input) => Response.json({ id: 'em_1', url: String(input) }) })",
  "const email = await client.emails.get('em_1')",
  "if (email.id !== 'em_1') process.exit(1)",
  "try { new OpenSend('release_check_key', { baseUrl: 'http://example.com' }); process.exit(1) } catch (error) { if (!(error instanceof OpenSendError)) process.exit(1) }",
].join('\n')

export const RELEASE_SMOKE_CJS: string = `if (typeof Bun !== 'undefined') process.exit(3); const { OpenSend } = require('${PRODUCT_PACKAGE}'); if (typeof OpenSend !== 'function') process.exit(1)`

export const RELEASE_SMOKE_TYPES: string = [
  `import { OpenSend, type OpenSendInputs } from '${PRODUCT_PACKAGE}'`,
  "const opensend = new OpenSend('release_check_key')",
  "const input: OpenSendInputs['emails']['send'] = { from: 'a@example.com', to: 'b@example.com', subject: 'Hi', text: 'Hello' }",
  "export const sent = opensend.emails.send(input, { idempotencyKey: 'release-check' })",
].join('\n')

export const RELEASE_SMOKE_TYPES_FILE: string = 'consumer.ts'

export const RELEASE_TSC_FLAGS: string[] = [
  '--noEmit',
  '--strict',
  '--module',
  'nodenext',
  '--moduleResolution',
  'nodenext',
  '--target',
  'es2022',
  '--lib',
  'es2022,dom',
]

export const RELEASE_DAY_MS: number = 86_400_000

export const RELEASE_PUBLISH_FLAG: string = '--publish'

export const RELEASE_FLAG_START: string = '--'

export const RELEASE_ENVLESS_WORKSPACE: string = 'bfzli'

export const RELEASE_ENVLESS_PROJECT: string = 'sdk'

export const RELEASE_ENVLESS_ENVIRONMENT: string = 'prod'

export const releaseTokenCommand = (name: string): string =>
  `envless var set ${name} --workspace ${RELEASE_ENVLESS_WORKSPACE} --product ${PRODUCT_SLUG} --project ${RELEASE_ENVLESS_PROJECT} --env ${RELEASE_ENVLESS_ENVIRONMENT}`

export const RELEASE_NPM_TOKEN_ENV: string = 'NPM_CONFIG_TOKEN'

export const RELEASE_NPMRC_TOKEN_ENV: string = 'NPM_AUTH_TOKEN'

export const RELEASE_TOKEN_RENAMES: Record<string, string> = { NPM_TOKEN: RELEASE_NPM_TOKEN_ENV }

export const RELEASE_UV_TOKEN_ENV: string = 'UV_PUBLISH_TOKEN'

export const RELEASE_GEM_TOKEN_ENV: string = 'GEM_HOST_API_KEY'

export const RELEASE_NUGET_TOKEN_ENV: string = 'NUGET_API_KEY'

export const RELEASE_CARGO_TOKEN_ENV: string = 'CARGO_REGISTRY_TOKEN'

export const RELEASE_CENTRAL_USER_ENV: string = 'CENTRAL_TOKEN_USERNAME'

export const RELEASE_CENTRAL_PASSWORD_ENV: string = 'CENTRAL_TOKEN_PASSWORD'

export const RELEASE_GPG_PASSPHRASE_ENV: string = 'GPG_PASSPHRASE'

export const RELEASE_NPM_TOKEN: ReleaseToken = {
  name: RELEASE_NPM_TOKEN_ENV,
  where: `npmjs.com, Access Tokens: a granular token with read and write on ${PRODUCT_PACKAGE_PREFIX}* and the two-factor bypass`,
}

export const RELEASE_TOKENS: Record<ReleaseOnly, ReleaseToken[]> = {
  [RELEASE_ONLY.SDK]: [RELEASE_NPM_TOKEN],
  [RELEASE_ONLY.CLI]: [RELEASE_NPM_TOKEN],
  [RELEASE_ONLY.PYTHON]: [
    {
      name: RELEASE_UV_TOKEN_ENV,
      where: `pypi.org, Account settings, API tokens: a token for the project ${PRODUCT_PYPI_PACKAGE}`,
    },
  ],
  [RELEASE_ONLY.RUBY]: [
    {
      name: RELEASE_GEM_TOKEN_ENV,
      where: `rubygems.org, Settings, API keys: a key with the Push rubygem scope for the gem ${PRODUCT_RUBY_GEM}. While the account's multi-factor level is UI and API, every push asks for a code and the run stops there; UI and gem signin lets the key push`,
    },
  ],
  [RELEASE_ONLY.GO]: [],
  [RELEASE_ONLY.PHP]: [],
  [RELEASE_ONLY.LARAVEL]: [],
  [RELEASE_ONLY.JAVA]: [
    {
      name: RELEASE_CENTRAL_USER_ENV,
      where: 'central.sonatype.com, View Account, Generate User Token: the username it shows',
    },
    {
      name: RELEASE_CENTRAL_PASSWORD_ENV,
      where: 'the same user token: the password it shows',
    },
  ],
  [RELEASE_ONLY.DOTNET]: [
    {
      name: RELEASE_NUGET_TOKEN_ENV,
      where: `nuget.org, API Keys: a key that pushes new versions, with the glob pattern ${PRODUCT_NUGET_PACKAGE}`,
    },
  ],
  [RELEASE_ONLY.RUST]: [
    {
      name: RELEASE_CARGO_TOKEN_ENV,
      where: `crates.io, Account Settings, API Tokens: a token with the publish-update scope for the crate ${PRODUCT_CRATE}`,
    },
  ],
  [RELEASE_ONLY.SERVER]: [RELEASE_NPM_TOKEN],
}

export const RELEASE_TOKEN_NAMES: string[] = [
  RELEASE_NPM_TOKEN_ENV,
  RELEASE_UV_TOKEN_ENV,
  RELEASE_GEM_TOKEN_ENV,
  RELEASE_NUGET_TOKEN_ENV,
  RELEASE_CARGO_TOKEN_ENV,
  RELEASE_CENTRAL_USER_ENV,
  RELEASE_CENTRAL_PASSWORD_ENV,
  RELEASE_GPG_PASSPHRASE_ENV,
]

export const RELEASE_STRIPPED_NAMES: string[] = [
  ...RELEASE_TOKEN_NAMES,
  ...Object.keys(RELEASE_TOKEN_RENAMES),
  RELEASE_NPMRC_TOKEN_ENV,
]

export const RELEASE_GPG_PASSPHRASE: ReleaseToken = {
  name: RELEASE_GPG_PASSPHRASE_ENV,
  where: `optional: the passphrase of the GPG key of ${PRODUCT_SUPPORT_EMAIL}, which signs the Java SDK. Without it, gpg asks for it in a window of its own, which only someone at the Mac can answer`,
}

export const releaseTokenLine = (token: ReleaseToken, set: boolean): string =>
  set
    ? `set      ${token.name}`
    : `empty    ${token.name}: ${token.where}.\n         ${releaseTokenCommand(token.name)}`

export const RELEASE_TOKENS_TITLE: string = `The tokens a release reads from envless (project ${RELEASE_ENVLESS_PROJECT}, environment ${RELEASE_ENVLESS_ENVIRONMENT}), by name, never their values:`

export const RELEASE_ENVLESS_LOCAL: string = 'local'

export const RELEASE_ENVLESS_LOCAL_NAME: string = 'Local'

export const RELEASE_ENVLESS_ENVIRONMENTS: string[] = [RELEASE_ENVLESS_ENVIRONMENT, RELEASE_ENVLESS_LOCAL]

export const RELEASE_ENVLESS_SCOPE: string[] = [
  '--workspace',
  RELEASE_ENVLESS_WORKSPACE,
  '--product',
  PRODUCT_SLUG,
  '--project',
  RELEASE_ENVLESS_PROJECT,
]

export const RELEASE_ENVLESS_QUIET: Record<string, string> = { ENVLESS_NO_TYPES_SYNC: '1' }

export const RELEASE_ENVLESS_ENV_LIST: string[] = ['env', 'list']

export const RELEASE_ENVLESS_LOCAL_CREATE: string[] = [
  'env',
  'create',
  RELEASE_ENVLESS_LOCAL_NAME,
  '--slug',
  RELEASE_ENVLESS_LOCAL,
  ...RELEASE_ENVLESS_SCOPE,
]

export const RELEASE_TOKEN_VALUES: string = 'scripts/release/token-values.ts'

export const releaseLocalCreated = (): string =>
  `Made the environment ${RELEASE_ENVLESS_LOCAL} in the envless project ${RELEASE_ENVLESS_PROJECT}.`

export const RELEASE_TOKEN_MOVE: string = 'scripts/release/token-move.ts'

export const releaseRemoveByHand = (from: string, to: string, environment: string): string =>
  `${to} holds the token in ${environment}, but envless asks for a verification code to remove ${from}, which only an interactive terminal can answer. Remove it in your own terminal (it asks for the code) or in the envless dashboard:\n  envless var rm ${from} ${RELEASE_ENVLESS_SCOPE.join(' ')} --env ${environment} --yes`

export const RELEASE_NPM_WHOAMI_URL: string = 'https://registry.npmjs.org/-/whoami'

export const releaseNpmAnswer = (user: string | null): string =>
  user === null
    ? `npm refuses the ${RELEASE_NPM_TOKEN_ENV} in envless: it is expired, revoked or mistyped.`
    : `npm takes ${RELEASE_NPM_TOKEN_ENV} as ${user}.`

export const releaseTokenMoved = (from: string, to: string, environment: string): string =>
  `Moved ${from} to ${to} in ${environment}, keeping a value that was set, and removed ${from}.`

export const releaseNamesAdded = (names: string[], environment: string): string =>
  `Added ${names.join(', ')} to ${environment}, each with an empty value.`

export const releaseLocalLine = (name: string, set: boolean): string =>
  `${set ? 'set    ' : 'empty  '}  ${name}`

export const RELEASE_LOCAL_TITLE: string = `The same names in the environment ${RELEASE_ENVLESS_LOCAL}, which no release reads:`

export const releaseMissingTokens = (tokens: ReleaseToken[]): string =>
  [
    `a token is empty in envless (project ${RELEASE_ENVLESS_PROJECT}, environment ${RELEASE_ENVLESS_ENVIRONMENT}). Make each on its registry, then set it with the command under it, which asks for the value, or in the envless dashboard:`,
    ...tokens.map((token) => releaseTokenLine(token, false)),
  ].join('\n')

export const RELEASE_NPM_CONFIG_ENV: string = 'NPM_CONFIG_USERCONFIG'

export const RELEASE_NPMRC_PREFIX: string = `${PRODUCT_SLUG}-npmrc-`

export const RELEASE_NPMRC_FILE: string = '.npmrc'

export const RELEASE_NPMRC_LINE: string = `//registry.npmjs.org/:_authToken=\${${RELEASE_NPMRC_TOKEN_ENV}}\n`

export const RELEASE_NPMRC_MODE: number = 0o600

export const RELEASE_VIEW_TRIES: number = 10

export const RELEASE_VIEW_WAIT_MS: number = 3_000

export const RELEASE_WHOAMI: string[] = ['npm', 'whoami']

export const RELEASE_BUN_NODE_MARK: string = 'bun-node-'

export const RELEASE_NO_NODE: string =
  'Node.js is not on the PATH outside Bun, and the smoke tests run the packages on Node. Install it, with nvm or Homebrew, and run this again.'

export const RELEASE_ANONYMOUS_NPMRC: string = 'anonymous.npmrc'

export const releaseDrift = (name: string, here: string, pushed: string): string =>
  `the ${name} is ${here} in your working copy but ${pushed} in ${RELEASE_REMOTE}/${RELEASE_BRANCH}, and only what is pushed gets published. Commit and push first, then run this again.`

export const releaseWanted = (name: ReleaseOnly, only: ReleaseOnly | null): boolean =>
  only === null || only === name

export const releaseNothing = (only: ReleaseOnly | null): string =>
  only === null
    ? 'every package is already marked as published at the version in the code. Raise a version and add its changelog entry first.'
    : `the ${RELEASE_NAMES[only]} is already marked as published at the version in the code. Raise its version and add its changelog entry first.`

export const RELEASE_ALL_OUT: string =
  'every package that is ready is already on its registry. Set published on its changelog entry and record it, as docs/dashboard.md says in Releasing, step 5.'

export const RELEASE_GO_REPOSITORY_URL: string = `https://${PRODUCT_GO_MODULE}`

export const RELEASE_REGISTRIES: Record<ReleaseOnly, string> = {
  [RELEASE_ONLY.SDK]: 'npm',
  [RELEASE_ONLY.CLI]: 'npm',
  [RELEASE_ONLY.PYTHON]: 'PyPI',
  [RELEASE_ONLY.RUBY]: 'RubyGems',
  [RELEASE_ONLY.GO]: RELEASE_GO_REPOSITORY_URL,
  [RELEASE_ONLY.PHP]: PRODUCT_PHP_REPOSITORY_URL,
  [RELEASE_ONLY.LARAVEL]: PRODUCT_LARAVEL_REPOSITORY_URL,
  [RELEASE_ONLY.JAVA]: 'Maven Central',
  [RELEASE_ONLY.DOTNET]: 'NuGet',
  [RELEASE_ONLY.RUST]: 'crates.io',
  [RELEASE_ONLY.SERVER]: 'npm',
}

export const releaseAlreadyOut = (part: ReleaseOnly, version: string): string =>
  `The ${RELEASE_NAMES[part]} ${version} is already on ${RELEASE_REGISTRIES[part]}, so it is not uploaded again.`

export const releaseUnasked = (part: ReleaseOnly, version: string): string =>
  `${RELEASE_REGISTRIES[part]} did not say whether it has the ${RELEASE_NAMES[part]} ${version}. Check the network and run this again.`

export const RELEASE_PACKAGE_NAMES: Record<ReleaseOnly, string> = {
  [RELEASE_ONLY.SDK]: PRODUCT_PACKAGE,
  [RELEASE_ONLY.CLI]: RELEASE_CLI_PACKAGE,
  [RELEASE_ONLY.PYTHON]: PRODUCT_PYPI_PACKAGE,
  [RELEASE_ONLY.RUBY]: PRODUCT_RUBY_GEM,
  [RELEASE_ONLY.GO]: PRODUCT_GO_MODULE,
  [RELEASE_ONLY.PHP]: PRODUCT_PACKAGIST_PACKAGE,
  [RELEASE_ONLY.LARAVEL]: PRODUCT_LARAVEL_PACKAGE,
  [RELEASE_ONLY.JAVA]: PRODUCT_MAVEN_PACKAGE,
  [RELEASE_ONLY.DOTNET]: PRODUCT_NUGET_PACKAGE,
  [RELEASE_ONLY.RUST]: PRODUCT_CRATE,
  [RELEASE_ONLY.SERVER]: PRODUCT_SERVER_PACKAGE,
}

export const RELEASE_TAG_LANGUAGES: Record<ReleaseOnly, string> = {
  [RELEASE_ONLY.SDK]: '',
  [RELEASE_ONLY.CLI]: '',
  [RELEASE_ONLY.PYTHON]: ' for Python',
  [RELEASE_ONLY.RUBY]: ' for Ruby',
  [RELEASE_ONLY.GO]: ' for Go',
  [RELEASE_ONLY.PHP]: ' for PHP',
  [RELEASE_ONLY.LARAVEL]: ' for Laravel',
  [RELEASE_ONLY.JAVA]: ' for Java',
  [RELEASE_ONLY.DOTNET]: ' for .NET',
  [RELEASE_ONLY.RUST]: ' for Rust',
  [RELEASE_ONLY.SERVER]: '',
}

export const RELEASE_LANGUAGE_PARTS: ReleaseLanguage[] = [
  RELEASE_ONLY.PYTHON,
  RELEASE_ONLY.RUBY,
  RELEASE_ONLY.GO,
  RELEASE_ONLY.PHP,
  RELEASE_ONLY.LARAVEL,
  RELEASE_ONLY.JAVA,
  RELEASE_ONLY.DOTNET,
  RELEASE_ONLY.RUST,
]

export const releaseTag = (part: ReleaseOnly, version: string): string => `${part}-v${version}`

export const releaseTagMessage = (part: ReleaseOnly, version: string): string =>
  `${RELEASE_PACKAGE_NAMES[part]} ${version}${RELEASE_TAG_LANGUAGES[part]}`

export const releaseTagRef = (tag: string): string => `refs/tags/${tag}`

export const releaseUploaded = (part: ReleaseOnly, version: string, where: string, tag: string): string =>
  `  ${releaseTagMessage(part, version)}: ${where}, tag ${tag}`

export const RELEASE_ASK_TIMEOUT_MS: number = 20_000

export const RELEASE_HTTP_CREATED: number = 201

export const RELEASE_HTTP_FORBIDDEN: number = 403

export const RELEASE_HTTP_NOT_FOUND: number = 404

export const RELEASE_ABSENT: number[] = [RELEASE_HTTP_NOT_FOUND]

export const RELEASE_GEM_ABSENT: number[] = [RELEASE_HTTP_FORBIDDEN, RELEASE_HTTP_NOT_FOUND]

export const RELEASE_LS_REMOTE_NONE: number = 2

export const RELEASE_NPM_ABBREVIATED: string = 'application/vnd.npm.install-v1+json'

export const releaseNpmDocument = (name: string): string =>
  `https://registry.npmjs.org/${name.replace('/', '%2f')}`

export const RELEASE_PYPI_DOCUMENT: string = `https://pypi.org/pypi/${PRODUCT_PYPI_PACKAGE}/json`

export const releaseGemFile = (version: string): string =>
  `https://rubygems.org/downloads/${releaseRubyGem(version)}`

export const RELEASE_NUGET_INDEX: string = `https://api.nuget.org/v3-flatcontainer/${PRODUCT_NUGET_PACKAGE.toLowerCase()}/index.json`

export const releaseCratePrefix = (name: string): string => {
  if (name.length < 3) return String(name.length)
  if (name.length === 3) return `3/${name.slice(0, 1)}`
  return `${name.slice(0, 2)}/${name.slice(2, 4)}`
}

export const RELEASE_CRATE_INDEX: string = `https://index.crates.io/${releaseCratePrefix(PRODUCT_CRATE)}/${PRODUCT_CRATE}`

export const RELEASE_MAVEN_PATH: string[] = [...PRODUCT_MAVEN_GROUP.split('.'), PRODUCT_MAVEN_ARTIFACT]

export const RELEASE_MAVEN_METADATA: string = `https://repo1.maven.org/maven2/${RELEASE_MAVEN_PATH.join('/')}/maven-metadata.xml`

export const releaseMavenVersion = (version: string): string => `<version>${version}</version>`

export const releaseMavenFolder = (version: string): string[] => [...RELEASE_MAVEN_PATH, version]

export const RELEASE_PACKAGIST_DOCUMENT: string = `https://repo.packagist.org/p2/${PRODUCT_PACKAGIST_PACKAGE}.json`

export const releasePackagistVersion = (version: string): string => `v${version}`

export const RELEASE_PACKAGIST_TRIES: number = 60

export const RELEASE_PACKAGIST_WAIT_MS: number = 10_000

export const releasePackagistLate = (version: string): string =>
  `Packagist does not list ${PRODUCT_PACKAGIST_PACKAGE} ${version} after ten minutes, and the Laravel package requires it. Run bun run release:publish laravel again once https://packagist.org/packages/${PRODUCT_PACKAGIST_PACKAGE} lists it.`

export const RELEASE_GIT_FOLDER: string = '.git'

export const RELEASE_GIT_ADD: string[] = ['git', 'add', '--all']

export const RELEASE_REPOSITORIES: string = 'repositories'

export const RELEASE_PUBLISH_WORK: string = '.release-publish'

export const releaseRepositoryCommit = (version: string): string => `chore(release): ${version}`

export const releaseRepositoryTag = (version: string): string => `v${version}`

export const releaseRepositoryPush = (version: string): string[] => [
  'git',
  'push',
  '--atomic',
  RELEASE_REMOTE,
  `HEAD:refs/heads/${RELEASE_BRANCH}`,
  releaseTagRef(releaseRepositoryTag(version)),
]

export const releaseRepositoryWhere = (url: string, version: string, reader: string): string =>
  `tagged ${releaseRepositoryTag(version)} in ${url}, which ${reader}`

export const RELEASE_GO_READER: string = 'proxy.golang.org fetches on the first request for it'

export const RELEASE_PACKAGIST_READER: string = 'Packagist reads through its GitHub hook'

export const RELEASE_UV_PUBLISH: string[] = ['publish', '--check-url', 'https://pypi.org/simple/']

export const RELEASE_NO_UV: string =
  'uv is not on the PATH, and it uploads the Python SDK to PyPI. Install it (brew install uv), or release the other packages by name.'

export const RELEASE_GEM_PUSH: string = 'push'

export const releaseNugetPush = (nupkg: string, key: string): string[] => [
  'nuget',
  'push',
  nupkg,
  '--api-key',
  key,
  '--source',
  RELEASE_DOTNET_SOURCE,
  '--skip-duplicate',
]

export const RELEASE_NUGET_WHERE: string = 'on NuGet, which validates and indexes it within minutes'

export const RELEASE_NPM_WHERE: string = 'on npm'

export const RELEASE_PYPI_WHERE: string = 'on PyPI'

export const RELEASE_GEM_WHERE: string = 'on RubyGems'

export const RELEASE_CRATE_WHERE: string = 'on crates.io'

export const RELEASE_CARGO_PUBLISH: string[] = ['publish', '--locked']

export const RELEASE_CENTRAL_STATES: ReleaseCentralStates = {
  PENDING: 'PENDING',
  VALIDATING: 'VALIDATING',
  VALIDATED: 'VALIDATED',
  PUBLISHING: 'PUBLISHING',
  PUBLISHED: 'PUBLISHED',
  FAILED: 'FAILED',
}

export const RELEASE_CENTRAL_SETTLED: ReleaseCentralState[] = [
  RELEASE_CENTRAL_STATES.PUBLISHING,
  RELEASE_CENTRAL_STATES.PUBLISHED,
  RELEASE_CENTRAL_STATES.FAILED,
]

export const RELEASE_CENTRAL_ACCEPTED: ReleaseCentralState[] = [
  RELEASE_CENTRAL_STATES.PUBLISHING,
  RELEASE_CENTRAL_STATES.PUBLISHED,
]

export const RELEASE_CENTRAL_ORIGIN: string = 'https://central.sonatype.com'

export const RELEASE_CENTRAL_PUBLISHING: string = 'AUTOMATIC'

export const releaseCentralUpload = (origin: string, version: string): string =>
  `${origin}/api/v1/publisher/upload?name=${encodeURIComponent(`${PRODUCT_MAVEN_PACKAGE}:${version}`)}&publishingType=${RELEASE_CENTRAL_PUBLISHING}`

export const releaseCentralStatus = (origin: string, id: string): string =>
  `${origin}/api/v1/publisher/status?id=${encodeURIComponent(id)}`

export const releaseCentralToken = (user: string, password: string): string =>
  Buffer.from(`${user}:${password}`).toString('base64')

export const releaseCentralAuthorization = (token: string): string => `Bearer ${token}`

export const RELEASE_CENTRAL_FIELD: string = 'bundle'

export const RELEASE_CENTRAL_TRIES: number = 120

export const RELEASE_CENTRAL_WAIT_MS: number = 5_000

export const RELEASE_CENTRAL_SUMS: Bun.SupportedCryptoAlgorithms[] = ['md5', 'sha1', 'sha256', 'sha512']

export const RELEASE_CENTRAL_FILES: string[] = [...RELEASE_JAVA_BUILT, RELEASE_JAVA_POM]

export const RELEASE_CENTRAL_STAGE: string = 'central'

export const RELEASE_CENTRAL_TOP: string = RELEASE_MAVEN_PATH[0] ?? PRODUCT_MAVEN_GROUP

export const RELEASE_CENTRAL_BUNDLE: string = '-bundle.zip'

export const RELEASE_ZIP: string[] = ['-q', '-r', '-D', '-X']

export const RELEASE_SIGNATURE: string = '.asc'

export const RELEASE_GPG_SIGN: string[] = [
  '--yes',
  '--armor',
  '--detach-sign',
  '--local-user',
  PRODUCT_SUPPORT_EMAIL,
  '--output',
]

export const RELEASE_GPG_VERIFY: string = '--verify'

export const RELEASE_GPG_LOOPBACK: string[] = ['--batch', '--pinentry-mode', 'loopback', '--passphrase-fd', '0']

export const RELEASE_GPG_KEY: string[] = ['--list-secret-keys', PRODUCT_SUPPORT_EMAIL]

export const RELEASE_NO_SIGNING: string = `gpg with a secret key for ${PRODUCT_SUPPORT_EMAIL}, and zip, are needed to sign and bundle the Java SDK for Maven Central, and one of them is not on this machine. Install them, or release the other packages by name.`

export const releaseCentralRefused = (status: number, said: string): string =>
  `Maven Central refused the bundle (HTTP ${status}): ${said || 'it gave no reason'}`

export const releaseCentralFailed = (id: string, errors: unknown): string =>
  `Maven Central did not take deployment ${id}: ${JSON.stringify(errors ?? null)}. See ${RELEASE_CENTRAL_ORIGIN}/publishing/deployments`

export const releaseCentralLate = (id: string): string =>
  `Maven Central has not finished checking deployment ${id} after ten minutes, so it was not tagged here. Watch it at ${RELEASE_CENTRAL_ORIGIN}/publishing/deployments: once it is published, tag this commit java-v and the version by hand, and if it failed, run bun run release:publish java again.`

export const releaseCentralWhere = (id: string): string =>
  `on Maven Central as deployment ${id}, which reaches repo1.maven.org in about 10 to 30 minutes`

export const releasePending = (label: string, name: string, version: string): string =>
  `npm took the ${label} ${version} and is checking it for malware before anyone can install it: its Versions tab says Validating, and a package that is new also gets a public placeholder version, 0.0.0-stage, which npm makes itself. The check takes minutes, sometimes most of an hour. Do not publish it again. When it ends the version is published by itself; if it waits under Staged Packages in your npm account settings instead, approve it there. Watch https://www.npmjs.com/package/${name}?activeTab=versions`

export const RELEASE_TOKEN_REFUSED: string = `npm does not take the ${RELEASE_NPM_TOKEN_ENV} in envless (project ${RELEASE_ENVLESS_PROJECT}, environment ${RELEASE_ENVLESS_ENVIRONMENT}): it is expired, revoked or mistyped. Make a granular token on npmjs.com with read and write on ${PRODUCT_PACKAGE_PREFIX}* and the two-factor bypass, and set it again with: ${releaseTokenCommand(RELEASE_NPM_TOKEN_ENV)}`

const releaseBuilt = (state: ReleaseState, tarballs: ReleasePacked): string[] => [
  ...(tarballs.sdk ? [`  ${RELEASE_NAMES[RELEASE_ONLY.SDK]} ${state.sdk.code}: ${tarballs.sdk}`] : []),
  ...(tarballs.cli ? [`  ${RELEASE_NAMES[RELEASE_ONLY.CLI]} ${state.cli.code}: ${tarballs.cli}`] : []),
  ...(tarballs.server ? [`  ${RELEASE_NAMES[RELEASE_ONLY.SERVER]} ${state.server.code}: ${tarballs.server}`] : []),
  ...RELEASE_LANGUAGE_PARTS.flatMap((part) =>
    tarballs[part].map((file) => `  ${RELEASE_NAMES[part]} ${state[part].code}: ${file}`),
  ),
]

export const releaseSummary = (
  commit: string,
  state: ReleaseState,
  tarballs: ReleasePacked,
  outcomes: ReleaseOutcome[],
  out: ReleaseOnly[],
  publishing: boolean,
): string[] =>
  publishing
    ? [
        '',
        `The release ran on ${commit}.`,
        ...(outcomes.length > 0
          ? ['Uploaded, each with its tag on GitHub:', ...outcomes.map((outcome) => outcome.line)]
          : []),
        ...(out.length > 0
          ? [
              'On its registry before this run, so neither uploaded nor tagged here:',
              ...out.map((part) => `  ${releaseTagMessage(part, state[part].code)}`),
            ]
          : []),
        '',
        'Next, once each registry serves its version (docs/dashboard.md, Releasing, step 5): set published on each changelog entry released, run bun run sdk:surface sdk or cli, or bun run sdk:published and the name, in apps/api for each package, commit, and push main. Then make each GitHub release with gh release create and its tag, with --verify-tag.',
        ...(outcomes.some((outcome) => outcome.part === RELEASE_ONLY.CLI)
          ? [
              `List the new CLI in the MCP Registry: mcp-publisher validate, then mcp-publisher publish, in packages/cli. The first time, sign in with the DNS of ${PRODUCT_DOMAIN} (Releasing, step 6).`,
            ]
          : []),
      ]
    : [
        '',
        `The release check passed on ${commit}.`,
        ...releaseBuilt(state, tarballs),
        '',
        'bun run release:publish uploads every one of them to its registry and tags this commit for each, and bun run release:publish with a name uploads that package alone (docs/dashboard.md, Releasing, step 4).',
      ]

export const RELEASE_TEST_VERSION: string = '9.8.7'

export const RELEASE_TEST_IDENTITY: Record<string, string> = {
  GIT_CONFIG_GLOBAL: devNull,
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Release Check',
  GIT_AUTHOR_EMAIL: 'release-check@example.com',
  GIT_COMMITTER_NAME: 'Release Check',
  GIT_COMMITTER_EMAIL: 'release-check@example.com',
}

export const RELEASE_TEST_BRANCH: string = `--initial-branch=${RELEASE_BRANCH}`

export const RELEASE_TEST_OLD_FILE: string = 'old.txt'

export const RELEASE_TEST_NEW_FILE: string = 'new.txt'

export const RELEASE_TEST_HIDDEN_FILE: string = '.gitattributes'

export const RELEASE_TEST_REMOTE: string = 'remote.git'

export const RELEASE_TEST_COPY: string = `${PRODUCT_SLUG}-go`

export const RELEASE_TEST_DEPLOYMENT: string = 'deployment-1'

export const RELEASE_TEST_USER: string = 'portal-user'

export const RELEASE_TEST_PASSWORD: string = 'portal-password'

export const RELEASE_TEST_STATES: ReleaseCentralState[] = [
  RELEASE_CENTRAL_STATES.PENDING,
  RELEASE_CENTRAL_STATES.VALIDATING,
  RELEASE_CENTRAL_STATES.PUBLISHING,
]

export const RELEASE_TEST_CRATES: Record<string, string> = {
  a: '1',
  ab: '2',
  abc: '3/a',
  serde: 'se/rd',
}

export const RELEASE_TEST_BUNDLE_FILES: number = 24

export const RELEASE_TEST_JAR: string = `${PRODUCT_MAVEN_ARTIFACT}-${RELEASE_TEST_VERSION}${RELEASE_JAVA_JAR}`

export const RELEASE_TEST_HOST: string = '127.0.0.1'

export const RELEASE_TEST_BAD_REQUEST: number = 400
