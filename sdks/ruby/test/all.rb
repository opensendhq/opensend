# frozen_string_literal: true

Dir.glob(File.join(__dir__, "test_*.rb")).sort.each { |file| require file }
