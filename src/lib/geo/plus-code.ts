import { OpenLocationCode } from "open-location-code";

// Reference center for Lahore, Pakistan (used when resolving short Plus Codes like "C9C7+V4 Lahore")
export const LAHORE_REFERENCE = {
  lat: 31.5204,
  lng: 74.3587,
};

export interface DecodedPlusCode {
  fullCode: string;
  lat: number;
  lng: number;
}

/**
 * Decodes either a full Plus Code (e.g. "8J3PC9C7+V4") or a short Plus Code
 * with optional locality suffix (e.g. "C9C7+V4 Lahore") against a reference coordinate.
 */
export function decodePlusCode(
  input: string,
  refLat = LAHORE_REFERENCE.lat,
  refLng = LAHORE_REFERENCE.lng
): DecodedPlusCode {
  const olc = new OpenLocationCode();
  const trimmed = input.trim();
  // Extract Plus Code token (e.g., "C9C7+V4" or "8J3PC9C7+V4")
  const match = trimmed.match(/([23456789CFGHJMPQRVWX]{2,8}\+[23456789CFGHJMPQRVWX]{0,3})/i);
  if (!match) {
    throw new Error("Invalid Plus Code format. Example: C9C7+V4 Lahore");
  }

  const rawCode = match[1].toUpperCase();
  if (!olc.isValid(rawCode)) {
    throw new Error("Unrecognized Plus Code characters.");
  }

  const fullCode = olc.isShort(rawCode)
    ? olc.recoverNearest(rawCode, refLat, refLng)
    : rawCode;

  const decoded = olc.decode(fullCode);
  return {
    fullCode,
    lat: Number(decoded.latitudeCenter.toFixed(7)),
    lng: Number(decoded.longitudeCenter.toFixed(7)),
  };
}
