import { NextRequest, NextResponse } from "next/server";
import { hasSupabaseAdminConfig } from "@/lib/supabase/config";
import { evaluateDiscountCode } from "@/lib/discounts/validate";
import { checkRateLimit } from "@/lib/rate-limit";
import { validateDiscountSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local";

  const rl = checkRateLimit(`discount:${ip}`, 25, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { valid: false, messageEn: "Too many attempts. Please wait a moment." },
      { status: 429 }
    );
  }

  if (!hasSupabaseAdminConfig()) {
    return NextResponse.json(
      {
        valid: false,
        discountAmount: 0,
        messageEn: "Connect Supabase in .env.local to validate live discount codes.",
        messageUr: "ڈسکاؤنٹ کوڈ چیک کرنے کے لیے Supabase کنیکٹ کریں۔",
      },
      { status: 503 }
    );
  }

  const raw = await req.json().catch(() => null);
  const parsed = validateDiscountSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        valid: false,
        discountAmount: 0,
        messageEn: "Invalid discount request.",
        messageUr: "غلط ڈسکاؤنٹ درخواست۔",
      },
      { status: 400 }
    );
  }

  const result = await evaluateDiscountCode(parsed.data);
  return NextResponse.json(result, { status: result.valid ? 200 : 400 });
}
