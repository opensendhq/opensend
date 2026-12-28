import { describe, expect, test } from 'bun:test'
import { forwardedBody } from '#api/lib/dashboard/forward-body'
import { harmlessHtml } from '#api/lib/dashboard/forward-html'
import type { DashboardInboxEmailRow } from '#api/types/interfaces/dashboard-inboxes'

const cleaned = (html: string, withFiles = true) => harmlessHtml(html, withFiles)

const styled = async (style: string) => {
  const html = await cleaned(`<p style="${style}">Hi</p>`)
  return /^<p style="([^"]*)">Hi<\/p>$/.exec(html ?? '')?.[1]
}

describe('the HTML of an email that is forwarded', () => {
  test('keeps what was written and how it looked', async () => {
    const html =
      '<table width="600" bgcolor="#fff"><tr><td style="padding:8px;color:#333;background:url(https://a.test/?a=1&amp;b=2)"><a href="https://a.test/?q=1&amp;r=2">Read</a> <b>this</b>&nbsp;&copy; <img src="cid:logo"></td></tr></table>'
    expect(await cleaned(html)).toBe(html)
  })

  test('takes out what would change the note above it', async () => {
    for (const [given, left] of [
      ['<style>div:first-child{display:none}</style><p>Hi</p>', '<p>Hi</p>'],
      ['<STYLE type=x>a</STYLE ><p>Hi</p>', '<p>Hi</p>'],
      ['<link rel="stylesheet" href="https://evil.example/a.css">Hi', 'Hi'],
      ['<base href="https://evil.example/">Hi', 'Hi'],
      ['<meta http-equiv="refresh" content="0;url=https://evil.example">Hi', 'Hi'],
      ['<script>alert(1)</script>Hi', 'Hi'],
      ['<svg><style>*{color:red}</style></svg><math><style>*{color:red}</style></math>Hi', 'Hi'],
      ['<!--[if mso]><style>*{color:red}</style><![endif]-->Hi<!-- <b> -->', 'Hi'],
      ['<noscript><style>*{color:red}</style></noscript><xmp><style>x</style></xmp>Hi', 'Hi'],
      ['Hi<style>never closed <p>there', 'Hi'],
      ['Hi<plaintext><style>x</style>', 'Hi'],
      ['<iframe src="https://evil.example"></iframe><object data="x"></object><embed src="x">Hi', 'Hi'],
    ]) {
      expect(await cleaned(given!)).toBe(left!)
    }
  })

  test('is not fooled by where a tag seems to start or end', async () => {
    expect(await cleaned('<a title="><style>x</style>">Hi</a>')).toBe('<a title="><style>x</style>">Hi</a>')
    expect(await cleaned('<b a"b=1><style>x</style>Hi</b>')).toBe('<b a"b=1>Hi</b>')
    expect(await cleaned('<!--><style>x</style>Hi')).toBe('Hi')
    expect(await cleaned('<textarea><style>x</textarea><style>y</style>Hi')).toBe('Hi')
  })

  test('leaves the words of a form and nothing to fill in', async () => {
    const html = '<form action="https://evil.example"><p>Your password</p><input name="p"><select><option>a</select><button>Go</button></form>'
    expect(await cleaned(html)).toBe('<p>Your password</p>Go')
  })

  test('takes the frame of the page off', async () => {
    const html = '<!DOCTYPE html>\n<html lang="en"><head><title>Hi</title></head><body style="margin:0"><p>Hi</p></body></html>'
    expect((await cleaned(html))?.trim()).toBe('<p>Hi</p>')
  })

  test('keeps the original where it stands', async () => {
    for (const [given, left] of [
      ['position:fixed;color:red', 'color:red'],
      ['color:red;POSITION : absolute;top:0', 'color:red;top:0'],
      ['posi&#116;ion:fixed;color:red', 'color:red'],
      ['posi&#116ion:fixed;color:red', 'color:red'],
      ['p\\6f sition:fixed;color:red', 'color:red'],
      ['position&colon;fixed;color:red', 'color:red'],
      ['color:red/*;*/;position:fixed', ''],
      ['margin-top:-400px;color:red', 'color:red'],
      ['margin:calc(0px - 400px);color:red', 'color:red'],
      ['margin:calc(400px*sin(4));color:red', 'color:red'],
      ['-webkit-transform:scale(50);color:red', 'color:red'],
      ['transform:scale(50);translate:0 -400px;scale:50;rotate:9deg;outline:900px solid #fff', ''],
      ['opacity:.99;box-shadow:0 -400px 0 400px #fff', 'opacity:.99'],
      ['margin:0 auto;padding:0 8px', 'margin:0 auto;padding:0 8px'],
      ['background:url(https://a.test/?a=1&amp;b=2);position:relative', 'background:url(https://a.test/?a=1&amp;b=2)'],
    ]) {
      expect([given, await styled(given!)]).toEqual([given, left])
    }
  })

  test('is sent as plain text when no reader makes sense of it', async () => {
    const link = { from: 'ada@example.com', to: [], cc: [], subject: 'Hi', createdAt: 0 } as unknown as DashboardInboxEmailRow
    const held = globalThis as unknown as { HTMLRewriter: typeof HTMLRewriter }
    const reader = held.HTMLRewriter
    held.HTMLRewriter = class extends reader {
      override transform(): never {
        throw new TypeError('Parser error')
      }
    }
    try {
      const { html } = await forwardedBody(link, { html: null, text: 'See' }, { html: '<style>x</style><p>One &lt;b&gt;</p><p>Two</p>', text: null }, true)
      expect(html).toEndWith('<div>One &lt;b&gt;<br><br>Two</div>')
    } finally {
      held.HTMLRewriter = reader
    }
  })

  test('loses the pictures of files that stay behind', async () => {
    const html = `<img src="cid:a" alt="Read more >"><IMG alt='"' SRC='CID:a'><img src=" &#99;id:a"><img src="https://a.test/a.png" alt="cid:a">`
    expect(await cleaned(html, false)).toBe('<img src="https://a.test/a.png" alt="cid:a">')
    expect(await cleaned(html)).toBe(html)
  })
})
