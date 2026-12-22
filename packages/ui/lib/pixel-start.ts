import { beginPixels } from '#ui/lib/pixel-early'

try {
  beginPixels()
} catch (cause) {
  console.warn(cause)
}
