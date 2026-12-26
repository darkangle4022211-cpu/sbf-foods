-- 003_functions.sql
-- Secure RPC functions for public order tracking & atomic discount consumption

-- Public order tracking requires matching BOTH order_number AND normalized phone
CREATE OR REPLACE FUNCTION public.get_tracked_order(
  p_order_number TEXT,
  p_phone TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order RECORD;
  v_branch RECORD;
  v_items JSONB;
  v_norm_input_phone TEXT;
  v_norm_order_phone TEXT;
BEGIN
  v_norm_input_phone := regexp_replace(COALESCE(p_phone, ''), '[^0-9]', '', 'g');
  -- Normalize Pakistani numbers: 92329... or 0329... -> last 10 digits (3XXXXXXXXX)
  IF length(v_norm_input_phone) >= 10 THEN
    v_norm_input_phone := right(v_norm_input_phone, 10);
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE upper(order_number) = upper(trim(p_order_number))
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  v_norm_order_phone := regexp_replace(v_order.customer_phone, '[^0-9]', '', 'g');
  IF length(v_norm_order_phone) >= 10 THEN
    v_norm_order_phone := right(v_norm_order_phone, 10);
  END IF;

  IF v_norm_input_phone <> v_norm_order_phone THEN
    RETURN NULL;
  END IF;

  SELECT id, slug, name_en, name_ur, address_en, address_ur, phone, whatsapp_phone
  INTO v_branch
  FROM public.branches
  WHERE id = v_order.branch_id;

  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'id', oi.id,
      'title_snapshot_en', oi.title_snapshot_en,
      'title_snapshot_ur', oi.title_snapshot_ur,
      'variant_snapshot_en', oi.variant_snapshot_en,
      'variant_snapshot_ur', oi.variant_snapshot_ur,
      'addons_snapshot', oi.addons_snapshot,
      'notes', oi.notes,
      'quantity', oi.quantity,
      'unit_price', oi.unit_price,
      'total_price', oi.total_price
    )
  ), '[]'::jsonb)
  INTO v_items
  FROM public.order_items oi
  WHERE oi.order_id = v_order.id;

  RETURN jsonb_build_object(
    'id', v_order.id,
    'order_number', v_order.order_number,
    'branch_id', v_order.branch_id,
    'branch', row_to_json(v_branch)::jsonb,
    'order_type', v_order.order_type,
    'status', v_order.status,
    'rejection_reason', v_order.rejection_reason,
    'customer_name', v_order.customer_name,
    'customer_phone', v_order.customer_phone,
    'delivery_address', v_order.delivery_address,
    'notes', v_order.notes,
    'subtotal', v_order.subtotal,
    'discount_code', v_order.discount_code,
    'discount_amount', v_order.discount_amount,
    'delivery_fee', v_order.delivery_fee,
    'tax_amount', v_order.tax_amount,
    'total', v_order.total,
    'payment_method', v_order.payment_method,
    'payment_status', v_order.payment_status,
    'created_at', v_order.created_at,
    'updated_at', v_order.updated_at,
    'items', v_items
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_tracked_order(TEXT, TEXT) TO anon, authenticated;

-- Atomic discount usage increment (returns TRUE if incremented within limit)
CREATE OR REPLACE FUNCTION public.consume_discount_code(p_code TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_updated INT;
BEGIN
  UPDATE public.discount_codes
  SET used_count = used_count + 1
  WHERE upper(code) = upper(trim(p_code))
    AND is_active = TRUE
    AND (expires_at IS NULL OR expires_at > NOW())
    AND (usage_limit IS NULL OR used_count < usage_limit);

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated > 0;
END;
$$;
