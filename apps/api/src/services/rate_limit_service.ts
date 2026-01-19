import { redisConnection } from "../config/redis.js";
import { env } from "../config/env.js";

const rateLimitScript = `
local key = KEYS[1]
local limit = tonumber(ARGV[1])
local ttl = tonumber(ARGV[2])
local current = tonumber(redis.call("GET", key) or "0")
if current >= limit then
  return {0, current}
end
current = redis.call("INCR", key)
if current == 1 then
  redis.call("EXPIRE", key, ttl)
end
return {1, current}
`;

export const check_rate_limit = async (rateKey: string, hourlyLimit: number) => {
  const result = (await redisConnection.eval(rateLimitScript, 1, rateKey, hourlyLimit, env.rateLimitTtlSeconds)) as [
    number,
    number
  ];
  return {
    allowed: result[0] === 1,
    current: result[1]
  };
};
