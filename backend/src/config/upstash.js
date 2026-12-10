import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
let redis;
const limiters = new Map();
export function getLimiter(scope, count, seconds) {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) return null;
  redis ||= Redis.fromEnv();
  if (!limiters.has(scope)) limiters.set(scope, new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(count, `${seconds} s`), prefix: `thinknotes:${scope}` }));
  return limiters.get(scope);
}
