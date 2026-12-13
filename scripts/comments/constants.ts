import type {
  CFamilySyntax,
  CommentGitArguments,
  CommentsCase,
  LanguagePattern,
  Languages,
  PythonDirective,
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
  GO: 'go',
  JAVA: 'java',
  CSHARP: 'csharp',
  RUST: 'rust',
  PYTHON: 'python',
  RUBY: 'ruby',
  PHP: 'php',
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
  { pattern: /(\.go|(^|\/)go\.(mod|work))$/, language: LANGUAGES.GO },
  { pattern: /\.java$/, language: LANGUAGES.JAVA },
  { pattern: /\.cs$/, language: LANGUAGES.CSHARP },
  { pattern: /\.rs$/, language: LANGUAGES.RUST },
  { pattern: /\.pyi?$/, language: LANGUAGES.PYTHON },
  {
    pattern: /(\.(rb|rake|ru|gemspec)|(^|\/)(Gemfile|Rakefile|Guardfile|Brewfile))$/,
    language: LANGUAGES.RUBY,
  },
  { pattern: /\.php$/, language: LANGUAGES.PHP },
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

export const COMMENT_GIT_ARGUMENTS: CommentGitArguments = {
  TOPLEVEL: ['rev-parse', '--show-toplevel'],
  STAGED: ['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z'],
  TRACKED: ['ls-files', '-z', '-co', '--exclude-standard'],
}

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

export const RUST_SYNTAX: CFamilySyntax = {
  backtickStrings: false,
  textBlocks: false,
  rawStrings: false,
  prefixedStrings: false,
  hashRawStrings: true,
  lifetimes: true,
  nestedBlocks: true,
  multilineStrings: true,
  keptLines: [],
  keptRunOpener: null,
}

export const HIGH_SURROGATE_FROM: number = 0xd800

export const HIGH_SURROGATE_TO: number = 0xdbff

export const RAW_STRING_MIN_QUOTES: number = 3

export const TEXT_BLOCK_DELIMITER: string = '"""'

export const PYTHON_QUOTES: string[] = ["'", '"']

export const PYTHON_TRIPLE: number = 3

export const PYTHON_STRING_PREFIXES: string[] = [
  'r',
  'u',
  'b',
  'f',
  't',
  'br',
  'rb',
  'fr',
  'rf',
  'tr',
  'rt',
]

export const PYTHON_RAW_MARK: string = 'r'

export const PYTHON_FORMAT_MARKS: string[] = ['f', 't']

export const PYTHON_WORD: RegExp = /[\p{L}\p{N}_]/u

export const PYTHON_OPENERS: string[] = ['(', '[', '{']

export const PYTHON_CLOSERS: string[] = [')', ']', '}']

export const PYTHON_NAMED_ESCAPE: string = 'N{'

export const PYTHON_SHEBANG: string = '#!'

export const PYTHON_CODING_LINE: RegExp = /^[ \t\f]*#.*?coding[:=][ \t]*[-\w.]+/

export const PYTHON_CODING_LINES: number = 2

export const PYTHON_DIRECTIVES: PythonDirective[] = [
  { pattern: /^type:\s*ignore(\[[^\]]*\])?/ },
  { pattern: /^type:\s*(?!ignore\b)\S.*$/ },
  { pattern: /^(ruff:\s*)?noqa(:\s*[A-Z]+\d+(\s*,\s*[A-Z]+\d+)*)?/ },
  { pattern: /^pragma:\s*no\s+(cover|branch)\b/ },
  { pattern: /^fmt:\s*(off|on|skip)\b/ },
]

export const RUBY_SHEBANG: string = '#!'

export const RUBY_WORD: RegExp = /[A-Za-z0-9_\u0080-￿]/

export const RUBY_WORD_START: RegExp = /[A-Za-z_\u0080-￿]/

export const RUBY_CONSTANT_START: RegExp = /[A-Z]/

export const RUBY_DIGIT: RegExp = /[0-9]/

export const RUBY_SPACE: RegExp = /[ \t\r\f\v]/

export const RUBY_ANY_SPACE: RegExp = /\s/

export const RUBY_PAIRS: Record<string, string> = { '(': ')', '[': ']', '{': '}', '<': '>' }

export const RUBY_PERCENT_TYPES: string = 'qQwWiIrsx'

export const RUBY_PERCENT_RAW: string = 'qwis'

export const RUBY_PERCENT_REGEX: string = 'r'

export const RUBY_PERCENT_DELIMITER: RegExp = /[^A-Za-z0-9\s\u0080-￿]/

export const RUBY_REGEX_FLAG: RegExp = /[a-z]/

export const RUBY_HEREDOC_START: RegExp =
  /^<<([~-]?)(?:(['"`])([^'"`\n]+)\2|([A-Za-z_][A-Za-z0-9_]*))/

export const RUBY_HEREDOC_RAW: string = "'"

export const RUBY_GLOBAL_SPECIALS: string = '!@&`\'"+~=/\\,;.<>*$?:'

export const RUBY_HEX_DIGIT: RegExp = /[0-9A-Fa-f]/

export const RUBY_OCTAL_DIGIT: RegExp = /[0-7]/

export const RUBY_OPERATOR_NAMES: string[] = [
  '[]=',
  '[]',
  '<=>',
  '===',
  '==',
  '=~',
  '!~',
  '!=',
  '<<',
  '>>',
  '<=',
  '>=',
  '**',
  '+@',
  '-@',
  '+',
  '-',
  '*',
  '/',
  '%',
  '<',
  '>',
  '!',
  '~',
  '^',
  '&',
  '|',
  '`',
]

export const RUBY_VALUE_KEYWORDS: string[] = [
  'and',
  'begin',
  'break',
  'case',
  'do',
  'else',
  'elsif',
  'ensure',
  'for',
  'if',
  'in',
  'next',
  'not',
  'or',
  'rescue',
  'return',
  'then',
  'unless',
  'until',
  'when',
  'while',
  'yield',
]

export const RUBY_END_KEYWORDS: string[] = [
  'end',
  'self',
  'nil',
  'true',
  'false',
  'redo',
  'retry',
  '__FILE__',
  '__LINE__',
  '__ENCODING__',
]

export const RUBY_SETTER_STOPS: string = '=~>'

export const RUBY_DOT: RegExp = /\./

export const RUBY_RANGE_DOTS: number = 3

export const RUBY_DEFINITION: string = 'def'

export const RUBY_SELF_PREFIX: string = 'self.'

export const RUBY_DOC_START: string = '=begin'

export const RUBY_DOC_END: string = '=end'

export const RUBY_DATA: string = '__END__'

export const RUBY_LEADING_COMMENTS: RegExp[] = [
  /^(-\*-.*?)?\b(frozen[-_]string[-_]literal|warn[-_]indent|warn[-_]past[-_]scope|shareable[-_]constant[-_]value)\s*:\s*[\w-]+/i,
  /\b(en)?coding\s*[:=]\s*[\w.-]+/i,
  /^typed:\s*(ignore|false|true|strict|strong)$/,
]

export const RUBY_DIRECTIVES: ScriptDirective[] = [
  {
    pattern: /^rubocop:(disable|enable|todo)\s/,
    keep: (body: string) => body.split(/\s+--(\s|$)/)[0],
  },
  { pattern: /^:nocov:$/, keep: (body: string) => body },
]

export const COMMENTS_PYTHON_CASES: CommentsCase[] = [
  {
    name: 'a comment line and a trailing comment go, the code stays',
    path: 'hello.py',
    source: 'import os\n# says hello\ndef hello():  # greets\n    return "hi"\n',
    expected: 'import os\ndef hello():\n    return "hi"\n',
  },
  {
    name: 'a hash inside a string is text',
    path: 'urls.py',
    source: 'url = "https://example.com/#top"\ntag = \'#\'\n',
    expected: 'url = "https://example.com/#top"\ntag = \'#\'\n',
  },
  {
    name: 'a docstring is a string, and stays',
    path: 'doc.py',
    source: 'def f():\n    """Says # what it does."""\n    return 1\n',
    expected: 'def f():\n    """Says # what it does."""\n    return 1\n',
  },
  {
    name: 'a triple-quoted string spans lines, whatever they hold',
    path: 'text.py',
    source: "text = \"\"\"\n# not a comment\n'\n\"\"\"\nmore = '''# neither'''  # this one is\n",
    expected: "text = \"\"\"\n# not a comment\n'\n\"\"\"\nmore = '''# neither'''\n",
  },
  {
    name: 'a raw string keeps an escaped quote, and the comment after it goes',
    path: 'raw.py',
    source: 'pattern = r"\\d+#\\"x" + rb\'#\'  # digits\n',
    expected: 'pattern = r"\\d+#\\"x" + rb\'#\'\n',
  },
  {
    name: 'an f-string field may hold the same quotes, as Python 3.12 allows',
    path: 'fields.py',
    source: 'name = f"{"#".join(parts)} # still text"  # gone\n',
    expected: 'name = f"{"#".join(parts)} # still text"\n',
  },
  {
    name: 'a format spec and doubled braces are text',
    path: 'spec.py',
    source: 'value = f"{number:#x} {{# not a field}} {x!r:>{width}}"  # hex\n',
    expected: 'value = f"{number:#x} {{# not a field}} {x!r:>{width}}"\n',
  },
  {
    name: 'a named escape is not a field',
    path: 'escape.py',
    source: 'mark = f"\\N{BULLET} {x}"  # a bullet\n',
    expected: 'mark = f"\\N{BULLET} {x}"\n',
  },
  {
    name: 'the shebang and the encoding line stay, the next comment goes',
    path: 'run.py',
    source: '#!/usr/bin/env python3\n# -*- coding: utf-8 -*-\n# prose\nprint(1)\n',
    expected: '#!/usr/bin/env python3\n# -*- coding: utf-8 -*-\nprint(1)\n',
  },
  {
    name: 'a tool directive stays without its reason',
    path: 'tools.py',
    source:
      'value = call()  # type: ignore[attr-defined]  # because\nother = thing()  # noqa: E501 the line is long\ncovered = 1  # pragma: no cover\n',
    expected:
      'value = call()  # type: ignore[attr-defined]\nother = thing()  # noqa: E501\ncovered = 1  # pragma: no cover\n',
  },
  {
    name: 'a legal notice stays',
    path: 'legal.py',
    source: '# Copyright (c) 2026 Someone\n# SPDX-License-Identifier: MIT\nx = 1\n',
    expected: '# Copyright (c) 2026 Someone\n# SPDX-License-Identifier: MIT\nx = 1\n',
  },
  {
    name: 'a comment line inside a class goes with its line',
    path: 'class.py',
    source: 'class A:\n    # about\n    x = 1\n\n    # next\n    y = 2\n',
    expected: 'class A:\n    x = 1\n\n    y = 2\n',
  },
  {
    name: 'a stub file is Python too',
    path: 'types.pyi',
    source: 'def f() -> int: ...  # stub\n',
    expected: 'def f() -> int: ...\n',
  },
  {
    name: 'a TOML manifest keeps a hash inside a string',
    path: 'pyproject.toml',
    source: '[project]\nname = "x"  # the name\ndescription = "a # b"\n# a line\n',
    expected: '[project]\nname = "x"\ndescription = "a # b"\n',
  },
]

export const COMMENTS_RUBY_CASES: CommentsCase[] = [
  {
    name: 'a comment line and a trailing comment go, the code stays',
    path: 'hello.rb',
    source: 'require "json"\n# says hello\ndef hello # greets\n  "hi"\nend\n',
    expected: 'require "json"\ndef hello\n  "hi"\nend\n',
  },
  {
    name: 'a hash inside a string or an interpolation is text',
    path: 'strings.rb',
    source:
      'url = "https://example.com/#top"\ntag = \'#\'\nname = "#{first} #{last.map { |x| "#{x}#" }.join("#")} #" # who\n',
    expected:
      'url = "https://example.com/#top"\ntag = \'#\'\nname = "#{first} #{last.map { |x| "#{x}#" }.join("#")} #"\n',
  },
  {
    name: 'a heredoc is text, whatever its lines hold, and the code after it is read again',
    path: 'heredoc.rb',
    source:
      'sql = <<~SQL # the query\n  SELECT 1 # not a comment\n  # neither\nSQL\ntwo = [<<-ONE, <<\'TWO\'] # both\n  # one #{x}\n  ONE\n# two #{not code}\nTWO\nafter = 1 # after\n',
    expected:
      'sql = <<~SQL\n  SELECT 1 # not a comment\n  # neither\nSQL\ntwo = [<<-ONE, <<\'TWO\']\n  # one #{x}\n  ONE\n# two #{not code}\nTWO\nafter = 1\n',
  },
  {
    name: 'a block comment goes, and what follows __END__ is data',
    path: 'data.rb',
    source: 'x = 1\n=begin\na block # comment\n=end\ny = 2\n__END__\n# data, not a comment\n',
    expected: 'x = 1\ny = 2\n__END__\n# data, not a comment\n',
  },
  {
    name: 'a percent literal takes any delimiter and nests its pairs',
    path: 'percent.rb',
    source:
      'list = %w[a#b c] # words\nre = %r{#[a-z]+}i # pattern\nsame = %q(a (nested #) b) # text\nbare = %|#| # bar\nmod = 7 % 3 # remainder\n',
    expected:
      'list = %w[a#b c]\nre = %r{#[a-z]+}i\nsame = %q(a (nested #) b)\nbare = %|#|\nmod = 7 % 3\n',
  },
  {
    name: 'a regex is told from a division',
    path: 'regex.rb',
    source:
      'ratio = total / count # a division\nmatch = text =~ /#\\d+/ # a regex\nparts = line.split /#/ # an argument\nhalf = size / 2 # half\n',
    expected:
      'ratio = total / count\nmatch = text =~ /#\\d+/\nparts = line.split /#/\nhalf = size / 2\n',
  },
  {
    name: 'a character literal, a global and a symbol may hold a quote or a hash',
    path: 'literals.rb',
    source:
      'hash = ?# # the character\nlast = $\' # a global\nquote = $" # another\nops = [:/, :%, :"a#b", :<<, :empty?] # symbols\nnone = list.empty? ? "#" : "#{list.size}" # count\n',
    expected:
      'hash = ?#\nlast = $\'\nquote = $"\nops = [:/, :%, :"a#b", :<<, :empty?]\nnone = list.empty? ? "#" : "#{list.size}"\n',
  },
  {
    name: 'an operator method, a singleton class and a label are code',
    path: 'methods.rb',
    source:
      'def /(other) # divides\n  other\nend\nclass << self # singleton\n  def %(x) = x # mod\nend\nlink "#", class: "btn", if: true # options\n',
    expected:
      'def /(other)\n  other\nend\nclass << self\n  def %(x) = x\nend\nlink "#", class: "btn", if: true\n',
  },
  {
    name: 'the shebang and a magic comment at the top stay, later ones go',
    path: 'run.rb',
    source:
      '#!/usr/bin/env ruby\n# frozen_string_literal: true\n# prose\nputs 1\n# frozen_string_literal: false\n',
    expected: '#!/usr/bin/env ruby\n# frozen_string_literal: true\nputs 1\n',
  },
  {
    name: 'the encoding line stays',
    path: 'encoding.rb',
    source: '# -*- coding: utf-8 -*-\nputs "é" # accented\n',
    expected: '# -*- coding: utf-8 -*-\nputs "é"\n',
  },
  {
    name: 'a tool directive stays without its reason',
    path: 'tools.rb',
    source:
      'x = eval(y) # rubocop:disable Security/Eval -- trusted input\n# :nocov:\nz = 1\n# :nocov:\n',
    expected: 'x = eval(y) # rubocop:disable Security/Eval\n# :nocov:\nz = 1\n# :nocov:\n',
  },
  {
    name: 'a legal notice stays',
    path: 'legal.rb',
    source: '# Copyright (c) 2026 Someone\n# SPDX-License-Identifier: MIT\nx = 1\n',
    expected: '# Copyright (c) 2026 Someone\n# SPDX-License-Identifier: MIT\nx = 1\n',
  },
  {
    name: 'a gemspec and a Rakefile are Ruby too',
    path: 'package.gemspec',
    source: 'Gem::Specification.new do |spec| # the gem\n  spec.name = "x#y"\nend\n',
    expected: 'Gem::Specification.new do |spec|\n  spec.name = "x#y"\nend\n',
  },
]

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

export const PHP_SCANNER_COMMAND: string = 'php'

export const PHP_SCANNER_ARGUMENTS: string[] = ['-d', 'display_errors=stderr', '-r', PHP_COMMENT_SCANNER]

export const PHP_SCANNER_BUFFER: number = 256 * 1024 * 1024

export const COMMENTS_RUST_CASES: CommentsCase[] = [
  {
    name: 'a comment line and a trailing comment go, the code stays',
    path: 'hello.rs',
    source: 'fn main() {\n    // says hello\n    hello(); // greets\n}\n',
    expected: 'fn main() {\n    hello();\n}\n',
  },
  {
    name: 'a doc comment is a comment, and goes',
    path: 'doc.rs',
    source: 'mod x;\n\n/// Greets.\n///\n/// It says hi.\npub fn hello() {}\n',
    expected: 'mod x;\n\npub fn hello() {}\n',
  },
  {
    name: 'a slash inside a string, a raw string, a byte string or a character is text',
    path: 'strings.rs',
    source:
      'const URL: &str = "https://example.com/#top"; // where\nconst RAW: &str = r#"// not a comment "quoted" /* nor this */"#;\nconst PLAIN: &str = r"// raw";\nconst BYTES: &[u8] = br"// raw bytes";\nconst SLASH: char = \'/\';\nconst QUOTE: char = \'\\\'\';\nconst DOUBLE: char = \'"\'; // after a quote\nconst ESCAPED: &str = "a \\" // b";\n',
    expected:
      'const URL: &str = "https://example.com/#top";\nconst RAW: &str = r#"// not a comment "quoted" /* nor this */"#;\nconst PLAIN: &str = r"// raw";\nconst BYTES: &[u8] = br"// raw bytes";\nconst SLASH: char = \'/\';\nconst QUOTE: char = \'\\\'\';\nconst DOUBLE: char = \'"\';\nconst ESCAPED: &str = "a \\" // b";\n',
  },
  {
    name: 'a C string and its raw form are text',
    path: 'cstrings.rs',
    source:
      'const A: &CStr = c"// text"; // one\nconst B: &CStr = cr#"a " // b"#; // two\nlet r#type = 1; // three\n',
    expected: 'const A: &CStr = c"// text";\nconst B: &CStr = cr#"a " // b"#;\nlet r#type = 1;\n',
  },
  {
    name: 'a lifetime is not the start of a character',
    path: 'lifetimes.rs',
    source:
      'fn first<\'a>(left: &\'a str, _right: &\'a str) -> &\'a str { // picks\n    left\n}\n\nstruct Held<\'a>(&\'a str); // one\n\nfn quoted<\'a>(text: &\'a str) -> String { format!("// {text}") } // two\n',
    expected:
      'fn first<\'a>(left: &\'a str, _right: &\'a str) -> &\'a str {\n    left\n}\n\nstruct Held<\'a>(&\'a str);\n\nfn quoted<\'a>(text: &\'a str) -> String { format!("// {text}") }\n',
  },
  {
    name: 'a block comment goes, with the ones nested in it',
    path: 'block.rs',
    source: 'fn main() {\n    let x = /* inline /* nested */ still */ 1;\n    run(x); /* after */\n}\n',
    expected: 'fn main() {\n    let x = 1;\n    run(x);\n}\n',
  },
  {
    name: 'a string may run over several lines',
    path: 'lines.rs',
    source: 'const TEXT: &str = "first line\n// still text\nlast line"; // done\n',
    expected: 'const TEXT: &str = "first line\n// still text\nlast line";\n',
  },
  {
    name: 'an attribute is code, and stays',
    path: 'attribute.rs',
    source: '#![forbid(unsafe_code)]\n\n#[derive(Debug)] // shown in logs\npub struct Held;\n',
    expected: '#![forbid(unsafe_code)]\n\n#[derive(Debug)]\npub struct Held;\n',
  },
]

export const COMMENTS_GO_CASES: CommentsCase[] = [
  {
    name: 'a comment line and a trailing comment go, the code stays',
    path: 'hello.go',
    source: 'package main\n\n// says hello\nfunc hello() string { // greets\n\treturn "hi"\n}\n',
    expected: 'package main\n\nfunc hello() string {\n\treturn "hi"\n}\n',
  },
  {
    name: 'a slash inside a string, a raw string or a rune is text',
    path: 'strings.go',
    source:
      'package main\n\nvar (\n\turl     = "https://example.com/#top" // where\n\traw     = `// not a comment\n/* nor this */`\n\tslash   = \'/\'\n\tquote   = \'\\\'\'\n\tescaped = "a \\" // b"\n)\n',
    expected:
      'package main\n\nvar (\n\turl     = "https://example.com/#top"\n\traw     = `// not a comment\n/* nor this */`\n\tslash   = \'/\'\n\tquote   = \'\\\'\'\n\tescaped = "a \\" // b"\n)\n',
  },
  {
    name: 'a block comment goes, on its own lines or inside one',
    path: 'block.go',
    source: 'package main\n\n/* about\nthe file */\nvar x = /* inline */ 1\n\nvar y = 2 /* after */\n',
    expected: 'package main\n\nvar x = 1\n\nvar y = 2\n',
  },
  {
    name: 'a doc comment is a comment, and goes',
    path: 'doc.go',
    source: '// Package x says hello.\npackage x\n\n// Hello greets.\n//\n// It says hi.\nfunc Hello() {}\n',
    expected: 'package x\n\nfunc Hello() {}\n',
  },
  {
    name: 'a struct tag is a raw string, whatever it holds',
    path: 'tags.go',
    source: 'package x\n\ntype T struct {\n\tURL string `json:"url" doc:"https://x/*y*/"` // the address\n}\n',
    expected: 'package x\n\ntype T struct {\n\tURL string `json:"url" doc:"https://x/*y*/"`\n}\n',
  },
  {
    name: 'the generated-code marker and the directives the go command reads stay',
    path: 'directives.go',
    source:
      '// Code generated by a tool. DO NOT EDIT.\n\n//go:build !js\n\npackage x\n\n//go:generate go run gen.go\n//go:embed hello.txt\nvar hello string\n\n//go:noinline\nfunc f() {} // the function\n',
    expected:
      '// Code generated by a tool. DO NOT EDIT.\n\n//go:build !js\n\npackage x\n\n//go:generate go run gen.go\n//go:embed hello.txt\nvar hello string\n\n//go:noinline\nfunc f() {}\n',
  },
  {
    name: 'the output an example checks stays, the doc comment above it goes',
    path: 'example_test.go',
    source:
      'package x\n\nfunc ExampleHello() {\n\tHello()\n\t// Output: hello\n}\n\n// ExampleBye shows bye.\nfunc ExampleBye() {\n\tBye()\n\t// Unordered output:\n\t// a\n\t// b\n}\n',
    expected:
      'package x\n\nfunc ExampleHello() {\n\tHello()\n\t// Output: hello\n}\n\nfunc ExampleBye() {\n\tBye()\n\t// Unordered output:\n\t// a\n\t// b\n}\n',
  },
  {
    name: 'a legal notice stays',
    path: 'legal.go',
    source: '// Copyright (c) 2026 Someone\n// SPDX-License-Identifier: MIT\n\npackage x\n',
    expected: '// Copyright (c) 2026 Someone\n// SPDX-License-Identifier: MIT\n\npackage x\n',
  },
  {
    name: 'a module file is read as Go',
    path: 'sdks/go/go.mod',
    source: 'module example.com/x // the module\n\n// a note\ngo 1.26\n',
    expected: 'module example.com/x\n\ngo 1.26\n',
  },
]

export const COMMENTS_PHP_CASES: CommentsCase[] = [
  {
    name: 'a comment line, a trailing comment and a block go, the code stays',
    path: 'hello.php',
    source:
      "<?php\n// says hello\nfunction hello(): string # greets\n{\n    /* inner */\n    return 'hi';\n}\n",
    expected: "<?php\nfunction hello(): string\n{\n    return 'hi';\n}\n",
  },
  {
    name: 'a hash or two slashes inside a string, a heredoc or an attribute is code',
    path: 'strings.php',
    source:
      "<?php\n$url = 'https://example.com/#top'; // where\n$text = <<<EOT\n# not a comment\n// nor this\nEOT;\n$name = \"{$row['first']} // {$row[\"last\"]} #\";\n#[Attribute]\nfinal class Marked\n{\n}\n",
    expected:
      "<?php\n$url = 'https://example.com/#top';\n$text = <<<EOT\n# not a comment\n// nor this\nEOT;\n$name = \"{$row['first']} // {$row[\"last\"]} #\";\n#[Attribute]\nfinal class Marked\n{\n}\n",
  },
  {
    name: 'a doc block goes with the lines it took',
    path: 'doc.php',
    source: '<?php\n/**\n * Sends.\n */\nfunction send(): void\n{\n}\n',
    expected: '<?php\nfunction send(): void\n{\n}\n',
  },
  {
    name: 'a licence notice stays',
    path: 'legal.php',
    source:
      '<?php\n// Copyright (c) 2026 Example\n// SPDX-License-Identifier: MIT\n\nreturn 1; // prose\n',
    expected: '<?php\n// Copyright (c) 2026 Example\n// SPDX-License-Identifier: MIT\n\nreturn 1;\n',
  },
]
