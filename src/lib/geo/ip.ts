import type { NextRequest } from "next/server";

export interface IpGeoResult {
  lat: number | null;
  lng: number | null;
  city: string | null;
  source: "headers" | "ipapi" | "fallback";
}

function extractClientIp(req: NextRequest): string | null {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first && first !== "::1" && first !== "127.0.0.1") return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp && realIp !== "::1" && realIp !== "127.0.0.1") return realIp;
  return null;
}

export async function lookupIpCoordinates(req: NextRequest): Promise<IpGeoResult> {
  // 1. Vercel edge geolocation headers
  const vercelLat = req.headers.get("x-vercel-ip-latitude");
  const vercelLng = req.headers.get("x-vercel-ip-longitude");
  if (vercelLat && vercelLng) {
    const lat = Number(vercelLat);
    const lng = Number(vercelLng);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return {
        lat,
        lng,
        city: req.headers.get("x-vercel-ip-city"),
        source: "headers",
      };
    }
  }

  // 2. Fallback to ipwho.is when running outside Vercel
  const ip = extractClientIp(req);
  const url = ip ? `https://ipwho.is/${encodeURIComponent(ip)}` : "https://ipwho.is/";
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(2500),
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      if (
        data?.success &&
        Number.isFinite(data.latitude) &&
        Number.isFinite(data.longitude)
      ) {
        return {
          lat: data.latitude,
          lng: data.longitude,
          city: data.city ?? null,
          source: "ipapi",
        };
      }
    }
  } catch {
    // Graceful fallback
  }

  return { lat: null, lng: null, city: null, source: "fallback" };
}
