# frozen_string_literal: true

module OpenSend
  module Paging
    LISTING = :opensend_listing
    NOT_A_LIST = "OpenSend.each takes a list call of the client, such as client.contacts.method(:list), " \
                 "without before."
    LIMIT = "limit"
    OFFSET = "offset"
    AFTER = "after"
    BEFORE = "before"
    CURSOR = "cursor"
    ITEMS = :data
    MORE = :hasMore
    FOLLOWING = :next
    ID = :id

    private_constant(
      :LISTING,
      :NOT_A_LIST,
      :LIMIT,
      :OFFSET,
      :AFTER,
      :BEFORE,
      :CURSOR,
      :ITEMS,
      :MORE,
      :FOLLOWING,
      :ID,
    )

    def self.not_a_list
      Error.new(NOT_A_LIST, code: INVALID_OPTION_CODE)
    end

    def self.listed(name)
      waiting = Thread.current[LISTING]
      return if waiting.nil? || !waiting.empty?

      fields = LISTS[name]
      raise not_a_list if fields.nil?

      waiting << fields
    end

    def self.walk(call, params, fields)
      raise not_a_list unless call.respond_to?(:call)

      asked = {}
      Hash.try_convert(params)&.each { |key, value| asked[key.to_s] = value }
      fields.each { |key, value| asked[key.to_s] = value }
      raise not_a_list unless asked[BEFORE].nil?

      asked[LIMIT] = PAGE_LIMIT if asked[LIMIT].nil?
      offset = asked[OFFSET] || 0
      page, taken = first(call, asked)
      loop do
        items = items_of(page)
        items.each { |item| yield item }
        return if items.empty?

        if taken.include?(CURSOR)
          following = page[FOLLOWING]
          return if following.nil? || following == "" || following == false

          asked[CURSOR] = following
        elsif page[MORE] == false
          return
        elsif taken.include?(AFTER) && id_of(items.last)
          asked[AFTER] = id_of(items.last)
          asked.delete(OFFSET)
        elsif taken.include?(OFFSET)
          offset = Integer(offset) + items.size
          asked[OFFSET] = offset
        else
          return
        end
        page = call.call(asked.dup)
      end
    end

    def self.first(call, asked)
      saved = Thread.current[LISTING]
      waiting = []
      Thread.current[LISTING] = waiting
      page = call.call(asked.dup)
      raise not_a_list if waiting.empty?

      [page, waiting.first]
    ensure
      Thread.current[LISTING] = saved
    end

    def self.items_of(page)
      items = page.is_a?(Hash) ? page[ITEMS] : nil
      items.is_a?(Array) ? items : []
    end

    def self.id_of(item)
      found = item.is_a?(Hash) ? item[ID] : nil
      found.is_a?(String) ? found : nil
    end
  end

  private_constant :Paging

  def self.each(call, params = nil, **fields, &block)
    return enum_for(:each, call, params, **fields) unless block

    Paging.walk(call, params, fields, &block)
  end
end
