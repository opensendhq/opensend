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
} from '@api/constants/product-config'
import { SDK_GO_FILES, SDK_GO_FLOOR, SDK_GO_ROOT } from '@api/constants/sdk-go'
import {
  SDK_LARAVEL_FRAMEWORKS,
  SDK_LARAVEL_PROVIDER,
  SDK_LARAVEL_ROOT,
} from '@api/constants/sdk-laravel'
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

import type {
  ReleaseLaravelManifest,
  ReleaseOnly,
  ReleaseOnlys,
  ReleasePacked,
  ReleaseTagged,
  ReleaseState,
  ReleaseStep,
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

export const RELEASE_NO_JAVA: string = `A JDK ${SDK_JAVA_FLOOR} or newer (java and javac on the PATH, or JAVA_HOME) and Maven (mvn on the PATH) were not found, and the Java SDK is tested and built with them. Install them, or check one package with bun run release:check sdk, cli, python, ruby, go or php.`

export const RELEASE_JAVA_BY_HAND: string = `The Java SDK is not published by this script: build and check it with bun run release:check java. A version reaches Maven Central signed with the owner's key and uploaded with his token, which only he does.`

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

export const RELEASE_DOTNET_BY_HAND: string = `The .NET SDK is not published by this script: build and check it with bun run release:check dotnet. A version reaches NuGet with the owner's key, which only he holds.`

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

export const RELEASE_RUST_BY_HAND: string = `The Rust SDK is not published by this script: build and check it with bun run release:check rust. A version reaches crates.io with the owner's token, which only he holds.`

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

export const RELEASE_PYTHON_BY_HAND: string =
  'The Python SDK is not published by this script: build and check it with bun run release:check python, then upload what it built to PyPI from your own machine.'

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

export const RELEASE_RUBY_BY_HAND: string =
  'The Ruby SDK is not published by this script: build and check it with bun run release:check ruby, then put the gem it built on RubyGems from your own machine.'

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

export const RELEASE_GO_BY_HAND: string = `The Go SDK is not published by this script: build and check it with bun run release:check go. A Go module is published by a version tag in the public repository at its module path, ${PRODUCT_GO_MODULE}, which only the owner makes and tags.`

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

export const RELEASE_PHP_BY_HAND: string = `The PHP SDK is not published by this script: build and check it with bun run release:check php. Packagist reads the public repository ${PRODUCT_PHP_REPOSITORY_URL}, and a version is a tag there, which only the owner pushes.`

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

export const RELEASE_LARAVEL_BY_HAND: string = `The Laravel package is not published by this script: build and check it with bun run release:check laravel. Packagist reads the public repository ${PRODUCT_LARAVEL_REPOSITORY_URL}, and a version is a tag there, which only the owner pushes.`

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

export const RELEASE_NPM_TOKEN_ENV: string = 'NPM_TOKEN'

export const RELEASE_NPM_CONFIG_ENV: string = 'NPM_CONFIG_USERCONFIG'

export const RELEASE_NPMRC_PREFIX: string = `${PRODUCT_SLUG}-npmrc-`

export const RELEASE_NPMRC_FILE: string = '.npmrc'

export const RELEASE_NPMRC_LINE: string = `//registry.npmjs.org/:_authToken=\${${RELEASE_NPM_TOKEN_ENV}}\n`

export const RELEASE_NPMRC_MODE: number = 0o600

export const RELEASE_VIEW_TRIES: number = 10

export const RELEASE_VIEW_WAIT_MS: number = 3_000

export const RELEASE_NO_TOKEN: string = `${RELEASE_NPM_TOKEN_ENV} is empty in envless (project sdk, environment prod). Set it with: envless var set ${RELEASE_NPM_TOKEN_ENV} --workspace bfzli --product opensend --project sdk --env prod`

export const RELEASE_WHOAMI: string[] = ['npm', 'whoami']

export const RELEASE_BUN_NODE_MARK: string = 'bun-node-'

export const RELEASE_NO_NODE: string =
  'Node.js is not on the PATH outside Bun, and the smoke tests run the packages on Node. Install it, with nvm or Homebrew, and run this again.'

export const RELEASE_ANONYMOUS_NPMRC: string = 'anonymous.npmrc'

export const releaseDrift = (name: string, here: string, pushed: string): string =>
  `the ${name} is ${here} in your working copy but ${pushed} in ${RELEASE_REMOTE}/${RELEASE_BRANCH}, and only what is pushed gets published. Commit and push first, then run this again.`

export const RELEASE_NPM_PARTS: ReleaseOnly[] = [
  RELEASE_ONLY.SDK,
  RELEASE_ONLY.CLI,
  RELEASE_ONLY.SERVER,
]

export const releaseWanted = (
  name: ReleaseOnly,
  only: ReleaseOnly | null,
  publishing: boolean,
): boolean => (only === null ? !publishing || RELEASE_NPM_PARTS.includes(name) : only === name)

export const releaseNothing = (only: ReleaseOnly | null): string =>
  only === null
    ? 'every package is already marked as published at the version in the code. Raise a version and add its changelog entry first.'
    : `the ${RELEASE_NAMES[only]} is already marked as published at the version in the code. Raise its version and add its changelog entry first.`

const pythonSummary = (commit: string, state: ReleaseState, files: string[]): string[] =>
  files.length === 0
    ? []
    : [
        '',
        `Python SDK ${state.python.code}, ${PRODUCT_PYPI_PACKAGE} on PyPI:`,
        ...files.map((file) => `  ${file}`),
        'This script uploads nothing to PyPI. Upload these two files from your own machine with the tool and the account you choose. Once PyPI serves the version to everyone, tag the commit, set published on its changelog entry, record its files in apps/api, commit, and push main with the tag:',
        `  git tag -a python-v${state.python.code} ${commit} -m "${PRODUCT_PYPI_PACKAGE} ${state.python.code} for Python"`,
        `  bun run sdk:published ${RELEASE_ONLY.PYTHON}`,
        `  git push ${RELEASE_REMOTE} ${RELEASE_BRANCH} python-v${state.python.code}`,
      ]

const rubySummary = (commit: string, state: ReleaseState, files: string[]): string[] =>
  files.length === 0
    ? []
    : [
        '',
        `Ruby SDK ${state.ruby.code}, ${PRODUCT_RUBY_GEM} on RubyGems:`,
        ...files.map((file) => `  ${file}`),
        'This script puts nothing on RubyGems. Put this gem there from your own machine with the account you choose. Once RubyGems serves the version to everyone, tag the commit, set published on its changelog entry, record its files in apps/api, commit, and push main with the tag:',
        `  git tag -a ruby-v${state.ruby.code} ${commit} -m "${PRODUCT_RUBY_GEM} ${state.ruby.code} for Ruby"`,
        `  bun run sdk:published ${RELEASE_ONLY.RUBY}`,
        `  git push ${RELEASE_REMOTE} ${RELEASE_BRANCH} ruby-v${state.ruby.code}`,
      ]

const javaSummary = (commit: string, state: ReleaseState, files: string[]): string[] =>
  files.length === 0
    ? []
    : [
        '',
        `Java SDK ${state.java.code}, ${PRODUCT_MAVEN_PACKAGE} on Maven Central:`,
        ...files.map((file) => `  ${file}`),
        `This script puts nothing on Maven Central. Central takes the jar, its sources, its Javadoc and its pom, each signed. Sign and upload them from your own machine, from a clean checkout of this commit: run Maven's deploy goal with the release profile in ${RELEASE_JAVA_FOLDER}, with your GPG key and the token of the Central Portal as the server named central in your Maven settings. Once Maven Central serves the version to everyone, tag the commit, set published on its changelog entry, record its files in apps/api, commit, and push main with the tag:`,
        `  git tag -a java-v${state.java.code} ${commit} -m "${PRODUCT_MAVEN_PACKAGE} ${state.java.code} for Java"`,
        `  bun run sdk:published ${RELEASE_ONLY.JAVA}`,
        `  git push ${RELEASE_REMOTE} ${RELEASE_BRANCH} java-v${state.java.code}`,
      ]

const dotnetSummary = (commit: string, state: ReleaseState, files: string[]): string[] =>
  files.length === 0
    ? []
    : [
        '',
        `.NET SDK ${state.dotnet.code}, ${PRODUCT_NUGET_PACKAGE} on NuGet:`,
        ...files.map((file) => `  ${file}`),
        'This script puts nothing on NuGet. Upload this package from your own machine with your NuGet key. Once NuGet serves the version to everyone, tag the commit, set published on its changelog entry, record its files in apps/api, commit, and push main with the tag:',
        `  git tag -a dotnet-v${state.dotnet.code} ${commit} -m "${PRODUCT_NUGET_PACKAGE} ${state.dotnet.code} for .NET"`,
        `  bun run sdk:published ${RELEASE_ONLY.DOTNET}`,
        `  git push ${RELEASE_REMOTE} ${RELEASE_BRANCH} dotnet-v${state.dotnet.code}`,
      ]

const rustSummary = (commit: string, state: ReleaseState, files: string[]): string[] =>
  files.length === 0
    ? []
    : [
        '',
        `Rust SDK ${state.rust.code}, ${PRODUCT_CRATE} on crates.io:`,
        ...files.map((file) => `  ${file}`),
        `This script puts nothing on crates.io. Cargo uploads from the source, not from this file: at this commit, in ${RELEASE_RUST_FOLDER}, run cargo publish with your crates.io token, which packs the same files again and uploads them. Once crates.io serves the version to everyone, tag the commit, set published on its changelog entry, record its files in apps/api, commit, and push main with the tag:`,
        `  git tag -a rust-v${state.rust.code} ${commit} -m "${PRODUCT_CRATE} ${state.rust.code} for Rust"`,
        `  bun run sdk:published ${RELEASE_ONLY.RUST}`,
        `  git push ${RELEASE_REMOTE} ${RELEASE_BRANCH} rust-v${state.rust.code}`,
      ]

const goSummary = (commit: string, state: ReleaseState, files: string[]): string[] =>
  files.length === 0
    ? []
    : [
        '',
        `Go SDK ${state.go.code}, ${PRODUCT_GO_MODULE}:`,
        ...files.map((file) => `  ${file}`),
        `This script publishes nothing. A Go module is published by a version tag in the public repository at its module path, https://${PRODUCT_GO_MODULE}. Put the files of this folder at the root of a clone of it, in place of the ones there, commit, tag that commit v${state.go.code} and push the tag there. Once proxy.golang.org serves the version, tag this commit, set published on its changelog entry, record its files in apps/api, commit, and push main with the tag:`,
        `  git tag -a go-v${state.go.code} ${commit} -m "${PRODUCT_GO_MODULE} ${state.go.code} for Go"`,
        `  bun run sdk:published ${RELEASE_ONLY.GO}`,
        `  git push ${RELEASE_REMOTE} ${RELEASE_BRANCH} go-v${state.go.code}`,
      ]

const phpSummary = (commit: string, state: ReleaseState, files: string[]): string[] =>
  files.length === 0
    ? []
    : [
        '',
        `PHP SDK ${state.php.code}, ${PRODUCT_PACKAGIST_PACKAGE} on Packagist:`,
        ...files.map((file) => `  ${file}`),
        `This script publishes nothing. Packagist reads the public repository ${PRODUCT_PHP_REPOSITORY_URL}: put the files of this folder at the root of a clone of it, in place of the ones there, commit, tag that commit v${state.php.code} and push the tag there. The first time, submit the repository's address on packagist.org. Once Packagist lists the version, tag this commit, set published on its changelog entry, record its files in apps/api, commit, and push main with the tag:`,
        `  git tag -a php-v${state.php.code} ${commit} -m "${PRODUCT_PACKAGIST_PACKAGE} ${state.php.code} for PHP"`,
        `  bun run sdk:published ${RELEASE_ONLY.PHP}`,
        `  git push ${RELEASE_REMOTE} ${RELEASE_BRANCH} php-v${state.php.code}`,
      ]

const laravelSummary = (commit: string, state: ReleaseState, files: string[]): string[] =>
  files.length === 0
    ? []
    : [
        '',
        `Laravel package ${state.laravel.code}, ${PRODUCT_LARAVEL_PACKAGE} on Packagist, for Laravel ${SDK_LARAVEL_FRAMEWORKS.join(' and ')}:`,
        ...files.map((file) => `  ${file}`),
        `This script publishes nothing. Packagist reads the public repository ${PRODUCT_LARAVEL_REPOSITORY_URL}: put the files of this folder at the root of a clone of it, in place of the ones there, commit, tag that commit v${state.laravel.code} and push the tag there. The first time, submit the repository's address on packagist.org, once ${PRODUCT_PACKAGIST_PACKAGE} is listed there, since the package requires it. Once Packagist lists the version, tag this commit, set published on its changelog entry, record its files in apps/api, commit, and push main with the tag:`,
        `  git tag -a laravel-v${state.laravel.code} ${commit} -m "${PRODUCT_LARAVEL_PACKAGE} ${state.laravel.code} for Laravel"`,
        `  bun run sdk:published ${RELEASE_ONLY.LARAVEL}`,
        `  git push ${RELEASE_REMOTE} ${RELEASE_BRANCH} laravel-v${state.laravel.code}`,
      ]

export const releasePending = (label: string, name: string, version: string): string =>
  `npm took the ${label} ${version} and is checking it for malware before anyone can install it: its Versions tab says Validating, and a package that is new also gets a public placeholder version, 0.0.0-stage, which npm makes itself. The check takes minutes, sometimes most of an hour. Do not publish it again. When it ends the version is published by itself; if it waits under Staged Packages in your npm account settings instead, approve it there. Watch https://www.npmjs.com/package/${name}?activeTab=versions`

export const RELEASE_TOKEN_REFUSED: string = `npm does not take the ${RELEASE_NPM_TOKEN_ENV} in envless (project sdk, environment prod): it is expired, revoked or mistyped. Make a granular token on npmjs.com with read and write rights on the @open-send scope, and set it again with: envless var set ${RELEASE_NPM_TOKEN_ENV} --workspace bfzli --product opensend --project sdk --env prod`

export const releaseSummary = (
  commit: string,
  state: ReleaseState,
  tarballs: ReleasePacked,
  published: boolean,
): string[] => {
  const tagged: ReleaseTagged[] = [
    ...(tarballs.sdk ? [{ tag: `sdk-v${state.sdk.code}`, name: `${PRODUCT_PACKAGE} ${state.sdk.code}`, part: RELEASE_ONLY.SDK }] : []),
    ...(tarballs.cli ? [{ tag: `cli-v${state.cli.code}`, name: `${RELEASE_CLI_PACKAGE} ${state.cli.code}`, part: RELEASE_ONLY.CLI }] : []),
    ...(tarballs.server
      ? [{ tag: `server-v${state.server.code}`, name: `${PRODUCT_SERVER_PACKAGE} ${state.server.code}`, part: null }]
      : []),
  ]
  const tags = tagged.map((entry) => entry.tag)
  const publish = published
    ? [
        'npm took them:',
        ...(tarballs.sdk ? [`  ${PRODUCT_PACKAGE}@${state.sdk.code}`] : []),
        ...(tarballs.cli ? [`  ${RELEASE_CLI_PACKAGE}@${state.cli.code}`] : []),
        ...(tarballs.server ? [`  ${PRODUCT_SERVER_PACKAGE}@${state.server.code}`] : []),
      ]
    : [
        'Publish them with bun run release:publish, or by hand from your own machine, the SDK first when there are two:',
        ...(tarballs.sdk ? [`  npm publish ${tarballs.sdk} --access public`] : []),
        ...(tarballs.cli ? [`  npm publish ${tarballs.cli} --access public`] : []),
        ...(tarballs.server ? [`  npm publish ${tarballs.server} --access public`] : []),
      ]
  const npm =
    tagged.length === 0
      ? []
      : [
          '',
          ...publish,
          '',
          'Once npm serves them to everyone, tag the commit, set published on the changelog entries you released, record their surface in apps/api, commit, and push main with those tags named one by one. Never push every tag at once: a local tag such as mailbox-history must stay on this machine.',
          ...tagged.map((entry) => `  git tag -a ${entry.tag} ${commit} -m "${entry.name}"`),
          ...tagged.flatMap((entry) => (entry.part ? [`  bun run sdk:surface ${entry.part}`] : [])),
          `  git push ${RELEASE_REMOTE} ${RELEASE_BRANCH} ${tags.join(' ')}`,
        ]
  return [
    '',
    `The release check passed on ${commit}.`,
    ...(!published && tarballs.sdk ? [`  SDK ${state.sdk.code}: ${tarballs.sdk}`] : []),
    ...(!published && tarballs.cli ? [`  CLI ${state.cli.code}: ${tarballs.cli}`] : []),
    ...(!published && tarballs.server ? [`  Server ${state.server.code}: ${tarballs.server}`] : []),
    ...npm,
    ...pythonSummary(commit, state, tarballs.python),
    ...rubySummary(commit, state, tarballs.ruby),
    ...goSummary(commit, state, tarballs.go),
    ...phpSummary(commit, state, tarballs.php),
    ...laravelSummary(commit, state, tarballs.laravel),
    ...javaSummary(commit, state, tarballs.java),
    ...dotnetSummary(commit, state, tarballs.dotnet),
    ...rustSummary(commit, state, tarballs.rust),
    ...(tarballs.cli
      ? [
          '',
          `List this version in the MCP Registry once npm serves it to everyone: run mcp-publisher validate, then mcp-publisher publish, in packages/cli. The first time, sign in with the DNS of ${PRODUCT_DOMAIN}, which needs a key of your own and a TXT record on the apex: docs/dashboard.md, Releasing, step 6, has the commands.`,
        ]
      : []),
  ]
}
