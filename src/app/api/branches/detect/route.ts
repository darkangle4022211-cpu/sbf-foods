import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { selectNearestBranch } from "@/lib/geo/haversine";
import { getActiveBranches, getBranchMenuPayload } from "@/lib/menu/query";
import { lookupIpCoordinates } from "@/lib/geo/ip";

const detectBodySchema = z.object({
  lat: z.number().min(-90).max(90).nullable().optional(),
  lng: z.number().min(-180).max(180).nullable().optional(),
  preferredBranchSlug: z.string().trim().max(80).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json().catch(() => ({}));
    const parsed = detectBodySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
    }

    const branches = await getActiveBranches();
    if (branches.length === 0) {
      return NextResponse.json({ error: "No active branches available" }, { status: 404 });
    }

    const { lat, lng, preferredBranchSlug } = parsed.data;

    // If customer explicitly chose a branch in session, honor it while still computing radius status if coords exist
    if (preferredBranchSlug) {
      const menu = await getBranchMenuPayload(preferredBranchSlug);
      if (menu) {
        return NextResponse.json({
          detection: {
            branch: menu.branch,
            distanceKm: null,
            withinDeliveryRadius: true,
            nearestBranchForPickup: null,
            source: "fallback" as const,
          },
          menu,
        });
      }
    }

    let resolvedLat = lat ?? null;
    let resolvedLng = lng ?? null;
    let source: "gps" | "ip" | "fallback" =
      resolvedLat !== null && resolvedLng !== null ? "gps" : "fallback";

    if (resolvedLat === null || resolvedLng === null) {
      const ipGeo = await lookupIpCoordinates(req);
      if (ipGeo.lat !== null && ipGeo.lng !== null) {
        resolvedLat = ipGeo.lat;
        resolvedLng = ipGeo.lng;
        source = "ip";
      }
    }

    const detection = selectNearestBranch(branches, resolvedLat, resolvedLng, source);
    if (!detection) {
      return NextResponse.json({ error: "No active branches" }, { status: 404 });
    }

    const menu = await getBranchMenuPayload(detection.branch.slug);
    return NextResponse.json({ detection, menu });
  } catch (err) {
    console.error("[/api/branches/detect]", err);
    return NextResponse.json(
      { error: "Failed to detect nearest branch" },
      { status: 500 }
    );
  }
}
