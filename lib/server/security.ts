import { z } from "zod";

const buckets = new Map<string, { count: number; resetAt: number }>();

export const loginInput = z.object({
  email: z.string().trim().email().max(180),
  password: z.string().min(8).max(100),
}).strict();

export const registrationInput = loginInput.extend({
  name: z.string().trim().min(3).max(120),
}).strict();

export function clientAddress(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-real-ip")
    || "unknown";
}

export function allowRequest(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (buckets.size > 10_000) {
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(bucketKey);
    }
  }
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfter: 0 };
  }
  current.count += 1;
  return {
    allowed: current.count <= limit,
    retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
  };
}

export async function readJson(request: Request, maxBytes = 64_000) {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > maxBytes) throw new Error("PAYLOAD_TOO_LARGE");
  const body = await request.text();
  if (Buffer.byteLength(body, "utf8") > maxBytes) throw new Error("PAYLOAD_TOO_LARGE");
  return JSON.parse(body || "{}");
}
