import { z } from "zod";

export const pakistanPhoneSchema = z
  .string()
  .trim()
  .min(10, "Enter a valid phone number")
  .max(20)
  .regex(/^[+\d\s\-()]{10,20}$/, "Phone number must contain valid digits");

export const createOrderItemSchema = z
  .object({
    kind: z.enum(["item", "deal"]),
    itemId: z.string().uuid().optional(),
    variantId: z.string().uuid().optional(),
    dealId: z.string().uuid().optional(),
    addonIds: z.array(z.string().uuid()).max(10).default([]),
    notes: z.string().trim().max(250).optional(),
    quantity: z.number().int().min(1).max(50),
  })
  .refine(
    (val) =>
      (val.kind === "item" && Boolean(val.itemId)) ||
      (val.kind === "deal" && Boolean(val.dealId)),
    { message: "Each line item must reference an item or deal." }
  );

export const createOrderSchema = z
  .object({
    branchId: z.string().uuid(),
    orderType: z.enum(["delivery", "pickup"]),
    customerName: z.string().trim().min(2, "Name is required").max(80),
    customerPhone: pakistanPhoneSchema,
    deliveryAddress: z.string().trim().max(300).optional(),
    customerLat: z.number().min(-90).max(90).nullable().optional(),
    customerLng: z.number().min(-180).max(180).nullable().optional(),
    notes: z.string().trim().max(400).optional(),
    discountCode: z.string().trim().max(40).optional(),
    paymentMethod: z.string().trim().default("cod"),
    items: z.array(createOrderItemSchema).min(1, "Your cart is empty").max(40),
  })
  .refine(
    (data) =>
      data.orderType === "pickup" ||
      (typeof data.deliveryAddress === "string" && data.deliveryAddress.trim().length >= 6),
    {
      message: "Delivery address is required for delivery orders.",
      path: ["deliveryAddress"],
    }
  );

export const validateDiscountSchema = z.object({
  code: z.string().trim().min(1).max(40),
  branchId: z.string().uuid(),
  subtotal: z.number().int().min(0),
});

export const branchUpsertSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/, "Slug can contain lowercase letters, numbers, and hyphens"),
  name_en: z.string().trim().min(2).max(100),
  name_ur: z.string().trim().max(120).nullable().optional(),
  tagline_en: z.string().trim().max(120).nullable().optional(),
  tagline_ur: z.string().trim().max(120).nullable().optional(),
  address_en: z.string().trim().min(4).max(240),
  address_ur: z.string().trim().max(240).nullable().optional(),
  landmark_note_en: z.string().trim().max(240).nullable().optional(),
  landmark_note_ur: z.string().trim().max(240).nullable().optional(),
  phone: pakistanPhoneSchema,
  whatsapp_phone: pakistanPhoneSchema,
  complaint_phone: z.string().trim().max(30).nullable().optional(),
  plus_code: z.string().trim().max(40).nullable().optional(),
  lat: z.number().min(-90).max(90).nullable().optional(),
  lng: z.number().min(-180).max(180).nullable().optional(),
  delivery_radius_km: z.number().min(0.5).max(100),
  delivery_fee: z.number().int().min(0).max(5000),
  minimum_order: z.number().int().min(0).max(50000),
  tax_rate: z.number().min(0).max(50),
  opening_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
  closing_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
  offers_delivery: z.boolean().default(true),
  offers_pickup: z.boolean().default(true),
  is_active: z.boolean().default(true),
  placeholder_fields: z.array(z.string()).default([]),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum([
    "received",
    "preparing",
    "out_for_delivery",
    "ready_for_pickup",
    "completed",
    "rejected",
    "cancelled",
  ]),
  rejection_reason: z.string().trim().max(250).nullable().optional(),
});

export const discountUpsertSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2)
    .max(32)
    .transform((v) => v.toUpperCase()),
  type: z.enum(["percentage", "fixed"]),
  value: z.number().positive().max(100000),
  min_order: z.number().int().min(0).default(0),
  max_discount: z.number().int().positive().nullable().optional(),
  usage_limit: z.number().int().positive().nullable().optional(),
  expires_at: z.string().datetime().nullable().optional(),
  branch_id: z.string().uuid().nullable().optional(),
  is_active: z.boolean().default(true),
});
