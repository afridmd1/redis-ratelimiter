const luaScript = `
      local now = tonumber(ARGV[2])
      local window_start = now - tonumber(ARGV[3]) * 1000

      redis.call("ZREMRANGEBYSCORE", KEYS[1], 0, window_start)

      local current_count = redis.call("ZCARD", KEYS[1])

      if current_count >= tonumber(ARGV[1]) then
        local oldest_request = redis.call("ZRANGE", KEYS[1], 0, 0, "WITHSCORES")
        local oldest_timestamp = tonumber(oldest_request[2])

        local retry_after_ms = oldest_timestamp + tonumber(ARGV[3]) * 1000 - now
        local retry_after = math.ceil(retry_after_ms / 1000)
        
        return { current_count, retry_after, 0 }
      end

      redis.call("ZADD", KEYS[1], now, ARGV[4])
      redis.call("EXPIRE", KEYS[1], tonumber(ARGV[3]))

      return { current_count + 1, 0, 1 }
    `;

const RATE_LIMIT = 10; // max requests

const RATE_LIMIT_WINDOW = 60; // window in seconds

export { luaScript, RATE_LIMIT, RATE_LIMIT_WINDOW };
