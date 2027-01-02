# Licensing

OpenSend is open source under the MIT licence, whose text is in [LICENSE](LICENSE): the dashboard,
the API with its MCP server, the SDKs, the command line, the server you can host yourself, the docs,
the copy of the Nextmail SDK the API sends through (`packages/sdk`), the catalog of the components
they are built from (`apps/design-system`), and the tooling that builds and checks them.

A few parts of this repository are published but not open source. The MIT licence does not cover
them. They are listed here, with what you may do with them.

## What is not open source

1. **The website**: `apps/web`, its pages, its configuration and its pictures. Two things in it are
   under the MIT licence all the same:
   - The code of the template gallery, which is there for you to copy: `apps/web/public/templates/code`.
   - The files the dashboard copies from it (`SHARED_PUBLIC_FILES` in
     `packages/app/constants/scripts.ts`), apart from the logos and pictures of the brand among them,
     which [TRADEMARKS.md](TRADEMARKS.md) covers, and the fonts, which keep their own licence.
2. **The content of the website kept in the shared packages**: the blog posts
   (`packages/app/constants/blog-post-*.ts`), the notes of the template gallery
   (`packages/app/constants/template-notes-*.ts`) and the words of the marketing pages, the blog and
   the template gallery (the "homepage", "site", "blog" and "templates" messages in
   `packages/messages/messages/en.json`).
3. **The admin panel**: `apps/admin`, `apps/api/wrangler.admin.jsonc`, and the admin API in
   `apps/api`, which is `apps/api/src/lib/admin`, `apps/api/src/routes/admin-group.ts`,
   `apps/api/src/workers/admin.ts`, `apps/api/src/constants/admin.ts`,
   `apps/api/src/types/interfaces/admin.ts`, `apps/api/src/types/types/admin.ts`,
   `apps/api/scripts/admin-role.ts` and every file under `apps/api/src` and `apps/api/test` whose name
   starts with "admin-"; the scripts that start and check it (`scripts/admin-smoke`,
   `scripts/dev-admin-api.sh` and `scripts/dev-admin-web.sh`); and its words (the "admin" messages and
   the "admin" errors in `packages/messages/messages/en.json`). The admin's database migrations are the
   exception: they are under the MIT licence, because every server you host yourself runs them.

The name OpenSend and its logo are licensed by neither: see [TRADEMARKS.md](TRADEMARKS.md).
Third-party files keep their own licences, such as the Geist fonts in `apps/web/public/brand` (the SIL
Open Font License, in `OFL.txt` beside them).

## What you may do with those parts

Copyright (c) 2026 OpenSend. All rights reserved.

1. You may read them, and change them in a fork of this repository, for the sole purpose of
   proposing those changes to OpenSend in a pull request.
2. Any other use, copy, modification, publication or distribution of them, in whole or in part,
   needs OpenSend's written permission. That includes running the website or the admin panel, and
   building another product or website from them.
3. When you propose a change to these parts, you grant OpenSend a perpetual, worldwide, free
   licence to use, change, publish and relicense that change, and you confirm that you have the
   right to grant it.

THESE PARTS ARE PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT
NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT
OF OR IN CONNECTION WITH THESE PARTS OR THE USE OR OTHER DEALINGS IN THEM.

To ask for a permission, write to us through the contact page at https://opensend.sh/contact.
