import type {
  CFamilySyntax,
  CommentGitArguments,
  LanguagePattern,
  Languages,
  ScriptDirective,
} from '@/comments/types'

export const LANGUAGES: Languages = {
  SCRIPT: 'script',
  CSS: 'css',
  SQL: 'sql',
  JSON: 'json',
  MARKUP: 'markup',
  SHELL: 'shell',
  YAML: 'yaml',
  TOML: 'toml',
  RUBY: 'ruby',
  PYTHON: 'python',
  PHP: 'php',
  GO: 'go',
  JAVA: 'java',
  CSHARP: 'csharp',
  LINE: 'line',
}

export const LANGUAGE_PATTERNS: LanguagePattern[] = [
  { pattern: /\.[cm]?[jt]sx?$/, language: LANGUAGES.SCRIPT },
  { pattern: /\.css$/, language: LANGUAGES.CSS },
  { pattern: /\.sql(\.after-deploy)?$/, language: LANGUAGES.SQL },
  { pattern: /(\.jsonc?|\.json5|(^|\/)\.prettierrc)$/, language: LANGUAGES.JSON },
  {
    pattern: /\.(svg|html?|xml|csproj|props|targets|slnx|nuspec)(\.dist)?$/,
    language: LANGUAGES.MARKUP,
  },
  { pattern: /(\.(sh|bash|zsh)|(^|\/)\.husky\/[^/.]+)$/, language: LANGUAGES.SHELL },
  { pattern: /\.(ya?ml|neon(\.dist)?)$/, language: LANGUAGES.YAML },
  { pattern: /\.toml$/, language: LANGUAGES.TOML },
  { pattern: /(\.(rb|gemspec|rake)|(^|\/)(Gemfile|Rakefile))$/, language: LANGUAGES.RUBY },
  { pattern: /\.pyi?$/, language: LANGUAGES.PYTHON },
  { pattern: /\.php$/, language: LANGUAGES.PHP },
  { pattern: /\.go$/, language: LANGUAGES.GO },
  { pattern: /\.java$/, language: LANGUAGES.JAVA },
  { pattern: /\.cs$/, language: LANGUAGES.CSHARP },
  {
    pattern:
      /(^|\/)(\.env[\w.-]*|\.[\w-]*ignore|\.gitattributes|\.editorconfig|\.nvmrc|_redirects|_headers|project_id)$/,
    language: LANGUAGES.LINE,
  },
]

export const EXCLUDED_PATTERNS: RegExp[] = [
  /(^|\/)node_modules\//,
  /^\.claude\//,
  /(^|\/)paraglide\//,
  /(^|\/)\.react-router\//,
  /(^|\/)worker-configuration\.d\.ts$/,
  /\.generated\.ts$/,
  /(^|\/)envless-env\.d\.ts$/,
  /^patches\//,
  /\.(patch|lock)$/,
  /\.inlang\/\.gitignore$/,
]

export const SCRIPT_DIRECTIVES: ScriptDirective[] = [
  {
    pattern: /^@ts-(expect-error|ignore|nocheck|check)\b/,
    keep: (body: string) => body.split(/[\s:]/)[0],
  },
  {
    pattern: /^(eslint|oxlint|stylelint)-(disable|enable)/,
    keep: (body: string) => body.split(/\s+--(\s|$)/)[0],
  },
  { pattern: /^(eslint|globals?|exported)\s/, keep: (body: string) => body },
  { pattern: /^prettier-ignore\b/, keep: () => 'prettier-ignore' },
  { pattern: /^[#@]__(PURE|NO_SIDE_EFFECTS|INLINE)__$/, keep: (body: string) => body },
  { pattern: /^@vite-ignore$/, keep: (body: string) => body },
  { pattern: /^webpack[A-Z]\w*\s*:/, keep: (body: string) => body },
  { pattern: /^@jsx(ImportSource|Runtime|Frag)?\s/, keep: (body: string) => body },
  { pattern: /^@(vitest|jest)-environment\s/, keep: (body: string) => body },
  { pattern: /^(c8|v8|istanbul)\s+ignore\b/, keep: (body: string) => body },
  { pattern: /^@refresh\s+reset$/, keep: (body: string) => body },
  { pattern: /^[#@]\s*source(Mapping)?URL=/, keep: (body: string) => body },
]

export const TRIPLE_SLASH_DIRECTIVE: RegExp = /^\/\/\/\s*<(reference|amd-module|amd-dependency)\b/

export const JSDOC_TYPE_TAG: RegExp = /^@(type|satisfies|typedef|import|template|param|returns?|callback)\b/

export const LEGAL_NOTICE: RegExp =
  /(@license|@preserve|SPDX-License-Identifier|\bCopyright\s+(\(c\)|©|\d{4}))/i

export const SQL_KEPT_COMMENT: RegExp = /^--> statement-breakpoint/

export const MARKUP_CONDITIONAL: RegExp = /^<!--\[if|<!\[endif\]-->$/

export const HEREDOC_START: RegExp = /(?<!<)<<(-)?\s*(['"]?)([A-Za-z_]\w*)\2/

export const YAML_BLOCK_SCALAR: RegExp = /(^|[\s:-])[|>][-+0-9]*$/

export const OPENS_BLOCK: RegExp = /([{([]|[^=]>)\s*$/

export const CLOSES_BLOCK: RegExp = /^\s*([})\]]|<\/)/

export const WORD_CHARACTER: RegExp = /[\w$]/

export const HOOK_TOOLS: string[] = ['Edit', 'MultiEdit', 'Write']

export const RUBY_COMMENT_SCANNER: string = [
  'require "prism"',
  'require "json"',
  'units = ->(source, offset) { source.byteslice(0, offset).encode(Encoding::UTF_16LE).bytesize / 2 }',
  'scan = lambda do |text|',
  '  source = text.dup.force_encoding(Encoding::UTF_8)',
  '  next nil unless source.valid_encoding?',
  '  result = Prism.parse(source)',
  '  next nil unless result.errors.empty?',
  '  magic = result.magic_comments.map { |comment| comment.key_loc.start_offset }',
  '  result.comments.filter_map do |comment|',
  '    start = comment.location.start_offset',
  '    finish = comment.location.end_offset',
  '    finish -= 1 if source.byteslice(finish - 1, 1) == "\\n"',
  '    next if start.zero? && source.start_with?("#!")',
  '    next if magic.any? { |offset| offset >= start && offset < finish }',
  '    [units.call(source, start), units.call(source, finish)]',
  '  end',
  'end',
  'print JSON.generate(JSON.parse($stdin.read.force_encoding(Encoding::UTF_8)).map { |text| scan.call(text) })',
].join('\n')

export const PYTHON_COMMENT_SCANNER: string = [
  'import io, json, re, sys, tokenize',
  'kept = re.compile(r"#\\s*(type:|noqa\\b|pyright:|mypy:|pragma:|fmt:|isort:|ruff:|pylint:)")',
  'coding = re.compile(r"^#.*coding[:=]")',
  'units = lambda text: len(text.encode("utf-16-le", "surrogatepass")) // 2',
  'def scan(source):',
  '    lines = source.splitlines(keepends=True)',
  '    starts = [0]',
  '    for line in lines:',
  '        starts.append(starts[-1] + units(line))',
  '    ranges = []',
  '    try:',
  '        for token in tokenize.generate_tokens(io.StringIO(source).readline):',
  '            if token.type != tokenize.COMMENT:',
  '                continue',
  '            row, column = token.start',
  '            text = token.string',
  '            if row == 1 and text.startswith("#!"):',
  '                continue',
  '            if row <= 2 and coding.match(text):',
  '                continue',
  '            if kept.match(text):',
  '                continue',
  '            start = starts[row - 1] + units(lines[row - 1][:column])',
  '            ranges.append([start, start + units(text)])',
  '    except (tokenize.TokenError, SyntaxError):',
  '        return None',
  '    return ranges',
  'sources = json.loads(sys.stdin.buffer.read().decode("utf-8", "surrogatepass"))',
  'print(json.dumps([scan(source) for source in sources]))',
].join('\n')

export const PHP_COMMENT_SCANNER: string = [
  '$units = static function (string $text): int {',
  "  return (int) preg_match_all('/./su', $text) + (int) preg_match_all('/[\\x{10000}-\\x{10FFFF}]/u', $text);",
  '};',
  '$scan = static function (mixed $source) use ($units): ?array {',
  "  if (!is_string($source) || preg_match('//u', $source) !== 1) {",
  '    return null;',
  '  }',
  '  try {',
  '    $tokens = PhpToken::tokenize($source, TOKEN_PARSE);',
  '  } catch (Throwable) {',
  '    return null;',
  '  }',
  '  $ranges = [];',
  '  foreach ($tokens as $token) {',
  '    if ($token->id !== T_COMMENT && $token->id !== T_DOC_COMMENT) {',
  '      continue;',
  '    }',
  '    $start = $units(substr($source, 0, $token->pos));',
  '    $ranges[] = [$start, $start + $units(rtrim($token->text, "\\r\\n"))];',
  '  }',
  '  return $ranges;',
  '};',
  '$sources = json_decode((string) stream_get_contents(STDIN), true);',
  'echo json_encode(array_map($scan, is_array($sources) ? $sources : []));',
].join('\n')

export const COMMENT_GIT_ARGUMENTS: CommentGitArguments = {
  TOPLEVEL: ['rev-parse', '--show-toplevel'],
  STAGED: ['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z'],
  TRACKED: ['ls-files', '-z', '-co', '--exclude-standard'],
}

export const PYTHON_SCANNER_ARGUMENTS: string[] = ['-I', '-S', '-c', PYTHON_COMMENT_SCANNER]

export const RUBY_SCANNER_ARGUMENTS: string[] = ['--disable-all', '-e', RUBY_COMMENT_SCANNER]

export const RUBY_SCANNER_MISSING: string =
  'Ruby files were not checked for comments: the scanner needs Ruby 3.3 or newer, which ships ' +
  'Prism. Put one first on PATH, or install it with brew install ruby.'

export const PHP_SCANNER_ARGUMENTS: string[] = ['-d', 'display_errors=stderr', '-r', PHP_COMMENT_SCANNER]

export const SHELL_WORD_BOUNDARY: RegExp = /[\s;|&(]/

export const HASH_COMMENT_LINE: RegExp = /^\s*#/

export const LEADING_TABS: RegExp = /^\t+/

export const TOML_MULTILINE_OPENER: RegExp = /("""|''')/

export const TYPESCRIPT_EXTENSION: RegExp = /\.[cm]?ts$/

export const JAVASCRIPT_EXTENSION: RegExp = /\.[cm]?jsx?$/

export const GO_KEPT_RUN_OPENER: RegExp = /^\/\/\s?(Unordered output|Output):/

export const GO_SYNTAX: CFamilySyntax = {
  backtickStrings: true,
  textBlocks: false,
  rawStrings: false,
  prefixedStrings: false,
  keptLines: [
    /^\/\/(go:[a-z]|line |export |extern |nolint\b|lint:(ignore|file-ignore)\b)/,
    /^\/\/\s?\+build\b/,
    /^\/\/\s?Code generated .* DO NOT EDIT\.$/,
    GO_KEPT_RUN_OPENER,
  ],
  keptRunOpener: GO_KEPT_RUN_OPENER,
}

export const JAVA_SYNTAX: CFamilySyntax = {
  backtickStrings: false,
  textBlocks: true,
  rawStrings: false,
  prefixedStrings: false,
  keptLines: [],
  keptRunOpener: null,
}

export const CSHARP_SYNTAX: CFamilySyntax = {
  backtickStrings: false,
  textBlocks: false,
  rawStrings: true,
  prefixedStrings: true,
  keptLines: [/^\/\/\s*<\/?auto-generated\b/],
  keptRunOpener: null,
}

export const RAW_STRING_MIN_QUOTES: number = 3

export const TEXT_BLOCK_DELIMITER: string = '"""'
