# frozen_string_literal: true

require "minitest/autorun"
require "open3"
require "rbconfig"
require "opensend"

class PackageTest < Minitest::Test
  ROOT = File.expand_path("..", __dir__)
  OWN_METHODS = %i[base_url timeout max_retries inspect].freeze

  def spec
    Gem::Specification.load(File.join(ROOT, "opensend-sdk.gemspec"))
  end

  def groups
    OpenSend::Client.public_instance_methods(false) - OWN_METHODS
  end

  def test_the_gemspec_names_its_version_its_ruby_and_the_files_it_ships
    assert_equal "opensend-sdk", spec.name
    assert_equal OpenSend::VERSION, spec.version.to_s
    assert_equal Gem::Requirement.new(">= 3.3"), spec.required_ruby_version
    assert_equal "MIT", spec.license
    assert_empty spec.runtime_dependencies
    files = Dir.glob("lib/**/*.rb", base: ROOT).sort
    assert_operator files.size, :>=, 7
    assert_equal (files + %w[README.md LICENSE]).sort, spec.files.sort
  end

  def test_runs_on_the_ruby_it_names
    assert spec.required_ruby_version.satisfied_by?(Gem::Version.new(RUBY_VERSION))
  end

  def test_exports_what_it_names
    assert_equal %i[Client Error Resource Resources SIGNATURE_HEADER VERSION], OpenSend.constants.sort
    assert_respond_to OpenSend, :verify_webhook
    assert_respond_to OpenSend, :each
    assert_equal %i[payload signature secret tolerance_seconds now],
                 OpenSend.method(:verify_webhook).parameters.map(&:last)
  end

  def test_every_group_is_a_method_of_the_client_and_every_call_a_method_of_its_group
    client = OpenSend::Client.new("os_test_key", base_url: "https://mail.example.com")
    assert_operator groups.size, :>, 20
    calls = groups.sum do |group|
      resource = client.public_send(group)
      assert_kind_of OpenSend::Resource, resource
      assert_same resource, client.public_send(group)
      resource.class.public_instance_methods(false).size
    end
    assert_operator calls, :>, 100
  end

  def test_no_group_or_call_takes_a_name_every_object_has_but_send
    taken = Object.public_instance_methods
    assert_empty groups & taken
    OpenSend::Resources.constants.each do |name|
      calls = OpenSend::Resources.const_get(name).public_instance_methods(false)
      assert_empty((calls & taken) - [:send], name)
    end
  end

  def test_loads_without_a_warning
    lib = File.dirname($LOADED_FEATURES.find { |feature| feature.end_with?("/opensend.rb") })
    _, warnings, status = Open3.capture3(RbConfig.ruby, "-w", "-I", lib, "-e", 'require "opensend"')
    assert status.success?
    assert_equal "", warnings
  end

  def test_the_name_of_the_gem_loads_it_too
    lib = File.join(ROOT, "lib")
    version, warnings, status = Open3.capture3(
      RbConfig.ruby, "-w", "-I", lib, "-e", 'require "opensend-sdk"; print OpenSend::VERSION'
    )
    assert status.success?
    assert_equal "", warnings
    assert_equal OpenSend::VERSION, version
  end
end
