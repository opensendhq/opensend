export const EML_EXAMPLE_ORDER: string = `Return-Path: <bounce-1042@mail.example.com>
Delivered-To: ada@example.net
Received: from mx.example.net (mx.example.net [198.51.100.24])
 by store.example.net (Postfix) with LMTPS id 7Qx1c5k2W4
 for <ada@example.net>; Fri, 01 Jan 2027 09:12:47 +0000 (UTC)
Authentication-Results: mx.example.net;
 dkim=pass (2048-bit key) header.d=example.com header.s=s1;
 spf=pass smtp.mailfrom=bounce-1042@mail.example.com;
 dmarc=pass (p=reject) header.from=example.com
Received: from out25.mail.example.com (out25.mail.example.com [203.0.113.25])
 (using TLSv1.3 with cipher TLS_AES_256_GCM_SHA384)
 by mx.example.net (Postfix) with ESMTPS id 4Zt9q81Xn2
 for <ada@example.net>; Fri, 01 Jan 2027 09:12:46 +0000 (UTC)
Received: from shop.example.com ([192.0.2.14])
 by out25.mail.example.com with ESMTPSA id k9sm118
 for <ada@example.net>; Fri, 01 Jan 2027 10:12:43 +0100
DKIM-Signature: v=1; a=rsa-sha256; c=relaxed/relaxed; d=example.com; s=s1;
 t=1798794763; h=from:to:reply-to:subject:date:message-id:mime-version:content-type;
 bh=ZrzJl2kP6oQuRQUmowPjItY1XmZrSI4r4mxlK1eHyGY=;
 b=O3mawgXr/47hGs2yCuM23pNimz313GJ3jFTyXlsyFgn/sOT9CiTSje0NMUCqKhWGKuJL
 iVioPN+d+QSS20clGUwTg1yp4txWA+BgvGgI/G1KITTqWk8PnSUoWsgKvK2T9+qn+0Xz
 JzCKUD4MHYb9sXWjfaUKVaYIbmZ/+O5ttXy60fXFOzQ4ZwaSd8bR8MzcS/jPefz2EPJI
 /OlTKGQERy/szrf/qA5kRaheYGCFRKZZnnZaNyKzG4y6WMYTlZ4SYnVgGA4SiOfx0fAA
 x3qV4o3LHDHWR4ePCAEamBYCtfbb/5CpeDHIhY7al0J7a+lWaA3DvG6Muv/g7oCq+2zb
 Hg==
From: Example Store <orders@example.com>
To: Ada Lovelace <ada@example.net>
Reply-To: Example Store <help@example.com>
Subject: =?utf-8?Q?Your_order_#1042_is_on_its_way_=F0=9F=93=A6?=
Date: Fri, 01 Jan 2027 10:12:43 +0100
Message-ID: <20270101101243.1042@mail.example.com>
MIME-Version: 1.0
Content-Type: multipart/mixed; boundary="order"

--order
Content-Type: multipart/related; boundary="pictures"

--pictures
Content-Type: multipart/alternative; boundary="versions"

--versions
Content-Type: text/plain; charset=utf-8
Content-Transfer-Encoding: quoted-printable

Hello Ada,

your order #1042 left our warehouse today. It should arrive on Monday.

2 x Notebook, dotted   =E2=82=AC18.00
1 x Fountain pen       =E2=82=AC32.00
Total                  =E2=82=AC50.00

Follow the parcel: https://example.com/orders/1042

Example Store

--versions
Content-Type: text/html; charset=utf-8
Content-Transfer-Encoding: quoted-printable

<!doctype html>
<html lang=3D"en">
  <head>
    <meta charset=3D"utf-8">
    <title>Your order is on its way</title>
  </head>
  <body style=3D"margin:0;padding:24px;font-family:Arial,sans-serif;font-si=
ze:16px;line-height:24px">
    <table role=3D"presentation" width=3D"100%" style=3D"max-width:520px;ma=
rgin:0 auto">
      <tr><td><img src=3D"cid:logo@example.com" alt=3D"Example Store" width=
=3D"116" height=3D"28"></td></tr>
      <tr><td style=3D"padding-top:24px">
        <h1 style=3D"margin:0;font-size:22px;line-height:30px">Your order i=
s on its way</h1>
        <p>Hello Ada, your order #1042 left our warehouse today. It should =
arrive on Monday.</p>
        <p>2 x Notebook, dotted: =E2=82=AC18.00<br>1 x Fountain pen: =E2=82=
=AC32.00<br><strong>Total: =E2=82=AC50.00</strong></p>
        <p><a href=3D"https://example.com/orders/1042">Follow the parcel</a=
></p>
      </td></tr>
    </table>
  </body>
</html>

--versions--

--pictures
Content-Type: image/png; name="logo.png"
Content-Disposition: inline; filename="logo.png"
Content-ID: <logo@example.com>
Content-Transfer-Encoding: base64

iVBORw0KGgoAAAANSUhEUgAAAHQAAAAcAQMAAACK8wlTAAAABlBMVEX///8lY+sSTFThAAAAAXRS
TlMAQObYZgAAAD9JREFUeNq9z8EJAEAIA8F0YP9dpoOcRhvQx4EI85EVIUoMQTXE1gRQmx58d5a0
3bP3KI/1L3fHyXJPVjmJWz8ER9Ollne3LgAAAABJRU5ErkJggg==

--pictures--

--order
Content-Type: application/pdf; name="Invoice 1042.pdf"
Content-Disposition: attachment; filename="Invoice 1042.pdf"
Content-Transfer-Encoding: base64

JVBERi0xLjQKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2Jq
CjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2Jq
CjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCAzMjAg
MTgwXSAvQ29udGVudHMgNCAwIFIgL1Jlc291cmNlcyA8PCAvRm9udCA8PCAvRjEgNSAwIFIgPj4g
Pj4gPj4KZW5kb2JqCjQgMCBvYmoKPDwgL0xlbmd0aCA3NyA+PgpzdHJlYW0KQlQgL0YxIDE4IFRm
IDQwIDEzMCBUZCAyNCBUTCAoSW52b2ljZSAxMDQyKSBUaiBUKiAoVG90YWw6IEVVUiA1MC4wMCkg
VGogVCogRVQKZW5kc3RyZWFtCmVuZG9iago1IDAgb2JqCjw8IC9UeXBlIC9Gb250IC9TdWJ0eXBl
IC9UeXBlMSAvQmFzZUZvbnQgL0hlbHZldGljYSA+PgplbmRvYmoKeHJlZgowIDYKMDAwMDAwMDAw
MCA2NTUzNSBmIAowMDAwMDAwMDA5IDAwMDAwIG4gCjAwMDAwMDAwNTggMDAwMDAgbiAKMDAwMDAw
MDExNSAwMDAwMCBuIAowMDAwMDAwMjQxIDAwMDAwIG4gCjAwMDAwMDAzNjggMDAwMDAgbiAKdHJh
aWxlcgo8PCAvU2l6ZSA2IC9Sb290IDEgMCBSID4+CnN0YXJ0eHJlZgo0MzgKJSVFT0YK

--order--
`

export const EML_EXAMPLE_FORGED: string = `Return-Path: <info@example.org>
Received: from web7.example.org (unknown [203.0.113.77])
 by mx.example.net (Postfix) with ESMTP id 4Zt9q95Kd8
 for <ada@example.net>; Fri, 01 Jan 2027 03:41:09 +0000 (UTC)
Authentication-Results: mx.example.net;
 dkim=pass (1024-bit key) header.d=example.org header.s=mail;
 spf=pass smtp.mailfrom=info@example.org;
 dmarc=fail (p=none) header.from=example.com
DKIM-Signature: v=1; a=rsa-sha256; c=relaxed/relaxed; d=example.org; s=mail;
 t=1798774862; h=from:to:subject:date;
 bh=TXQUHzn4PMABDrsZDl9QaAPDq91CI2FJzxvOk07a4ig=;
 b=tcOGQ/Qb6M2gO3jm2c2dcAKrKXJKwVT/D7vBmzt4BiAOuZAq0wvXaybrg63DYVZToNZR
 lMckl98+635ntUhgphPmyzDiaiDui44aqVj90tZV7t58r1E0+Sz2bqBAHGfMlvYnwW5k
 94rKb69WF1zzgm0Nck7xj8Gng9SqB4NqZyFZB3CCqr//FLFYS6wybd4hkVwKGd6MhDCz
 Ebhm5toId3al5FxAHNZ9z1JQt0Td12D7CTWXRQdpxO2DIIHQXXZnALCTNWBu0yoJDK6D
 ZIpBiUaHgw7bA7ogI/jr+UaLwP08ILBItN9STx9hRy1Z1WF6zU9wzP9i26LvxePeLv/I
 2g==
From: Example Bank <service@example.com>
To: ada@example.net
Reply-To: Example Bank <example.bank@example.org>
Subject: Your account is on hold
Date: Fri, 01 Jan 2027 03:41:02 +0000
Message-ID: <8841.77@web7.example.org>
MIME-Version: 1.0
Content-Type: multipart/mixed; boundary="hold"

--hold
Content-Type: text/html; charset=utf-8
Content-Transfer-Encoding: quoted-printable

<!doctype html>
<html lang=3D"en">
  <head><meta charset=3D"utf-8"><title>Your account is on hold</title></hea=
d>
  <body style=3D"margin:0;padding:24px;font-family:Arial,sans-serif;font-si=
ze:16px;line-height:24px">
    <h1 style=3D"margin:0;font-size:22px;line-height:30px">Your account is =
on hold</h1>
    <p>Dear customer, we could not take the payment of your last invoice. S=
ign in within 24 hours to keep your account.</p>
    <p><a href=3D"https://example.org/login?id=3D8841">https://example.com/=
account</a></p>
    <p>The invoice is attached.</p>
    <img src=3D"https://example.org/o.gif?id=3D8841" width=3D"1" height=3D"=
1" alt=3D"">
  </body>
</html>

--hold
Content-Type: text/html; name="invoice.pdf.html"
Content-Disposition: attachment; filename="invoice.pdf.html"
Content-Transfer-Encoding: base64

PCFkb2N0eXBlIGh0bWw+Cjx0aXRsZT5JbnZvaWNlPC90aXRsZT4KPHA+QSByZWFsIG9uZSB3b3Vs
ZCBzaG93IGEgY29weSBvZiBhIHNpZ24taW4gcGFnZSBoZXJlIGFuZCBhc2sgZm9yIHlvdXIgcGFz
c3dvcmQuPC9wPgo=

--hold--
`

export const EML_EXAMPLE_FORWARDED: string = `From: Ada Lovelace <ada@example.net>
To: Grace Hopper <grace@example.net>
Subject: Fwd: This week at the =?utf-8?B?Y2Fmw6k=?=
Date: Fri, 01 Jan 2027 11:30:00 +0000
Message-ID: <c41f5d2e@example.net>
MIME-Version: 1.0
Content-Type: multipart/mixed; boundary="forward"

--forward
Content-Type: text/plain; charset=utf-8; format=flowed

Hello Grace, 
why do I have to confirm twice to leave this newsletter? I attached it 
as it came.

Ada

-- 
Ada Lovelace

--forward
Content-Type: message/rfc822; name="This week.eml"
Content-Disposition: attachment; filename="This week.eml"

Authentication-Results: mx.example.net;
 dkim=pass header.d=example.org header.s=k1;
 spf=pass smtp.mailfrom=bounce@news.example.org;
 dmarc=pass header.from=example.org
Received: from news.example.org (news.example.org [198.51.100.61])
 by mx.example.net (Postfix) with ESMTPS id 4Zs2m70Jp3
 for <ada@example.net>; Thu, 31 Dec 2026 07:00:04 +0000 (UTC)
DKIM-Signature: v=1; a=rsa-sha256; c=relaxed/relaxed; d=example.org; s=k1;
 t=1798700402; h=from:to:subject:date:message-id:list-unsubscribe;
 bh=shmXTCneBXkfv/q5LnhU1+8AUmep9ZS/Slpef3AcVgE=;
 b=Q0RcJcPHqoGWdtcx9F2tE3ckMYalQ/NtfuzKbttPGDgTZ3jdyQB9rCODc/l4FwvtU+hw
 ufipB4Sgh7hq+pDkY/QmDBdiq2jlEjEc1HindIjAee1eN71hVgZ/nrQgCwgbQBkRY5M2
 4M1p+/kO4FtiyPcNJ7S1XTZBTd/XC74W0F+U/kGSC4QhQpmjkS5oGH+omfxuRt9l/ZNm
 rNB3x3xfQfMNXlYl3tKjUaYLYHf1tlULCyUpcDUrKoGuzao/MjMfXZz/I21SIXKv8BCh
 z4uVAovZ3I4ZxgTfeXR6jHetwSME58v1ya+bnR7rXLyVBPPsQ5mjqQaDjONeNBst31/K
 yQ==
From: =?windows-1252?Q?Caf=E9_Example?= <news@example.org>
To: ada@example.net
Subject: =?windows-1252?Q?This_week_at_Caf=E9_Example?=
Date: Thu, 31 Dec 2026 07:00:02 +0000
Message-ID: <52.42@news.example.org>
List-Unsubscribe: <https://example.org/leave?u=42>, <mailto:leave@example.org?subject=42>
MIME-Version: 1.0
Content-Type: multipart/alternative; boundary="news"

--news
Content-Type: text/plain; charset=windows-1252
Content-Transfer-Encoding: quoted-printable

Caf=E9 Example
This week: a new roast, and we close at 4 pm on Monday.

Read more: https://example.org/news/52

--news
Content-Type: text/html; charset=windows-1252
Content-Transfer-Encoding: quoted-printable

<!doctype html>
<html lang=3D"en">
  <head><meta charset=3D"windows-1252"><title>This week at Caf=E9 Example</=
title></head>
  <body style=3D"margin:0;padding:24px;font-family:Arial,sans-serif;font-si=
ze:16px;line-height:24px">
    <img src=3D"https://example.org/news/52.jpg" alt=3D"Coffee beans" width=
=3D"480" height=3D"160">
    <h1 style=3D"font-size:22px;line-height:30px">This week at Caf=E9 Examp=
le</h1>
    <p>A new roast, and we close at 4 pm on Monday.</p>
    <p><a href=3D"https://example.org/news/52">Read more</a></p>
    <p><a href=3D"https://example.org/leave?u=3D42">Unsubscribe</a></p>
    <img src=3D"https://example.org/open.gif?u=3D42" width=3D"1" height=3D"=
1" alt=3D"">
  </body>
</html>

--news--

--forward--
`
