# frozen_string_literal: true

require "minitest/autorun"
require "opensend"
require_relative "harness"

class PagingTest < Minitest::Test
  include Harness::Helpers

  def page(ids, more: nil, following: :none)
    body = { object: "list", data: ids.map { |id| { object: "contact", id: id } } }
    body[:hasMore] = more unless more.nil?
    body[:next] = following unless following == :none
    Harness.json(body)
  end

  def test_walks_a_list_by_the_id_of_the_last_item
    Harness::Server.open(page(%w[ct_1 ct_2], more: true), page(%w[ct_3], more: false)) do |server|
      client = OpenSend::Client.new(KEY, base_url: server.url)
      walked = OpenSend.each(client.contacts.method(:list), limit: 2, q: "ada").map { |contact| contact[:id] }
      assert_equal %w[ct_1 ct_2 ct_3], walked
      assert_equal ["/v1/contacts?limit=2&q=ada", "/v1/contacts?limit=2&q=ada&after=ct_2"], server.seen.map(&:path)
    end
  end

  def test_starts_at_an_offset_once_and_goes_on_by_the_id_of_the_last_item
    Harness::Server.open(page(%w[ct_3 ct_4], more: true), page(%w[ct_5], more: false)) do |server|
      client = OpenSend::Client.new(KEY, base_url: server.url)
      walked = OpenSend.each(client.contacts.method(:list), limit: 2, offset: 2).map { |contact| contact[:id] }
      assert_equal %w[ct_3 ct_4 ct_5], walked
      assert_equal ["/v1/contacts?limit=2&offset=2", "/v1/contacts?limit=2&after=ct_4"], server.seen.map(&:path)
    end
  end

  def test_walks_the_suppressions_by_the_cursor_each_page_names
    Harness::Server.open(page(%w[sup_1], more: true, following: "n1"), page(%w[sup_2], more: false, following: nil)) do |server|
      client = OpenSend::Client.new(KEY, base_url: server.url)
      walked = []
      OpenSend.each(client.suppressions.method(:list)) { |entry| walked << entry[:id] }
      assert_equal %w[sup_1 sup_2], walked
      assert_equal ["/v1/suppressions?limit=100", "/v1/suppressions?limit=100&cursor=n1"], server.seen.map(&:path)
    end
  end

  def test_walks_a_list_with_no_cursor_by_offset
    Harness::Server.open(page(%w[v_1 v_2], more: true), page(%w[v_3], more: true), page([])) do |server|
      client = OpenSend::Client.new(KEY, base_url: server.url)
      walked = OpenSend.each(client.templates.method(:versions), id: "tpl_1", limit: 2).map { |version| version[:id] }
      assert_equal %w[v_1 v_2 v_3], walked
      assert_equal [
        "/v1/templates/tpl_1/versions?limit=2",
        "/v1/templates/tpl_1/versions?limit=2&offset=2",
        "/v1/templates/tpl_1/versions?limit=2&offset=3",
      ], server.seen.map(&:path)
    end
  end

  def test_asks_for_the_next_page_only_when_the_loop_gets_there
    Harness::Server.open(page(%w[ct_1 ct_2], more: true), page(%w[ct_3], more: false)) do |server|
      client = OpenSend::Client.new(KEY, base_url: server.url)
      pages = OpenSend.each(client.contacts.method(:list))
      assert_equal [], server.seen
      assert_equal %w[ct_1], pages.first(1).map { |contact| contact[:id] }
      assert_equal ["/v1/contacts?limit=100"], server.seen.map(&:path)
    end
  end

  def test_takes_a_function_that_makes_one_list_call
    Harness::Server.open(page(%w[dl_1], more: false)) do |server|
      client = OpenSend::Client.new(KEY, base_url: server.url)
      deliveries = ->(input) { client.webhooks.deliveries("wh_1", input) }
      assert_equal %w[dl_1], OpenSend.each(deliveries).map { |delivery| delivery[:id] }
      assert_equal ["/v1/webhooks/wh_1/deliveries?limit=100"], server.seen.map(&:path)
    end
  end

  def test_refuses_what_is_not_a_list_and_sends_nothing
    Harness::Server.open do |server|
      client = OpenSend::Client.new(KEY, base_url: server.url)
      assert_equal "invalid_option", code_of { OpenSend.each(client.domains.method(:create), name: "mail.example.com").to_a }
      assert_equal "invalid_option", code_of { OpenSend.each(client.contacts.method(:list), before: "ct_9").to_a }
      assert_equal "invalid_option", code_of { OpenSend.each(->(_input) { { data: [] } }).to_a }
      assert_equal "invalid_option", code_of { OpenSend.each("contacts.list").to_a }
      assert_equal [], server.seen
    end
  end
end
