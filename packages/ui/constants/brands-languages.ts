import {
  siCurl,
  siDotnet,
  siElixir,
  siGo,
  siJavascript,
  siLaravel,
  siNodedotjs,
  siOpenjdk,
  siPhp,
  siPython,
  siRuby,
  siRust,
  siTypescript,
} from 'simple-icons'
import type { Brand } from '#ui/types/types/docs'
import { brandOf } from '#ui/lib/brand'

export const BRANDS_LANGUAGES: Record<string, Brand> = {
  typescript: brandOf(siTypescript),
  ts: brandOf(siTypescript),
  javascript: brandOf(siJavascript),
  js: brandOf(siJavascript),
  node: brandOf(siNodedotjs),
  'node.js': brandOf(siNodedotjs),
  python: brandOf(siPython),
  ruby: brandOf(siRuby),
  php: brandOf(siPhp),
  laravel: brandOf(siLaravel),
  go: brandOf(siGo),
  java: brandOf(siOpenjdk),
  csharp: brandOf(siDotnet),
  'c#': brandOf(siDotnet),
  dotnet: brandOf(siDotnet),
  rust: brandOf(siRust),
  elixir: brandOf(siElixir),
  curl: brandOf(siCurl),
}
