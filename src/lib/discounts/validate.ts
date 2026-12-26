import { createAdminClient } from "@/lib/supabase/admin";
import type { DiscountCodeRecord } from "@/types/database";

export interface DiscountValidationResult {
  valid: boolean;
  code?: string;
  discountAmount: number;
  messageEn: string;
  messageUr: string;
  record?: DiscountCodeRecord;
}

export async function evaluateDiscountCode(params: {
  code: string;
  branchId: string;
  subtotal: number;
}): Promise<DiscountValidationResult> {
  const normalized = params.code.trim().toUpperCase();
  if (!normalized) {
    return {
      valid: false,
      discountAmount: 0,
      messageEn: "Enter a discount code.",
      messageUr: "ڈسکاؤنٹ کوڈ درج کریں۔",
    };
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("discount_codes")
    .select("*")
    .ilike("code", normalized)
    .maybeSingle();

  if (error || !data) {
    return {
      valid: false,
      discountAmount: 0,
      messageEn: "Invalid discount code.",
      messageUr: "غلط ڈسکاؤنٹ کوڈ۔",
    };
  }

  const rec = data as DiscountCodeRecord;

  if (!rec.is_active) {
    return {
      valid: false,
      discountAmount: 0,
      messageEn: "This discount code is no longer active.",
      messageUr: "یہ ڈسکاؤنٹ کوڈ فعال نہیں ہے۔",
    };
  }

  if (rec.expires_at && new Date(rec.expires_at).getTime() <= Date.now()) {
    return {
      valid: false,
      discountAmount: 0,
      messageEn: "This discount code has expired.",
      messageUr: "اس ڈسکاؤنٹ کوڈ کی مدت ختم ہو چکی ہے۔",
    };
  }

  if (rec.branch_id && rec.branch_id !== params.branchId) {
    return {
      valid: false,
      discountAmount: 0,
      messageEn: "This code is not valid for the selected branch.",
      messageUr: "یہ کوڈ منتخب برانچ پر لاگو نہیں ہوتا۔",
    };
  }

  if (rec.usage_limit !== null && rec.used_count >= rec.usage_limit) {
    return {
      valid: false,
      discountAmount: 0,
      messageEn: "This discount code has reached its usage limit.",
      messageUr: "اس کوڈ کے استعمال کی حد پوری ہو چکی ہے۔",
    };
  }

  if (params.subtotal < rec.min_order) {
    return {
      valid: false,
      discountAmount: 0,
      messageEn: `Minimum order of Rs. ${rec.min_order.toLocaleString()} required for this code.`,
      messageUr: `اس کوڈ کے لیے کم از کم Rs. ${rec.min_order.toLocaleString()} کا آرڈر ضروری ہے۔`,
    };
  }

  let rawDiscount =
    rec.type === "percentage"
      ? Math.round((params.subtotal * Number(rec.value)) / 100)
      : Math.round(Number(rec.value));

  if (rec.max_discount !== null && rawDiscount > rec.max_discount) {
    rawDiscount = rec.max_discount;
  }

  const discountAmount = Math.max(0, Math.min(rawDiscount, params.subtotal));

  return {
    valid: true,
    code: rec.code,
    discountAmount,
    messageEn: `Code ${rec.code} applied (-Rs. ${discountAmount.toLocaleString()})`,
    messageUr: `کوڈ ${rec.code} لاگو ہو گیا (-Rs. ${discountAmount.toLocaleString()})`,
    record: rec,
  };
}
