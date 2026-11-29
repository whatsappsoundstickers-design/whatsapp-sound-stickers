/**
 * Lightweight Upstash Redis REST client (server-side only).
 * Never expose UPSTASH_REDIS_REST_TOKEN to client bundles.
 */

function getRedisConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/+$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url, token };
}

export function isRedisConfigured(): boolean {
  return getRedisConfig() !== null;
}

export async function redisCommand<T = unknown>(
  args: Array<string | number>
): Promise<T> {
  const cfg = getRedisConfig();
  if (!cfg) {
    throw new Error("Upstash Redis environment variables are not configured.");
  }

  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    cache: "no-store",
  });

  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`Upstash Redis HTTP ${res.status}: ${txt}`);
  }

  const json = (await res.json()) as { result: T; error?: string };
  if (json.error) {
    throw new Error(`Upstash Redis error: ${json.error}`);
  }
  return json.result;
}

export async function checkRateLimit(
  key: string,
  maxRequests: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number }> {
  if (!isRedisConfigured()) {
    return { allowed: true, remaining: maxRequests };
  }

  const count = await redisCommand<number>(["INCR", key]);
  if (count === 1) {
    await redisCommand(["EXPIRE", key, windowSeconds]);
  }
  return {
    allowed: count <= maxRequests,
    remaining: Math.max(0, maxRequests - count),
  };
}
