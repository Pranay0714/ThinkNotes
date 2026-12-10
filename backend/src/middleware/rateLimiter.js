import { getLimiter } from "../config/upstash.js";
const buckets = new Map();
const cleanup = setInterval(() => { for (const [key, value] of buckets) if (value.end <= Date.now()) buckets.delete(key); }, 60000);
cleanup.unref();
export function rateLimit(scope, count, seconds) {
  return async (req, res, next) => {
    const identifier = String(req.user?.userId || req.ip);
    const key = `${scope}:${identifier}`;
    let allowed;
    try {
      const limiter = getLimiter(scope, count, seconds);
      if (limiter) allowed = (await limiter.limit(identifier)).success;
    } catch { console.warn("Redis rate limiter unavailable; using local fallback"); }
    if (allowed === undefined) {
      const now = Date.now();
      let entry = buckets.get(key);
      if (!entry || entry.end <= now) {
        if (buckets.size >= 10000 && !buckets.has(key)) return res.status(429).json({ message: "Too many requests, try again later" });
        entry = { count: 0, end: now + seconds * 1000 };
        buckets.set(key, entry);
      }
      allowed = ++entry.count <= count;
    }
    if (!allowed) return res.status(429).json({ message: "Too many requests, try again later" });
    next();
  };
}
