import { NextRequest, NextResponse } from "next/server";
import { lookupIpCoordinates } from "@/lib/geo/ip";

export async function GET(req: NextRequest) {
  const geo = await lookupIpCoordinates(req);
  return NextResponse.json(geo);
}
