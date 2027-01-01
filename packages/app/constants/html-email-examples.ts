export const HTML_EXAMPLE_MISTAKES: string = `<html>
<head>
<style>
  .card { display: flex; gap: 16px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1) }
  @media (width >= 600px) { .card { padding: 32px } }
</style>
<link rel="stylesheet" href="https://example.com/mail.css">
</head>
<body style="background: #ffffff">
<a href="https://example.com/view">View this email in your browser</a>
<table width="600">
  <tr>
    <td style="background-image: url(https://example.com/snow.jpg); padding: 32px">
      <h1 style="background: #ffffff; color: #bbbbbb">The winter sale is on</h1>
      <img src="/images/coat.png">
      <p style="margin: calc(8px + 1em) 0">Coats from <b>79 euros</b>, until Sunday.</p>
      <div class="card" style="position: relative">
        <img src="http://example.com/hat.gif" alt="A red hat" style="width: 240px">
        <video src="https://example.com/coats.mp4" controls></video>
      </div>
      <form action="https://example.com/join"><input type="email"></form>
      <a href="https://example.net/login">https://example.com/account</a>
      <a href="https://bit.ly/example">Shop the sale</a>
      <a href="#">Terms</a>
      <button onclick="buy()">Buy now</button>
      <script>track()</script>
    </td>
  </tr>
</table>
</body>
</html>
`

export const HTML_EXAMPLE_CLEAN: string = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width">
  <title>Your receipt from Example Store</title>
  <style>
    @media only screen and (max-width: 600px) {
      .sheet { width: 100% !important }
    }
  </style>
</head>
<body style="margin: 0; background-color: #f4f4f5">
  <div style="display: none; max-height: 0; overflow: hidden">Order 1042 is paid and leaves our warehouse today.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td align="center" style="padding: 32px 16px">
        <table role="presentation" class="sheet" width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff">
          <tr>
            <td style="padding: 32px; font-family: Helvetica, Arial, sans-serif; font-size: 16px; line-height: 24px; color: #18181b">
              <img src="https://example.com/logo.png" alt="Example Store" width="120" height="32">
              <h1 style="margin: 24px 0 8px; font-size: 24px; line-height: 32px">Thank you, Ada</h1>
              <p style="margin: 0 0 24px">Order 1042 is paid. It leaves our warehouse today.</p>
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <th align="left" style="padding: 8px 0">Item</th>
                  <th align="right" style="padding: 8px 0">Price</th>
                </tr>
                <tr>
                  <td style="padding: 8px 0">Winter coat</td>
                  <td align="right" style="padding: 8px 0">79.00 EUR</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0">Delivery</td>
                  <td align="right" style="padding: 8px 0">4.90 EUR</td>
                </tr>
              </table>
              <p style="margin: 24px 0"><a href="https://example.com/orders/1042" style="color: #1d4ed8">See your order</a></p>
              <p style="margin: 0; font-size: 13px; line-height: 20px; color: #52525b">Example Store, 1 Example Street. <a href="https://example.com/emails" style="color: #52525b">Choose which emails you get</a></p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`

export const HTML_EXAMPLE_LONG_START: string = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width">
  <title>The whole winter catalogue</title>
</head>
<body style="margin: 0; background-color: #ffffff">
  <div style="display: none; max-height: 0; overflow: hidden">Every product of the season in one email.</div>
  <table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0">
`

export const HTML_EXAMPLE_LONG_ROW: string = `    <tr>
      <td width="200" valign="top" style="padding: 16px 16px 16px 0; font-family: Helvetica, Arial, sans-serif; font-size: 16px; line-height: 24px; color: #18181b">
        <a href="https://example.com/products/{number}?utm_source=newsletter&amp;utm_medium=email&amp;utm_campaign=winter" style="color: #18181b"><img src="https://example.com/products/{number}.jpg" alt="Photo of product {number}" width="184" height="184" style="display: block; border: 0"></a>
      </td>
      <td valign="top" style="padding: 16px 0; font-family: Helvetica, Arial, sans-serif; font-size: 16px; line-height: 24px; color: #18181b">
        <h2 style="margin: 0 0 8px; font-family: Helvetica, Arial, sans-serif; font-size: 18px; line-height: 24px; font-weight: bold; color: #18181b">Product {number} of the winter catalogue</h2>
        <p style="margin: 0 0 12px; font-family: Helvetica, Arial, sans-serif; font-size: 14px; line-height: 20px; color: #52525b">Warm, light and made to last. It comes in four colours and every size, and you can send it back within thirty days.</p>
        <p style="margin: 0; font-family: Helvetica, Arial, sans-serif; font-size: 14px; line-height: 20px"><a href="https://example.com/products/{number}?utm_source=newsletter&amp;utm_medium=email&amp;utm_campaign=winter" style="font-weight: bold; color: #1d4ed8">See product {number}</a></p>
      </td>
    </tr>
`

export const HTML_EXAMPLE_LONG_END: string = `    <tr>
      <td colspan="2" style="padding: 24px 0; font-family: Helvetica, Arial, sans-serif; font-size: 13px; line-height: 20px; color: #52525b">Example Store, 1 Example Street. <a href="https://example.com/unsubscribe" style="color: #52525b">Unsubscribe</a></td>
    </tr>
  </table>
</body>
</html>
`

export const HTML_EXAMPLE_LONG_ROWS: number = 80

export const HTML_EXAMPLE_NUMBER: string = '{number}'
