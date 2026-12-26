import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminConfig } from "@/lib/supabase/config";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local";
  const rl = checkRateLimit(`track:${ip}`, 40, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many tracking requests" }, { status: 429 });
  }

  const orderNumber = req.nextUrl.searchParams.get("orderNumber")?.trim();
  const phone = req.nextUrl.searchParams.get("phone")?.trim();

  if (!orderNumber || !phone) {
    return NextResponse.json(
      { error: "Both orderNumber and phone are required." },
      { status: 400 }
    );
  }

  if (!hasSupabaseAdminConfig()) {
    return NextResponse.json(
      { error: "Database is not configured yet." },
      { status: 503 }
    );
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("get_tracked_order", {
    p_order_number: orderNumber,
    p_phone: phone,
  });

  if (error) {
    console.error("[GET /api/orders/track]", error);
    return NextResponse.json({ error: "Failed to track order" }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json(
      { error: "No matching order found for that order number and phone." },
      { status: 404 }
    );
  }

  return NextResponse.json({ order: data });
}
