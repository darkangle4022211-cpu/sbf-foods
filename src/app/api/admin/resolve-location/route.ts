import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedAdmin } from "@/lib/supabase/admin";
import { decodePlusCode, LAHORE_REFERENCE } from "@/lib/geo/plus-code";

const bodySchema = z.object({
  input: z.string().trim().min(3).max(600),
});

function extractCoordsFromText(text: string): { lat: number; lng: number } | null {
  // Patterns seen in Google Maps URLs & HTML meta tags:
  // 1) @31.4221875,74.3628125
  // 2) !3d31.4221875!4d74.3628125
  // 3) ?q=31.4221875,74.3628125 or ll=31.4221875,74.3628125 or center=31.4221875%2C74.3628125
  const patterns = [
    /@(-?\d{1,2}\.\d{3,}),\s*(-?\d{1,3}\.\d{3,})/,
    /!3d(-?\d{1,2}\.\d{3,})!4d(-?\d{1,3}\.\d{3,})/,
    /[?&](?:q|ll|center)=(-?\d{1,2}\.\d{3,})(?:,|%2C)\s*(-?\d{1,3}\.\d{3,})/i,
    /(-?\d{1,2}\.\d{4,})\s*,\s*(-?\d{1,3}\.\d{4,})/,
  ];

  for (const rx of patterns) {
    const m = text.match(rx);
    if (m) {
      const lat = Number(m[1]);
      const lng = Number(m[2]);
      if (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        lat >= -90 &&
        lat <= 90 &&
        lng >= -180 &&
        lng <= 180
      ) {
        return { lat, lng };
      }
    }
  }
  return null;
}

function isAllowedMapsHost(urlString: string): boolean {
  try {
    const u = new URL(urlString);
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    const host = u.hostname.toLowerCase();
    return (
      host === "maps.app.goo.gl" ||
      host === "goo.gl" ||
      host === "maps.google.com" ||
      host === "www.google.com" ||
      host === "google.com" ||
      host.endsWith(".google.com") ||
      host.endsWith(".google.com.pk")
    );
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const raw = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Provide a valid link or Plus Code." }, { status: 400 });
  }

  const input = parsed.data.input;

  // Case 1: Google Maps URL (including short maps.app.goo.gl links)
  if (/^https?:\/\//i.test(input)) {
    const directCoords = extractCoordsFromText(input);
    if (directCoords) {
      return NextResponse.json({ ...directCoords, source: "google_maps_url" });
    }

    if (!isAllowedMapsHost(input)) {
      return NextResponse.json(
        { error: "Only Google Maps links (maps.app.goo.gl / google.com/maps) are supported." },
        { status: 400 }
      );
    }

    try {
      const res = await fetch(input, {
        method: "GET",
        redirect: "follow",
        headers: {
          "User-Agent":
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        },
        signal: AbortSignal.timeout(8000),
      });

      // Check resolved final URL first
      const fromFinalUrl = extractCoordsFromText(res.url);
      if (fromFinalUrl) {
        return NextResponse.json({
          ...fromFinalUrl,
          resolvedUrl: res.url,
          source: "google_maps_shortlink",
        });
      }

      // Check HTML body (og:image / staticmap / canonical / embedded state)
      const html = await res.text();
      const fromHtml = extractCoordsFromText(html);
      if (fromHtml) {
        return NextResponse.json({
          ...fromHtml,
          resolvedUrl: res.url,
          source: "google_maps_html",
        });
      }

      return NextResponse.json(
        { error: "Could not extract coordinates from that Google Maps link." },
        { status: 422 }
      );
    } catch {
      return NextResponse.json(
        { error: "Failed to resolve short Google Maps link." },
        { status: 502 }
      );
    }
  }

  // Case 2: Plus Code (e.g., "C9C7+V4 Lahore" or "8J3PC9C7+V4")
  try {
    let refLat = LAHORE_REFERENCE.lat;
    let refLng = LAHORE_REFERENCE.lng;

    // If a locality suffix is present beyond "Lahore", resolve its reference via Nominatim
    const locality = input
      .replace(/[23456789CFGHJMPQRVWX]{2,8}\+[23456789CFGHJMPQRVWX]{0,3}/i, "")
      .trim();

    if (locality && !/^lahore(,?\s*pakistan)?$/i.test(locality)) {
      try {
        const nomRes = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(
            locality
          )}`,
          {
            headers: { "User-Agent": "SBF-Foods-Admin/1.0" },
            signal: AbortSignal.timeout(4000),
          }
        );
        if (nomRes.ok) {
          const nomData = await nomRes.json();
          if (Array.isArray(nomData) && nomData[0]) {
            refLat = Number(nomData[0].lat);
            refLng = Number(nomData[0].lon);
          }
        }
      } catch {
        // Keep Lahore default reference
      }
    }

    const decoded = decodePlusCode(input, refLat, refLng);
    return NextResponse.json({
      lat: decoded.lat,
      lng: decoded.lng,
      fullCode: decoded.fullCode,
      source: "plus_code",
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unrecognized Google Maps link or Plus Code.",
      },
      { status: 400 }
    );
  }
}
