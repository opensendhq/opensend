# frozen_string_literal: true

module OpenSend
  class Error < StandardError
    attr_reader :code, :status, :type, :request_id, :retry_after

    def initialize(message, code:, status: nil, type: nil, request_id: nil, retry_after: nil)
      super(message)
      @code = code
      @status = status
      @type = type
      @request_id = request_id
      @retry_after = retry_after
    end

    def inspect
      "#<#{self.class.name}: #{message} (code: #{code.inspect}, status: #{status.inspect}, " \
        "request_id: #{request_id.inspect})>"
    end
  end
end
