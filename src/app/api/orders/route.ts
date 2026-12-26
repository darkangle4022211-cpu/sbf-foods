import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminConfig } from "@/lib/supabase/config";
import { evaluateDiscountCode } from "@/lib/discounts/validate";
import { getPaymentProvider } from "@/lib/payments";
import { checkRateLimit } from "@/lib/rate-limit";
import { createOrderSchema } from "@/lib/validation/schemas";
import { sendOrderWhatsAppAlert } from "@/lib/whatsapp/client";
import type { Branch, CartAddon, OrderItemSnapshot, OrderRecord } from "@/types/database";

function generateOrderNumber(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `SBF-${yy}${mm}${dd}-${suffix}`;
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local";

  const rl = checkRateLimit(`order:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: `Too many orders submitted recently. Please wait ${rl.retryAfterSeconds}s.`,
      },
      { status: 429 }
    );
  }

  if (!hasSupabaseAdminConfig()) {
    return NextResponse.json(
      {
        error:
          "Database is not configured yet. Set Supabase environment variables in .env.local to place live orders.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message || "Invalid order details" },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const supabase = createAdminClient();

    // 1. Fetch & validate branch
    const { data: branchRow, error: branchErr } = await supabase
      .from("branches")
      .select("*")
      .eq("id", input.branchId)
      .eq("is_active", true)
      .single();

    if (branchErr || !branchRow) {
      return NextResponse.json({ error: "Branch not found or inactive." }, { status: 404 });
    }
    const branch = branchRow as Branch;

    if (input.orderType === "delivery" && !branch.offers_delivery) {
      return NextResponse.json(
        { error: "Delivery is currently disabled for this branch." },
        { status: 400 }
      );
    }
    if (input.orderType === "pickup" && !branch.offers_pickup) {
      return NextResponse.json(
        { error: "Pickup is currently disabled for this branch." },
        { status: 400 }
      );
    }

    // 2. Fetch catalog entities referenced by cart
    const itemIds = Array.from(
      new Set(input.items.filter((i) => i.kind === "item" && i.itemId).map((i) => i.itemId!))
    );
    const dealIds = Array.from(
      new Set(input.items.filter((i) => i.kind === "deal" && i.dealId).map((i) => i.dealId!))
    );
    const addonIds = Array.from(new Set(input.items.flatMap((i) => i.addonIds)));

    const [
      { data: itemsData },
      { data: variantsData },
      { data: bipData },
      { data: dealsData },
      { data: dbData },
      { data: addonsData },
      { data: bapData },
    ] = await Promise.all([
      itemIds.length
        ? supabase.from("items").select("*").in("id", itemIds).eq("is_active", true)
        : Promise.resolve({ data: [] }),
      itemIds.length
        ? supabase.from("variants").select("*").in("item_id", itemIds)
        : Promise.resolve({ data: [] }),
      itemIds.length
        ? supabase
            .from("branch_item_prices")
            .select("*")
            .eq("branch_id", branch.id)
            .in("item_id", itemIds)
            .eq("is_visible", true)
        : Promise.resolve({ data: [] }),
      dealIds.length
        ? supabase.from("deals").select("*").in("id", dealIds).eq("is_active", true)
        : Promise.resolve({ data: [] }),
      dealIds.length
        ? supabase
            .from("deal_branches")
            .select("*")
            .eq("branch_id", branch.id)
            .in("deal_id", dealIds)
        : Promise.resolve({ data: [] }),
      addonIds.length
        ? supabase.from("addons").select("*").in("id", addonIds).eq("is_active", true)
        : Promise.resolve({ data: [] }),
      addonIds.length
        ? supabase
            .from("branch_addon_prices")
            .select("*")
            .eq("branch_id", branch.id)
            .in("addon_id", addonIds)
        : Promise.resolve({ data: [] }),
    ]);

    const itemsMap = new Map((itemsData ?? []).map((i) => [i.id, i]));
    const variantsMap = new Map((variantsData ?? []).map((v) => [v.id, v]));
    const dealsMap = new Map((dealsData ?? []).map((d) => [d.id, d]));
    const dealBranchMap = new Map((dbData ?? []).map((db) => [db.deal_id, db]));
    const addonsMap = new Map((addonsData ?? []).map((a) => [a.id, a]));
    const bapMap = new Map((bapData ?? []).map((b) => [b.addon_id, b]));

    const bipMap = new Map<string, { price: number; is_available: boolean }>();
    for (const row of bipData ?? []) {
      const key = `${row.item_id}::${row.variant_id ?? "NONE"}`;
      bipMap.set(key, { price: row.price, is_available: row.is_available });
    }

    // 3. Authoritative server-side line-item pricing
    let subtotal = 0;
    const preparedItems: Array<{
      item_id: string | null;
      variant_id: string | null;
      deal_id: string | null;
      title_snapshot_en: string;
      title_snapshot_ur: string | null;
      variant_snapshot_en: string | null;
      variant_snapshot_ur: string | null;
      addons_snapshot: CartAddon[];
      notes: string | null;
      quantity: number;
      unit_price: number;
      total_price: number;
    }> = [];

    for (const line of input.items) {
      if (line.kind === "item" && line.itemId) {
        const item = itemsMap.get(line.itemId);
        if (!item) {
          return NextResponse.json({ error: "One or more items are unavailable." }, { status: 400 });
        }

        if (item.has_variants && !line.variantId) {
          return NextResponse.json(
            { error: `Please choose a size/option for ${item.name_en}.` },
            { status: 400 }
          );
        }

        const variant = line.variantId ? variantsMap.get(line.variantId) : null;
        if (line.variantId && (!variant || variant.item_id !== item.id)) {
          return NextResponse.json({ error: "Invalid item variant." }, { status: 400 });
        }

        const bpKey = `${item.id}::${variant ? variant.id : "NONE"}`;
        const bp = bipMap.get(bpKey);
        if (!bp || !bp.is_available) {
          return NextResponse.json(
            { error: `${item.name_en} is currently sold out at this branch.` },
            { status: 400 }
          );
        }

        const resolvedAddons: CartAddon[] = [];
        let addonsSum = 0;
        if (item.allow_addons) {
          for (const aid of line.addonIds) {
            const addon = addonsMap.get(aid);
            if (!addon) continue;
            const bov = bapMap.get(aid);
            if (bov && !bov.is_available) continue;
            const price = bov ? bov.price : addon.default_price;
            addonsSum += price;
            resolvedAddons.push({
              id: addon.id,
              name_en: addon.name_en,
              name_ur: addon.name_ur,
              price,
            });
          }
        }

        const unitPrice = bp.price + addonsSum;
        const totalPrice = unitPrice * line.quantity;
        subtotal += totalPrice;

        preparedItems.push({
          item_id: item.id,
          variant_id: variant ? variant.id : null,
          deal_id: null,
          title_snapshot_en: item.name_en,
          title_snapshot_ur: item.name_ur,
          variant_snapshot_en: variant ? variant.name_en : null,
          variant_snapshot_ur: variant ? variant.name_ur : null,
          addons_snapshot: resolvedAddons,
          notes: line.notes?.trim() || null,
          quantity: line.quantity,
          unit_price: unitPrice,
          total_price: totalPrice,
        });
      } else if (line.kind === "deal" && line.dealId) {
        const deal = dealsMap.get(line.dealId);
        if (!deal) {
          return NextResponse.json({ error: "Selected deal is unavailable." }, { status: 400 });
        }
        const ov = dealBranchMap.get(deal.id);
        if (deal.is_global) {
          if (ov && (!ov.is_visible || !ov.is_available)) {
            return NextResponse.json(
              { error: `${deal.name_en} is currently sold out at this branch.` },
              { status: 400 }
            );
          }
        } else if (!ov || !ov.is_visible || !ov.is_available) {
          return NextResponse.json(
            { error: `${deal.name_en} is not offered at this branch.` },
            { status: 400 }
          );
        }

        const dealPrice = ov ? ov.price : deal.default_price;
        const resolvedAddons: CartAddon[] = [];
        let addonsSum = 0;
        for (const aid of line.addonIds) {
          const addon = addonsMap.get(aid);
          if (!addon) continue;
          const bov = bapMap.get(aid);
          if (bov && !bov.is_available) continue;
          const price = bov ? bov.price : addon.default_price;
          addonsSum += price;
          resolvedAddons.push({
            id: addon.id,
            name_en: addon.name_en,
            name_ur: addon.name_ur,
            price,
          });
        }

        const unitPrice = dealPrice + addonsSum;
        const totalPrice = unitPrice * line.quantity;
        subtotal += totalPrice;

        preparedItems.push({
          item_id: null,
          variant_id: null,
          deal_id: deal.id,
          title_snapshot_en: deal.name_en,
          title_snapshot_ur: deal.name_ur,
          variant_snapshot_en: ov?.description_override_en ?? deal.description_en,
          variant_snapshot_ur: ov?.description_override_ur ?? deal.description_ur,
          addons_snapshot: resolvedAddons,
          notes: line.notes?.trim() || null,
          quantity: line.quantity,
          unit_price: unitPrice,
          total_price: totalPrice,
        });
      }
    }

    if (input.orderType === "delivery" && subtotal < branch.minimum_order) {
      return NextResponse.json(
        {
          error: `Minimum delivery order for ${branch.name_en} is Rs. ${branch.minimum_order}.`,
        },
        { status: 400 }
      );
    }

    // 4. Discount verification & atomic consumption
    let discountCode: string | null = null;
    let discountAmount = 0;
    if (input.discountCode && input.discountCode.trim().length > 0) {
      const check = await evaluateDiscountCode({
        code: input.discountCode,
        branchId: branch.id,
        subtotal,
      });
      if (!check.valid || !check.code) {
        return NextResponse.json({ error: check.messageEn }, { status: 400 });
      }
      const { data: consumed, error: rpcErr } = await supabase.rpc(
        "consume_discount_code",
        { p_code: check.code }
      );
      if (rpcErr || !consumed) {
        return NextResponse.json(
          { error: "Discount code could not be applied. Please try again." },
          { status: 400 }
        );
      }
      discountCode = check.code;
      discountAmount = check.discountAmount;
    }

    // 5. Totals & payment provider
    const deliveryFee = input.orderType === "delivery" ? branch.delivery_fee : 0;
    const taxableBase = Math.max(0, subtotal - discountAmount);
    const taxAmount = Math.round((taxableBase * Number(branch.tax_rate)) / 100);
    const total = taxableBase + deliveryFee + taxAmount;

    const paymentProvider = getPaymentProvider(input.paymentMethod);
    const orderNumber = generateOrderNumber();
    const paymentInit = await paymentProvider.initiatePayment({
      orderNumber,
      amountPkr: total,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      branchId: branch.id,
    });

    // 6. Insert order + items
    const { data: orderRow, error: orderErr } = await supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        branch_id: branch.id,
        order_type: input.orderType,
        status: "received",
        customer_name: input.customerName,
        customer_phone: input.customerPhone,
        delivery_address:
          input.orderType === "delivery" ? input.deliveryAddress?.trim() || null : null,
        customer_lat: input.customerLat ?? null,
        customer_lng: input.customerLng ?? null,
        notes: input.notes?.trim() || null,
        subtotal,
        discount_code: discountCode,
        discount_amount: discountAmount,
        delivery_fee: deliveryFee,
        tax_amount: taxAmount,
        total,
        payment_method: paymentInit.method,
        payment_status: paymentInit.status,
      })
      .select("*")
      .single();

    if (orderErr || !orderRow) {
      console.error("[POST /api/orders] Insert order error:", orderErr);
      return NextResponse.json({ error: "Failed to save order." }, { status: 500 });
    }

    const { data: insertedItems, error: itemsErr } = await supabase
      .from("order_items")
      .insert(
        preparedItems.map((it) => ({
          ...it,
          order_id: orderRow.id,
        }))
      )
      .select("*");

    if (itemsErr) {
      console.error("[POST /api/orders] Insert order_items error:", itemsErr);
    }

    // 7. Non-blocking WhatsApp notification
    const waResult = await sendOrderWhatsAppAlert({
      branchWhatsapp: branch.whatsapp_phone,
      branchName: branch.name_en,
      order: orderRow as OrderRecord,
      items: (insertedItems ?? []) as OrderItemSnapshot[],
    });

    await supabase
      .from("orders")
      .update({
        whatsapp_notified: waResult.sent,
        whatsapp_error: waResult.sent ? null : waResult.error ?? null,
      })
      .eq("id", orderRow.id);

    return NextResponse.json(
      {
        orderNumber: orderRow.order_number,
        orderId: orderRow.id,
        total: orderRow.total,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/orders] Unexpected error:", err);
    return NextResponse.json({ error: "Unexpected server error." }, { status: 500 });
  }
}
