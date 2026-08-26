const PRIVATE_IP =
  /^(::1|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|fc00:|fe80:)/i;

type GeoResult = { country: string | null; city: string | null };

/**
 * Free IP geolocation via ip-api.com (45 req/min, no key).
 * Skips private/loopback IPs; fails soft to nulls so redirects stay fast.
 */
export async function lookupGeo(ip: string | null): Promise<GeoResult> {
  if (!ip || PRIVATE_IP.test(ip)) return { country: null, city: null };
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1500);
    const res = await fetch(
      `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,country,city`,
      { signal: controller.signal, cache: "no-store" }
    );
    clearTimeout(timeout);
    const data = (await res.json()) as {
      status: string;
      country?: string;
      city?: string;
    };
    if (data.status !== "success") return { country: null, city: null };
    return { country: data.country ?? null, city: data.city ?? null };
  } catch {
    return { country: null, city: null };
  }
}

export function clientIpFrom(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headers.get("x-real-ip");
}
