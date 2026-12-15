export class RateLimiter {
  constructor(nowOrOptions = () => Date.now(), options = {}) {
    this.now = typeof nowOrOptions === "function" ? nowOrOptions : (() => Date.now());
    const configured = typeof nowOrOptions === "function" ? options : nowOrOptions;
    this.limits = {
      publicAuthLimit: configured.publicAuthLimit ?? 12,
      publicAuthWindowMs: configured.publicAuthWindowMs ?? 900000,
      allLimit: configured.allLimit ?? 600,
      allWindowMs: configured.allWindowMs ?? 60000,
      userLimit: configured.userLimit ?? 300,
      userWindowMs: configured.userWindowMs ?? 60000,
    };
    this.buckets = new Map();
  }

  consume(key, limit, windowMs) {
    const now = this.now();
    const current = this.buckets.get(key);
    if (!current || current.resetAt <= now) {
      this.buckets.set(key, { count: 1, resetAt: now + windowMs });
      return { allowed: true, retryAfter: 0 };
    }
    current.count += 1;
    return { allowed: current.count <= limit, retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) };
  }

  check(ip, userId, sensitive = false) {
    if (this.buckets.size > 10000) {
      const now = this.now();
      for (const [key, bucket] of this.buckets) if (bucket.resetAt <= now) this.buckets.delete(key);
    }
    const ipResult = this.consume(
      `ip:${ip}:${sensitive ? "auth" : "all"}`,
      sensitive ? this.limits.publicAuthLimit : this.limits.allLimit,
      sensitive ? this.limits.publicAuthWindowMs : this.limits.allWindowMs,
    );
    if (!ipResult.allowed) return ipResult;
    return userId ? this.consume(`user:${userId}`, this.limits.userLimit, this.limits.userWindowMs) : ipResult;
  }
}
