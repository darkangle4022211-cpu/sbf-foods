import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/supabase/admin";

export async function GET(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q || q.length < 3) {
    return NextResponse.json({ results: [] });
  }

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&countrycodes=pk&q=${encodeURIComponent(
      q
    )}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "SBF-Foods-Admin-Locator/1.0",
        "Accept-Language": "en",
      },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) {
      return NextResponse.json({ error: "Geocoding service failed" }, { status: 502 });
    }
    const raw = await res.json();
    const results = (Array.isArray(raw) ? raw : []).map((r) => ({
      displayName: String(r.display_name ?? ""),
      lat: Number(r.lat),
      lng: Number(r.lon),
    }));
    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ error: "Address search timed out" }, { status: 504 });
  }
}
