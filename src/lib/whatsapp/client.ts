import type { OrderItemSnapshot, OrderRecord } from "@/types/database";

export interface WhatsAppSendResult {
  sent: boolean;
  error?: string;
}

/**
 * Formats Pakistani phone numbers (e.g. "0329-6596015" or "+92 329 6596015")
 * into digits-only E.164 without "+" as expected by Meta WhatsApp Cloud API ("923296596015").
 */
export function formatWhatsAppRecipient(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("03") && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  if (digits.startsWith("92")) {
    return digits;
  }
  return digits;
}

/**
 * Sends a non-blocking WhatsApp notification to the branch WhatsApp number via
 * Meta WhatsApp Business Cloud API. Never throws; returns status & logs failures.
 */
export async function sendOrderWhatsAppAlert(params: {
  branchWhatsapp: string;
  branchName: string;
  order: OrderRecord;
  items: OrderItemSnapshot[];
}): Promise<WhatsAppSendResult> {
  if (process.env.WHATSAPP_ENABLED !== "true") {
    return { sent: false, error: "WhatsApp disabled by WHATSAPP_ENABLED flag" };
  }

  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const apiVersion = process.env.WHATSAPP_API_VERSION || "v21.0";

  if (!phoneNumberId || !accessToken) {
    const msg = "Missing WHATSAPP_PHONE_NUMBER_ID or WHATSAPP_ACCESS_TOKEN";
    console.warn("[WhatsApp]", msg);
    return { sent: false, error: msg };
  }

  const to = formatWhatsAppRecipient(params.branchWhatsapp);
  const itemLines = params.items
    .map((it) => {
      const variant = it.variant_snapshot_en ? ` (${it.variant_snapshot_en})` : "";
      const addons =
        it.addons_snapshot && it.addons_snapshot.length > 0
          ? ` + ${it.addons_snapshot.map((a) => a.name_en).join(", ")}`
          : "";
      return `• ${it.quantity}x ${it.title_snapshot_en}${variant}${addons} — PKR ${it.total_price}`;
    })
    .join("\n");

  const modeLine =
    params.order.order_type === "delivery"
      ? `Delivery Address: ${params.order.delivery_address || "N/A"}`
      : "Order Type: Pickup";

  const bodyText = [
    `New Order #${params.order.order_number} (${params.branchName})`,
    `Customer: ${params.order.customer_name} (${params.order.customer_phone})`,
    modeLine,
    "",
    "Items:",
    itemLines,
    "",
    `Total: PKR ${params.order.total} (COD)`,
    params.order.notes ? `Notes: ${params.order.notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const endpoint = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;
    const templateName = process.env.WHATSAPP_ORDER_TEMPLATE_NAME?.trim();

    const payload = templateName
      ? {
          messaging_product: "whatsapp",
          to,
          type: "template",
          template: {
            name: templateName,
            language: { code: "en" },
            components: [
              {
                type: "body",
                parameters: [
                  { type: "text", text: params.order.order_number },
                  { type: "text", text: itemLines.slice(0, 900) },
                  {
                    type: "text",
                    text: `${params.order.customer_name} (${params.order.customer_phone})`,
                  },
                  {
                    type: "text",
                    text:
                      params.order.order_type === "delivery"
                        ? params.order.delivery_address || "Delivery"
                        : "Pickup",
                  },
                  { type: "text", text: `PKR ${params.order.total}` },
                ],
              },
            ],
          },
        }
      : {
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to,
          type: "text",
          text: { preview_url: false, body: bodyText },
        };

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("[WhatsApp] API error:", res.status, errText);
      return { sent: false, error: `HTTP ${res.status}: ${errText.slice(0, 200)}` };
    }

    return { sent: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown WhatsApp error";
    console.error("[WhatsApp] Send failed:", message);
    return { sent: false, error: message };
  }
}
