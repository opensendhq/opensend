import { expect } from 'bun:test'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { AN_HOUR_MS, both, emailCount, newestEmail, refuses, sends, SUBJECT, verifies } from '#api-test/stacks/checks'
import type { StackProject, StackRun } from '#api-test/stacks/types'

const PYTHON_SDK = '1.2.0'
const RUBY_SDK = '1.1.0'
const PHP_SDK = '1.1.0'
const DOTNET_SDK = '1.1.0'
const JAVA_SDK = '1.1.0'
const RUST_SDK = '1.1.0'

const plain = (run: StackRun): Record<string, string> => ({
  OPENSEND_API_KEY: run.key,
  WEBHOOK_SECRET: run.secret,
})

const pip = (...packages: string[]): string[][] => [
  ['python3', '-m', 'venv', '.venv'],
  ['.venv/bin/pip', 'install', '--quiet', '--disable-pip-version-check', `opensend-sdk==${PYTHON_SDK}`, ...packages],
]

const DJANGO_TOKEN = 'a'.repeat(32)

const DJANGO_SETTINGS = `from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
SECRET_KEY = "only for the test"
DEBUG = True
ALLOWED_HOSTS = ["*"]
INSTALLED_APPS = ["django.contrib.contenttypes", "django.contrib.auth"]
MIDDLEWARE = ["django.middleware.common.CommonMiddleware", "django.middleware.csrf.CsrfViewMiddleware"]
ROOT_URLCONF = "shop.urls"
`

const DJANGO_MAIL = `from django.core.mail import EmailMultiAlternatives, send_mail

send_mail("Plain", "Hello", None, ["ada@example.com"])
message = EmailMultiAlternatives(
    "With a file", "Hello", None, ["Ada <ada@example.com>"], reply_to=["Help <help@example.com>"], headers={"X-Order": "1042"}
)
message.attach_alternative("<p>Hello</p>", "text/html")
message.attach("note.txt", "a note", "text/plain")
print(message.send())
`

const RAILS_MAIL = `class ReceiptMailer < ActionMailer::Base
  default from: "Acme <hello@mail.example.com>"

  def receipt
    attachments["note.txt"] = "a note"
    headers["X-Order"] = "1042"
    mail(to: "Ada <ada@example.com>", reply_to: "Help <help@example.com>", subject: "With a file") do |format|
      format.text { render plain: "Hello" }
      format.html { render html: "<p>Hello</p>".html_safe }
    end
  end
end

ActionMailer::Base.delivery_method = :opensend
ReceiptMailer.receipt.deliver_now
`

const SWOOSH_MAIL = `import Swoosh.Email

{:ok, _} = Application.ensure_all_started(:req)

{:ok, _} =
  new()
  |> from({"Acme", "hello@mail.example.com"})
  |> to({"Ada", "ada@example.com"})
  |> reply_to({"Help", "help@example.com"})
  |> subject("With a file")
  |> header("X-Order", "1042")
  |> text_body("Hello")
  |> html_body("<p>Hello</p>")
  |> attachment(Swoosh.Attachment.new({:data, "a note"}, filename: "note.txt", content_type: "text/plain", type: :attachment))
  |> Shop.MailAdapter.deliver([])
`

const POM = `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>4.2.1</version>
  </parent>
  <groupId>com.example</groupId>
  <artifactId>shop</artifactId>
  <version>1.0.0</version>
  <properties>
    <java.version>21</java.version>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-webmvc</artifactId>
    </dependency>
    <dependency>
      <groupId>sh.opensend</groupId>
      <artifactId>opensend</artifactId>
      <version>${JAVA_SDK}</version>
    </dependency>
  </dependencies>
  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
    </plugins>
  </build>
</project>
`

const sentWithFile = async (run: StackRun, before: number, count: number): Promise<void> => {
  expect(await emailCount(run)).toBe(before + count)
  const email = await newestEmail(run)
  expect({
    subject: email.subject,
    to: email.to,
    replyTo: email.replyTo,
    order: email.headers?.['X-Order'],
    html: String(email.html).includes('<p>Hello</p>'),
    text: String(email.text).includes('Hello'),
    files: (email.attachments ?? []).map((file: Record<string, string>) => file.filename),
  }).toEqual({
    subject: 'With a file',
    to: ['ada@example.com'],
    replyTo: 'help@example.com',
    order: '1042',
    html: true,
    text: true,
    files: ['note.txt'],
  })
}

const edit = (run: StackRun, path: string, change: (text: string) => string): void => {
  const file = join(run.folder, path)
  writeFileSync(file, change(readFileSync(file, 'utf8')))
}

export const OTHER_PROJECTS: Record<string, StackProject> = {
  django: {
    tools: ['python3'],
    scaffold: {
      'shop/__init__.py': '',
      'shop/settings.py': DJANGO_SETTINGS,
      'shop/wsgi.py':
        'import os\n\nfrom django.core.wsgi import get_wsgi_application\n\nos.environ.setdefault("DJANGO_SETTINGS_MODULE", "shop.settings")\napplication = get_wsgi_application()\n',
      'manage.py':
        'import os\nimport sys\n\nfrom django.core.management import execute_from_command_line\n\nos.environ.setdefault("DJANGO_SETTINGS_MODULE", "shop.settings")\nexecute_from_command_line(sys.argv)\n',
    },
    pasted: ['shop/settings.py'],
    install: pip('django==6.1.4'),
    prepare: async (run) => {
      const printed = readFileSync(join(run.folder, 'printed/shop/settings.py'), 'utf8')
      edit(run, 'shop/settings.py', (text) => `${text}\n${printed}`)
    },
    start: (run) => ['.venv/bin/python', 'manage.py', 'runserver', '--noreload', `127.0.0.1:${run.port}`],
    env: plain,
    check: async (run) => {
      await refuses(run, 403)
      await sends(run, '/api/send', { cookie: `csrftoken=${DJANGO_TOKEN}`, 'x-csrftoken': DJANGO_TOKEN })
      await verifies(run)
      const before = await emailCount(run)
      const out = await run.shell(
        ['.venv/bin/python', '-W', 'error', 'manage.py', 'shell', '-v', '0', '-c', DJANGO_MAIL],
        plain(run),
      )
      expect(out.trim()).toBe('1')
      await sentWithFile(run, before, 2)
    },
  },
  flask: {
    tools: ['python3'],
    scaffold: {},
    install: pip('flask==3.1.3'),
    start: (run) => ['.venv/bin/flask', '--app', 'app', 'run', '--host', '127.0.0.1', '--port', String(run.port)],
    env: plain,
    check: both,
  },
  fastapi: {
    tools: ['python3'],
    scaffold: {},
    install: pip('fastapi==0.168.4', 'uvicorn==0.58.0'),
    start: (run) => ['.venv/bin/uvicorn', 'main:app', '--host', '127.0.0.1', '--port', String(run.port)],
    env: plain,
    check: both,
  },
  rails: {
    tools: ['ruby', 'bundle'],
    scaffold: {},
    install: [
      ['gem', 'install', '--no-document', '--conservative', 'rails:8.1.4.1'],
      [
        'rails',
        '_8.1.4.1_',
        'new',
        '.',
        '--name=shop',
        '--force',
        '--api',
        '--skip-git',
        '--skip-docker',
        '--skip-active-record',
        '--skip-active-storage',
        '--skip-action-cable',
        '--skip-action-mailbox',
        '--skip-action-text',
        '--skip-bootsnap',
        '--skip-test',
        '--skip-kamal',
        '--skip-solid',
        '--skip-thruster',
        '--skip-rubocop',
        '--skip-brakeman',
        '--skip-ci',
        '--skip-dev-gems',
      ],
      ['bundle', 'add', 'opensend-sdk', '--version', RUBY_SDK],
    ],
    start: (run) => ['bin/rails', 'server', '-b', '127.0.0.1', '-p', String(run.port)],
    env: plain,
    check: async (run) => {
      await both(run)
      const before = await emailCount(run)
      writeFileSync(join(run.folder, 'mail_check.rb'), RAILS_MAIL)
      await run.shell(['bin/rails', 'runner', 'mail_check.rb'], plain(run))
      await sentWithFile(run, before, 1)
    },
  },
  symfony: {
    tools: ['php', 'composer'],
    scaffold: {},
    install: [
      ['composer', 'create-project', 'symfony/skeleton:8.2.*', '.', '--no-interaction', '--no-progress', '--quiet'],
      ['composer', 'require', `opensend/sdk:${PHP_SDK}`, 'symfony/monolog-bundle', '--no-interaction', '--no-progress', '--quiet'],
    ],
    keys: (run) => ({ '.env.local': `OPENSEND_API_KEY=${run.key}\nWEBHOOK_SECRET=${run.secret}\n` }),
    start: (run) => ['php', '-S', `127.0.0.1:${run.port}`, '-t', 'public', 'public/index.php'],
    check: both,
  },
  'spring-boot': {
    tools: ['mvn', 'java'],
    scaffold: {
      'pom.xml': POM,
      'src/main/java/com/example/shop/ShopApplication.java': `package com.example.shop;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class ShopApplication {
    public static void main(String[] args) {
        SpringApplication.run(ShopApplication.class, args);
    }
}
`,
    },
    prepare: async (run) => {
      await run.shell(['mvn', '-q', '-B', 'package', '-DskipTests'])
    },
    start: (run) => ['java', '-jar', 'target/shop-1.0.0.jar', `--server.port=${run.port}`],
    env: plain,
    check: both,
  },
  'aspnet-core': {
    tools: ['dotnet'],
    scaffold: {
      'shop.csproj': `<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <TreatWarningsAsErrors>true</TreatWarningsAsErrors>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="OpenSend" Version="${DOTNET_SDK}" />
  </ItemGroup>
</Project>
`,
    },
    prepare: async (run) => {
      await run.shell(['dotnet', 'build', '--nologo', '-v', 'q'])
    },
    start: (run) => ['dotnet', 'run', '--no-build', '--urls', `http://127.0.0.1:${run.port}`],
    env: plain,
    check: both,
  },
  axum: {
    tools: ['cargo'],
    scaffold: {
      'Cargo.toml': `[package]
name = "shop"
version = "0.1.0"
edition = "2024"

[dependencies]
axum = "0.8"
tokio = { version = "1", features = ["full"] }
opensend = "${RUST_SDK}"
`,
    },
    rewrite: (_, code, run) => code.replace('127.0.0.1:3000', `127.0.0.1:${run.port}`),
    prepare: async (run) => {
      await run.shell(['cargo', 'build', '--quiet'])
    },
    start: () => ['cargo', 'run', '--quiet'],
    env: plain,
    check: both,
  },
  elixir: {
    tools: ['elixir'],
    scaffold: {
      'check.exs': `Code.require_file("webhook.ex", __DIR__)
body = System.fetch_env!("BODY")
header = System.fetch_env!("SIGNATURE")
secret = System.fetch_env!("SECRET")
say = fn answer -> IO.puts(elem(answer, 0)) end
{:ok, event} = Webhook.verify(body, header, secret)
IO.puts(event["type"])
say.(Webhook.verify(body <> " ", header, secret))
say.(Webhook.verify(body, String.slice(header, 0..-2//1), secret))
say.(Webhook.verify(body, String.replace(header, "t=", "t=1"), secret))
say.(Webhook.verify(body, System.fetch_env!("STALE"), secret))
say.(Webhook.verify(body, nil, secret))
say.(Webhook.verify(body, header, "another"))
`,
    },
    rewrite: (_, code, run) => code.replace('https://api.opensend.sh', run.api),
    check: async (run) => {
      const before = await emailCount(run)
      const out = await run.shell(['elixir', 'send.exs'], plain(run))
      expect(out).toMatch(/em_\d+ queued\n$/)
      expect(await emailCount(run)).toBe(before + 1)
      expect((await newestEmail(run)).subject).toBe(SUBJECT)
      const answers = await run.shell(['elixir', 'check.exs'], {
        BODY: run.body,
        SIGNATURE: await run.sign(run.body),
        STALE: await run.sign(run.body, Date.now() - AN_HOUR_MS),
        SECRET: run.secret,
      })
      expect(answers).toBe(`${JSON.parse(run.body).type}\n${'error\n'.repeat(6)}`)
    },
  },
  phoenix: {
    tools: ['mix'],
    scaffold: {},
    pasted: ['config/runtime.exs', 'lib/shop_web/endpoint.ex', 'lib/shop_web/router.ex'],
    install: [
      ['mix', 'local.hex', '--force'],
      ['mix', 'local.rebar', '--force'],
      ['mix', 'archive.install', 'hex', 'phx_new', '1.8.19', '--force'],
      [
        'sh',
        '-c',
        'yes | mix phx.new . --app shop --no-ecto --no-html --no-assets --no-gettext --no-dashboard --no-install',
      ],
    ],
    prepare: async (run) => {
      const printed = (path: string): string => readFileSync(join(run.folder, 'printed', path), 'utf8')
      edit(run, 'config/runtime.exs', (text) => (text.includes('config :shop, :email') ? text : `${text}\n${printed('config/runtime.exs')}`))
      edit(run, 'lib/shop_web/endpoint.ex', (text) =>
        text.includes('body_reader') ? text : text.replace(/ {2}plug Plug\.Parsers,[\s\S]*?Phoenix\.json_library\(\)\n/, printed('lib/shop_web/endpoint.ex')),
      )
      edit(run, 'lib/shop_web/router.ex', (text) =>
        text.includes('EmailController') ? text : text.replace(/ {2}scope "\/api", ShopWeb do[\s\S]*?\n {2}end\n/, printed('lib/shop_web/router.ex')),
      )
      if (!existsSync(join(run.folder, 'deps/req'))) await run.shell(['mix', 'deps.get'])
      await run.shell(['mix', 'compile'])
    },
    rewrite: (_, code, run) => code.replace('https://api.opensend.sh', run.api),
    start: () => ['mix', 'phx.server'],
    env: (run) => ({ ...plain(run), PORT: String(run.port) }),
    check: async (run) => {
      await both(run)
      const before = await emailCount(run)
      writeFileSync(join(run.folder, 'mail_check.exs'), SWOOSH_MAIL)
      await run.shell(['mix', 'run', '--no-start', 'mail_check.exs'], plain(run))
      await sentWithFile(run, before, 1)
    },
  },
}
