# frozen_string_literal: true

require_relative "lib/opensend/version"

Gem::Specification.new do |spec|
  spec.name = "opensend-sdk"
  spec.version = OpenSend::VERSION
  spec.authors = ["OpenSend"]
  spec.summary = "The Ruby SDK of OpenSend: send and receive email, and manage inboxes, broadcasts, " \
                 "contacts, templates, automations and webhooks."
  spec.description = "One call for every method an API key may call, written from the API's own list of " \
                     "methods, with no dependency outside the standard library."
  spec.homepage = "https://opensend.sh"
  spec.license = "MIT"
  spec.required_ruby_version = ">= 3.3"
  spec.metadata = {
    "homepage_uri" => "https://opensend.sh",
    "documentation_uri" => "https://opensend.sh/docs/sdk",
    "changelog_uri" => "https://opensend.sh/changelog/ruby",
  }
  spec.files = Dir.glob("lib/**/*.rb", base: __dir__).sort + ["README.md", "LICENSE"]
  spec.require_paths = ["lib"]
end
