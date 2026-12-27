import { CLIPBOARD_TYPES } from '#ui/constants/clipboard'

export const copyWhenReady = (text: Promise<string>): Promise<void> =>
  typeof ClipboardItem === 'undefined'
    ? text.then((value) => navigator.clipboard.writeText(value))
    : navigator.clipboard.write([
        new ClipboardItem({
          [CLIPBOARD_TYPES.TEXT_PLAIN]: text.then(
            (value) => new Blob([value], { type: CLIPBOARD_TYPES.TEXT_PLAIN }),
          ),
        }),
      ])
