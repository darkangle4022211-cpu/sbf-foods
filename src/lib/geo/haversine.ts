import type { Branch } from "@/types/database";

const EARTH_RADIUS_KM = 6371;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Computes great-circle distance in kilometers between two WGS84 points.
 */
export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
}

export interface BranchDetectionResult {
  branch: Branch;
  distanceKm: number | null;
  withinDeliveryRadius: boolean;
  nearestBranchForPickup: Branch | null;
  source: "gps" | "ip" | "fallback";
}

/**
 * Selects the nearest active branch given customer coordinates, respecting each branch's delivery radius.
 * Branches without coordinates yet (e.g., pending admin pin) are skipped for distance matching
 * and remain accessible via the manual branch switcher.
 */
export function selectNearestBranch(
  branches: Branch[],
  customerLat: number | null,
  customerLng: number | null,
  source: "gps" | "ip" | "fallback"
): BranchDetectionResult | null {
  const active = branches.filter((b) => b.is_active);
  if (active.length === 0) return null;

  if (customerLat === null || customerLng === null) {
    return {
      branch: active[0],
      distanceKm: null,
      withinDeliveryRadius: true,
      nearestBranchForPickup: null,
      source: "fallback",
    };
  }

  const withCoords = active
    .filter((b): b is Branch & { lat: number; lng: number } => b.lat !== null && b.lng !== null)
    .map((branch) => {
      const distanceKm = haversineKm(customerLat, customerLng, branch.lat, branch.lng);
      return {
        branch,
        distanceKm,
        withinRadius: distanceKm <= Number(branch.delivery_radius_km),
      };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);

  if (withCoords.length === 0) {
    return {
      branch: active[0],
      distanceKm: null,
      withinDeliveryRadius: true,
      nearestBranchForPickup: null,
      source: "fallback",
    };
  }

  const inRadius = withCoords.find((entry) => entry.withinRadius);
  if (inRadius) {
    return {
      branch: inRadius.branch,
      distanceKm: Number(inRadius.distanceKm.toFixed(2)),
      withinDeliveryRadius: true,
      nearestBranchForPickup: inRadius.branch,
      source,
    };
  }

  // Outside every branch's delivery radius: return nearest branch and offer pickup
  const nearest = withCoords[0];
  return {
    branch: nearest.branch,
    distanceKm: Number(nearest.distanceKm.toFixed(2)),
    withinDeliveryRadius: false,
    nearestBranchForPickup: nearest.branch,
    source,
  };
}
