import type { BrandShape, CodeLanguages, TokenKinds } from '#ui/types/interfaces/docs'
import type { Language, Rule, TokenKind } from '#ui/types/types/docs'
import type { IconWeight } from '@phosphor-icons/react'
import type { ReactElement } from 'react'

export const TOKEN_KINDS: TokenKinds = {
  PLAIN: 'plain',
  KEY: 'key',
  STRING: 'string',
  NUMBER: 'number',
  LITERAL: 'literal',
  KEYWORD: 'keyword',
  COMMENT: 'comment',
  PUNCT: 'punct',
  METHOD: 'method',
  PATH: 'path',
  FLAG: 'flag',
  COMMAND: 'command',
  HOLE: 'hole',
}

export const CODE_LANGUAGES: CodeLanguages = {
  JSON: 'json',
  HTTP: 'http',
  BASH: 'bash',
  TS: 'ts',
  PYTHON: 'python',
  RUBY: 'ruby',
  PHP: 'php',
  GO: 'go',
  JAVA: 'java',
  CSHARP: 'csharp',
  RUST: 'rust',
  ELIXIR: 'elixir',
  YAML: 'yaml',
  HTML: 'html',
  CSS: 'css',
  TEXT: 'text',
}

export const JSON_RULES: Rule[] = [
  { re: /^\/\/[^\n]*/, kind: TOKEN_KINDS.COMMENT },
  { re: /^"(?:[^"\\]|\\.)*"(?=\s*:)/, kind: TOKEN_KINDS.KEY },
  { re: /^"(?:[^"\\]|\\.)*"/, kind: TOKEN_KINDS.STRING },
  { re: /^\b(?:true|false|null)\b/, kind: TOKEN_KINDS.LITERAL },
  { re: /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/, kind: TOKEN_KINDS.NUMBER },
  { re: /^[{}[\],:]/, kind: TOKEN_KINDS.PUNCT },
]

export const HTTP_RULES: Rule[] = [
  { re: /^\b(?:GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD)\b/, kind: TOKEN_KINDS.METHOD },
  { re: /^HTTP\/[\d.]+/, kind: TOKEN_KINDS.KEYWORD },
  { re: /^[A-Za-z][A-Za-z0-9-]*(?=: )/, kind: TOKEN_KINDS.KEY },
  { re: /^\/[^\s"']*/, kind: TOKEN_KINDS.PATH },
  { re: /^"(?:[^"\\]|\\.)*"/, kind: TOKEN_KINDS.STRING },
  { re: /^\b\d{3}\b/, kind: TOKEN_KINDS.NUMBER },
  { re: /^\w[\w./-]*/, kind: TOKEN_KINDS.PLAIN },
  { re: /^[{}[\],:]/, kind: TOKEN_KINDS.PUNCT },
]

export const BASH_COMMAND_STARTS: RegExp = /(?:^|[;|&(]|\bsudo)\s*$/

export const BASH_RULES: Rule[] = [
  { re: /^#[^\n]*/, kind: TOKEN_KINDS.COMMENT },
  {
    re: /^(?:\.{0,2}\/)?(?:[\w.-]+\/)*[a-z][\w-]*(?=\s|$)/,
    kind: TOKEN_KINDS.COMMAND,
    after: BASH_COMMAND_STARTS,
  },
  { re: /^\b(?:GET|POST|PUT|PATCH|DELETE)\b/, kind: TOKEN_KINDS.METHOD },
  { re: /^--?[A-Za-z][\w-]*/, kind: TOKEN_KINDS.FLAG },
  { re: /^\$\{?\w+\}?/, kind: TOKEN_KINDS.LITERAL },
  { re: /^"(?:[^"\\]|\\.)*"/, kind: TOKEN_KINDS.STRING },
  { re: /^'(?:[^'\\]|\\.)*'/, kind: TOKEN_KINDS.STRING },
  { re: /^https?:\/\/[^\s"']+/, kind: TOKEN_KINDS.PATH },
  { re: /^\w[\w.-]*/, kind: TOKEN_KINDS.PLAIN },
  { re: /^\\$/, kind: TOKEN_KINDS.PUNCT },
]

export const TS_KEYWORDS: RegExp =
  /^\b(?:const|let|var|function|return|await|async|import|export|from|type|interface|new|if|else|for|while|do|break|continue|of|in|try|catch|finally|throw|class|extends|instanceof|typeof)\b(?!\s*:)/

export const TS_RULES: Rule[] = [
  { re: /^\/\/[^\n]*/, kind: TOKEN_KINDS.COMMENT },
  { re: /^\/\*[\s\S]*?\*\//, kind: TOKEN_KINDS.COMMENT },
  { re: TS_KEYWORDS, kind: TOKEN_KINDS.KEYWORD },
  { re: /^\b(?:true|false|null|undefined)\b/, kind: TOKEN_KINDS.LITERAL },
  { re: /^"(?:[^"\\]|\\.)*"/, kind: TOKEN_KINDS.STRING },
  { re: /^'(?:[^'\\]|\\.)*'/, kind: TOKEN_KINDS.STRING },
  { re: /^`(?:[^`\\]|\\.)*`/, kind: TOKEN_KINDS.STRING },
  { re: /^-?\d+(?:\.\d+)?/, kind: TOKEN_KINDS.NUMBER },
  { re: /^[A-Za-z_$][\w$]*/, kind: TOKEN_KINDS.PLAIN },
  { re: /^[{}[\]().,;:]/, kind: TOKEN_KINDS.PUNCT },
]

export const PYTHON_KEYWORDS: RegExp =
  /^\b(?:and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)\b/

export const PYTHON_RULES: Rule[] = [
  { re: /^#[^\n]*/, kind: TOKEN_KINDS.COMMENT },
  { re: /^[rRbBuUfF]{0,2}"""[\s\S]*?"""/, kind: TOKEN_KINDS.STRING },
  { re: /^[rRbBuUfF]{0,2}'''[\s\S]*?'''/, kind: TOKEN_KINDS.STRING },
  { re: /^[rRbBuUfF]{0,2}"(?:[^"\\]|\\.)*"/, kind: TOKEN_KINDS.STRING },
  { re: /^[rRbBuUfF]{0,2}'(?:[^'\\]|\\.)*'/, kind: TOKEN_KINDS.STRING },
  { re: PYTHON_KEYWORDS, kind: TOKEN_KINDS.KEYWORD },
  { re: /^\b(?:True|False|None)\b/, kind: TOKEN_KINDS.LITERAL },
  { re: /^@[A-Za-z_][\w.]*/, kind: TOKEN_KINDS.METHOD },
  { re: /^-?\d+(?:\.\d+)?/, kind: TOKEN_KINDS.NUMBER },
  { re: /^[A-Za-z_]\w*/, kind: TOKEN_KINDS.PLAIN },
  { re: /^[{}[\]().,;:]/, kind: TOKEN_KINDS.PUNCT },
]

export const RUBY_KEYWORDS: RegExp =
  /^\b(?:alias|and|begin|break|case|class|def|do|else|elsif|end|ensure|for|if|in|module|next|not|or|redo|require|require_relative|rescue|retry|return|self|super|then|undef|unless|until|when|while|yield)\b/

export const RUBY_RULES: Rule[] = [
  { re: /^#[^\n]*/, kind: TOKEN_KINDS.COMMENT },
  { re: /^"(?:[^"\\]|\\.)*"/, kind: TOKEN_KINDS.STRING },
  { re: /^'(?:[^'\\]|\\.)*'/, kind: TOKEN_KINDS.STRING },
  { re: /^:[A-Za-z_]\w*[?!]?/, kind: TOKEN_KINDS.LITERAL },
  { re: /^[A-Za-z_]\w*:(?!:)/, kind: TOKEN_KINDS.KEY },
  { re: RUBY_KEYWORDS, kind: TOKEN_KINDS.KEYWORD },
  { re: /^\b(?:true|false|nil)\b/, kind: TOKEN_KINDS.LITERAL },
  { re: /^@{1,2}[A-Za-z_]\w*/, kind: TOKEN_KINDS.LITERAL },
  { re: /^-?\d+(?:\.\d+)?/, kind: TOKEN_KINDS.NUMBER },
  { re: /^[A-Za-z_]\w*[?!]?/, kind: TOKEN_KINDS.PLAIN },
  { re: /^[{}[\]().,;:|]/, kind: TOKEN_KINDS.PUNCT },
]

export const ELIXIR_KEYWORDS: RegExp =
  /^\b(?:after|alias|and|case|catch|cond|def|defimpl|defmacro|defmodule|defp|defprotocol|defstruct|do|else|end|fn|for|if|import|in|not|or|quote|raise|receive|require|rescue|reraise|try|unless|unquote|use|when|with)\b/

export const ELIXIR_RULES: Rule[] = [
  { re: /^#[^\n]*/, kind: TOKEN_KINDS.COMMENT },
  { re: /^"""[\s\S]*?"""/, kind: TOKEN_KINDS.STRING },
  { re: /^"(?:[^"\\]|\\.)*"/, kind: TOKEN_KINDS.STRING },
  { re: /^:[A-Za-z_]\w*[?!]?/, kind: TOKEN_KINDS.LITERAL },
  { re: /^[A-Za-z_]\w*[?!]?:(?!:)/, kind: TOKEN_KINDS.KEY },
  { re: ELIXIR_KEYWORDS, kind: TOKEN_KINDS.KEYWORD },
  { re: /^\b(?:true|false|nil)\b/, kind: TOKEN_KINDS.LITERAL },
  { re: /^@[A-Za-z_]\w*/, kind: TOKEN_KINDS.LITERAL },
  { re: /^-?\d+(?:\.\d+)?/, kind: TOKEN_KINDS.NUMBER },
  { re: /^[A-Za-z_]\w*[?!]?/, kind: TOKEN_KINDS.PLAIN },
  { re: /^[{}[\]().,;:|%&]/, kind: TOKEN_KINDS.PUNCT },
]

export const YAML_COMMENT_STARTS: RegExp = /(?:^|\s)$/

export const YAML_RULES: Rule[] = [
  { re: /^#[^\n]*/, kind: TOKEN_KINDS.COMMENT, after: YAML_COMMENT_STARTS },
  { re: /^\$\{\{[^}]*\}\}/, kind: TOKEN_KINDS.LITERAL },
  { re: /^"(?:[^"\\]|\\.)*"/, kind: TOKEN_KINDS.STRING },
  { re: /^'(?:[^']|'')*'/, kind: TOKEN_KINDS.STRING },
  { re: /^[A-Za-z_][\w.-]*(?=:(?:\s|$))/, kind: TOKEN_KINDS.KEY },
  { re: /^--?[A-Za-z][\w-]*/, kind: TOKEN_KINDS.FLAG },
  { re: /^\$\{?\w+\}?/, kind: TOKEN_KINDS.LITERAL },
  { re: /^\b(?:true|false|null)\b(?=\s|$)/, kind: TOKEN_KINDS.LITERAL },
  { re: /^-?\d+(?:\.\d+)?(?=[\s,\]]|$)/, kind: TOKEN_KINDS.NUMBER },
  { re: /^[\w@./][\w@./:#-]*/, kind: TOKEN_KINDS.PLAIN },
  { re: /^[[\]{},:>|-]/, kind: TOKEN_KINDS.PUNCT },
]

export const PHP_KEYWORDS: RegExp =
  /^\b(?:abstract|and|as|break|case|catch|class|clone|const|continue|declare|default|do|echo|else|elseif|empty|enum|extends|final|finally|fn|for|foreach|function|global|if|implements|include|instanceof|interface|isset|list|match|namespace|new|or|print|private|protected|public|readonly|require|require_once|return|static|switch|throw|trait|try|unset|use|while|yield)\b/

export const PHP_RULES: Rule[] = [
  { re: /^(?:\/\/|#(?!\[))[^\n]*/, kind: TOKEN_KINDS.COMMENT },
  { re: /^\/\*[\s\S]*?\*\//, kind: TOKEN_KINDS.COMMENT },
  { re: /^<\?php\b/, kind: TOKEN_KINDS.KEYWORD },
  { re: /^<<<'?([A-Za-z_]\w*)'?\n[\s\S]*?\n\s*\1\b/, kind: TOKEN_KINDS.STRING },
  { re: /^"(?:[^"\\]|\\.)*"/, kind: TOKEN_KINDS.STRING },
  { re: /^'(?:[^'\\]|\\.)*'/, kind: TOKEN_KINDS.STRING },
  { re: /^#\[[^\]]*\]/, kind: TOKEN_KINDS.METHOD },
  { re: /^\$[A-Za-z_]\w*/, kind: TOKEN_KINDS.LITERAL },
  { re: /^[A-Za-z_]\w*(?=:(?!:))/, kind: TOKEN_KINDS.KEY },
  { re: PHP_KEYWORDS, kind: TOKEN_KINDS.KEYWORD },
  { re: /^\b(?:true|false|null)\b/i, kind: TOKEN_KINDS.LITERAL },
  { re: /^-?\d+(?:\.\d+)?/, kind: TOKEN_KINDS.NUMBER },
  { re: /^[A-Za-z_\\][\w\\]*/, kind: TOKEN_KINDS.PLAIN },
  { re: /^(?:->|=>|::|\?->)/, kind: TOKEN_KINDS.PUNCT },
  { re: /^[{}[\]().,;:|?!]/, kind: TOKEN_KINDS.PUNCT },
]

export const GO_KEYWORDS: RegExp =
  /^\b(?:break|case|chan|const|continue|default|defer|else|fallthrough|for|func|go|goto|if|import|interface|map|package|range|return|select|struct|switch|type|var)\b/

export const GO_RULES: Rule[] = [
  { re: /^\/\/[^\n]*/, kind: TOKEN_KINDS.COMMENT },
  { re: /^"(?:[^"\\]|\\.)*"/, kind: TOKEN_KINDS.STRING },
  { re: /^`[^`]*`/, kind: TOKEN_KINDS.STRING },
  { re: /^'(?:[^'\\]|\\.)*'/, kind: TOKEN_KINDS.STRING },
  { re: GO_KEYWORDS, kind: TOKEN_KINDS.KEYWORD },
  { re: /^\b(?:true|false|nil)\b/, kind: TOKEN_KINDS.LITERAL },
  { re: /^-?\d+(?:\.\d+)?/, kind: TOKEN_KINDS.NUMBER },
  { re: /^[A-Za-z_]\w*/, kind: TOKEN_KINDS.PLAIN },
  { re: /^(?::=|\.\.\.)/, kind: TOKEN_KINDS.PUNCT },
  { re: /^[{}[\]().,;:]/, kind: TOKEN_KINDS.PUNCT },
]

export const JAVA_KEYWORDS: RegExp =
  /^\b(?:abstract|assert|boolean|break|byte|case|catch|char|class|continue|default|do|double|else|enum|extends|final|finally|float|for|if|implements|import|instanceof|int|interface|long|new|package|private|protected|public|record|return|short|static|super|switch|this|throw|throws|try|var|void|while)\b/

export const JAVA_RULES: Rule[] = [
  { re: /^\/\/[^\n]*/, kind: TOKEN_KINDS.COMMENT },
  { re: /^"(?:[^"\\]|\\.)*"/, kind: TOKEN_KINDS.STRING },
  { re: /^'(?:[^'\\]|\\.)'/, kind: TOKEN_KINDS.STRING },
  { re: /^@[A-Za-z_]\w*/, kind: TOKEN_KINDS.METHOD },
  { re: JAVA_KEYWORDS, kind: TOKEN_KINDS.KEYWORD },
  { re: /^\b(?:true|false|null)\b/, kind: TOKEN_KINDS.LITERAL },
  { re: /^-?\d+(?:\.\d+)?[LlFfDd]?/, kind: TOKEN_KINDS.NUMBER },
  { re: /^[A-Za-z_]\w*/, kind: TOKEN_KINDS.PLAIN },
  { re: /^(?:->|::)/, kind: TOKEN_KINDS.PUNCT },
  { re: /^[{}[\]().,;:<>?]/, kind: TOKEN_KINDS.PUNCT },
]

export const CSHARP_KEYWORDS: RegExp =
  /^\b(?:abstract|as|async|await|base|bool|break|byte|case|catch|char|class|const|continue|decimal|default|do|double|else|enum|finally|float|for|foreach|if|in|int|interface|internal|is|long|namespace|new|not|object|out|override|private|protected|public|readonly|record|ref|return|sealed|static|string|struct|switch|this|throw|try|typeof|using|var|virtual|void|when|while|yield)\b/

export const CSHARP_RULES: Rule[] = [
  { re: /^\/\/[^\n]*/, kind: TOKEN_KINDS.COMMENT },
  { re: /^#:?[a-z]+[^\n]*/, kind: TOKEN_KINDS.METHOD },
  { re: /^"""[\s\S]*?"""/, kind: TOKEN_KINDS.STRING },
  { re: /^\$"(?:[^"\\{]|\\.|\{\{|\{[^{}]*\})*"/, kind: TOKEN_KINDS.STRING },
  { re: /^@"(?:[^"]|"")*"/, kind: TOKEN_KINDS.STRING },
  { re: /^"(?:[^"\\]|\\.)*"/, kind: TOKEN_KINDS.STRING },
  { re: /^'(?:[^'\\]|\\.)'/, kind: TOKEN_KINDS.STRING },
  { re: CSHARP_KEYWORDS, kind: TOKEN_KINDS.KEYWORD },
  { re: /^\b(?:true|false|null)\b/, kind: TOKEN_KINDS.LITERAL },
  { re: /^[A-Za-z_]\w*(?=:(?!:))/, kind: TOKEN_KINDS.KEY },
  { re: /^-?\d+(?:\.\d+)?[LlFfDdMm]?/, kind: TOKEN_KINDS.NUMBER },
  { re: /^[A-Za-z_]\w*/, kind: TOKEN_KINDS.PLAIN },
  { re: /^(?:=>|\?\?|\?\.)/, kind: TOKEN_KINDS.PUNCT },
  { re: /^[{}[\]().,;:<>?]/, kind: TOKEN_KINDS.PUNCT },
]

export const RUST_KEYWORDS: RegExp =
  /^\b(?:as|async|await|break|const|continue|crate|dyn|else|enum|extern|fn|for|if|impl|in|let|loop|match|mod|move|mut|pub|ref|return|self|Self|static|struct|super|trait|type|unsafe|use|where|while)\b/

export const RUST_RULES: Rule[] = [
  { re: /^\/\/[^\n]*/, kind: TOKEN_KINDS.COMMENT },
  { re: /^#!?\[[^\]]*\]/, kind: TOKEN_KINDS.METHOD },
  { re: /^b?r(#*)"[\s\S]*?"\1/, kind: TOKEN_KINDS.STRING },
  { re: /^"(?:[^"\\]|\\[\s\S])*"(?=\s*:)/, kind: TOKEN_KINDS.KEY },
  { re: /^b?"(?:[^"\\]|\\[\s\S])*"/, kind: TOKEN_KINDS.STRING },
  { re: /^b?'(?:[^'\\]|\\(?:u\{[0-9A-Fa-f]+\}|x[0-9A-Fa-f]{2}|.))'/, kind: TOKEN_KINDS.STRING },
  { re: /^'[A-Za-z_]\w*/, kind: TOKEN_KINDS.LITERAL },
  { re: /^[A-Za-z_]\w*!(?=[([{])/, kind: TOKEN_KINDS.METHOD },
  { re: RUST_KEYWORDS, kind: TOKEN_KINDS.KEYWORD },
  { re: /^\b(?:true|false|None|Some|Ok|Err)\b/, kind: TOKEN_KINDS.LITERAL },
  { re: /^-?\d[\d_]*(?:\.\d[\d_]*)?(?:[iuf](?:8|16|32|64|128|size))?/, kind: TOKEN_KINDS.NUMBER },
  { re: /^[A-Za-z_]\w*/, kind: TOKEN_KINDS.PLAIN },
  { re: /^(?:->|=>|::|\?)/, kind: TOKEN_KINDS.PUNCT },
  { re: /^[{}[\]().,;:<>&|]/, kind: TOKEN_KINDS.PUNCT },
]

export const HTML_RULES: Rule[] = [
  { re: /^<!--.*?(?:-->|$)/, kind: TOKEN_KINDS.COMMENT },
  { re: /^\{\{\s*[A-Za-z_][A-Za-z0-9_]*\s*\}\}/, kind: TOKEN_KINDS.LITERAL },
  { re: /^<\/?[A-Za-z][\w:-]*/, kind: TOKEN_KINDS.KEYWORD },
  { re: /^\/?>/, kind: TOKEN_KINDS.KEYWORD },
  { re: /^[A-Za-z_:@][\w:.-]*(?==)/, kind: TOKEN_KINDS.KEY },
  { re: /^"[^"]*"/, kind: TOKEN_KINDS.STRING },
  { re: /^'[^']*'/, kind: TOKEN_KINDS.STRING },
  { re: /^&#?[A-Za-z0-9]+;/, kind: TOKEN_KINDS.NUMBER },
  { re: /^=/, kind: TOKEN_KINDS.PUNCT },
]

export const CSS_RULES: Rule[] = [
  { re: /^\/\*.*?(?:\*\/|$)/, kind: TOKEN_KINDS.COMMENT },
  { re: /^@[A-Za-z-]+/, kind: TOKEN_KINDS.KEYWORD },
  { re: /^![A-Za-z]+/, kind: TOKEN_KINDS.KEYWORD },
  { re: /^[A-Za-z-]+(?=\s*:)/, kind: TOKEN_KINDS.KEY },
  { re: /^"[^"]*"/, kind: TOKEN_KINDS.STRING },
  { re: /^'[^']*'/, kind: TOKEN_KINDS.STRING },
  { re: /^#[0-9A-Fa-f]{3,8}\b/, kind: TOKEN_KINDS.LITERAL },
  { re: /^-?(?:\d+\.?\d*|\.\d+)(?:px|pt|em|rem|vh|vw|ms|s|%)?/, kind: TOKEN_KINDS.NUMBER },
  { re: /^[{}:;,()]/, kind: TOKEN_KINDS.PUNCT },
]

export const RULES: Record<Language, Rule[]> = {
  json: JSON_RULES,
  http: HTTP_RULES,
  bash: BASH_RULES,
  ts: TS_RULES,
  python: PYTHON_RULES,
  ruby: RUBY_RULES,
  php: PHP_RULES,
  go: GO_RULES,
  java: JAVA_RULES,
  csharp: CSHARP_RULES,
  rust: RUST_RULES,
  elixir: ELIXIR_RULES,
  yaml: YAML_RULES,
  html: HTML_RULES,
  css: CSS_RULES,
  text: [],
}

export const TOKEN_CLASS: Record<TokenKind, string> = {
  plain: 'text-foreground/85',
  key: 'text-sky-700 dark:text-sky-300',
  string: 'text-emerald-700 dark:text-emerald-300',
  number: 'text-amber-700 dark:text-amber-300',
  literal: 'text-violet-700 dark:text-violet-300',
  keyword: 'text-violet-700 dark:text-violet-300',
  comment: 'text-muted-foreground/70 italic',
  punct: 'text-foreground/45',
  method: 'text-rose-700 dark:text-rose-300 font-semibold',
  path: 'text-sky-700 dark:text-sky-300',
  flag: 'text-amber-700 dark:text-amber-300',
  command: 'text-rose-700 dark:text-rose-300 font-semibold',
  hole: 'inline-block rounded-[3px] bg-amber-500/15 px-1 leading-5 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200',
}

export const TILES: Record<string, { short: string; className: string }> = {
  shell: { short: '>_', className: 'bg-zinc-700 text-zinc-50 dark:bg-zinc-600' },
  http: { short: '{}', className: 'bg-slate-600 text-slate-50' },
  html: { short: '<>', className: 'bg-slate-600 text-slate-50' },
  text: { short: '¶', className: 'bg-muted-foreground/20 text-foreground/70' },
}

export const LANGUAGE_TILE_DEFAULT_CLASS: string = 'bg-muted-foreground/20 text-foreground/70'

export const BRAND_MARK_CLASS: string = 'size-[14px] shrink-0'

export const BRAND_EVEN_ODD_CLASS: string = '[fill-rule:evenodd]'

export const BRAND_DIM_BELOW: number = 0.08

export const BRAND_VIEW_BOX: string = '0 0 24 24'

export const BRAND_ICON_SCALE: number = 0.86

export const BRAND_ICON_SCALES: Record<string, number> = {
  go: 1.24,
  dotnet: 1.24,
  php: 1.16,
  cloudflare: 1.16,
  v0: 1.12,
  docker: 1.08,
  'claude-code': 1.04,
  typescript: 0.8,
  hetzner: 0.8,
}

export const BRAND_ICON_WEIGHTS: Map<IconWeight, ReactElement> = new Map()

export const BRAND_BLANK: BrandShape = { path: '' }
