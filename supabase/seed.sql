-- seed.sql (Generated from supabase/seed-data.ts)
-- Idempotent seed for SBF Foods branches, master catalog, per-branch prices, and deals
BEGIN;

-- 1. BRANCHES
INSERT INTO public.branches (slug, name_en, name_ur, tagline_en, address_en, landmark_note_en, phone, whatsapp_phone, complaint_phone, plus_code, lat, lng, delivery_radius_km, delivery_fee, minimum_order, tax_rate, opening_time, closing_time, offers_delivery, offers_pickup, is_active, placeholder_fields)
VALUES ('nishter-colony', 'SBF Foods — Nishter Colony', NULL, 'Pizza, Fast Food & Broast', 'Plot 326 A, Nishter Colony, Lahore, Pakistan', '371 Ammar Block, Near Bab-e-Arqam School, Bari Park, Nishter Colony, Lahore', '+92 329 6596015', '+92 329 6596015', '0300-9141699', 'C9C7+V4 Lahore', 31.4221875, 74.3628125, 5, 0, 500, 0, '16:00', '03:00', TRUE, TRUE, TRUE, '["delivery_radius_km","tax_rate","delivery_fee_confirm"]'::jsonb)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, address_en = EXCLUDED.address_en, phone = EXCLUDED.phone, whatsapp_phone = EXCLUDED.whatsapp_phone;
INSERT INTO public.branches (slug, name_en, name_ur, tagline_en, address_en, landmark_note_en, phone, whatsapp_phone, complaint_phone, plus_code, lat, lng, delivery_radius_km, delivery_fee, minimum_order, tax_rate, opening_time, closing_time, offers_delivery, offers_pickup, is_active, placeholder_fields)
VALUES ('purana-kahna', 'Sultan Bahoo Foods (Branch 2)', NULL, 'Fast Food & BBQ', 'Main Ferozepur Road, Purana Kahna, Near KIPS College, Kasur Road', 'Near KIPS College, Kasur Road', '+92 329 6596060', '+92 329 6596060', '0300-9141699', NULL, NULL, NULL, 5, 0, 1000, 0, '11:00', '23:00', TRUE, TRUE, TRUE, '["lat","lng","delivery_radius_km","opening_time","closing_time","tax_rate","delivery_fee_confirm"]'::jsonb)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, address_en = EXCLUDED.address_en, phone = EXCLUDED.phone, whatsapp_phone = EXCLUDED.whatsapp_phone;

-- 2. CATEGORIES
INSERT INTO public.categories (slug, name_en, subtitle_en, sort_order, is_active)
VALUES ('regular-pizza', 'Regular Pizza', 'Any Time, Any Day!', 1, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, subtitle_en = EXCLUDED.subtitle_en, sort_order = EXCLUDED.sort_order;
INSERT INTO public.categories (slug, name_en, subtitle_en, sort_order, is_active)
VALUES ('special-pizza', 'Special Pizza', 'Any Time, Any Day!', 2, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, subtitle_en = EXCLUDED.subtitle_en, sort_order = EXCLUDED.sort_order;
INSERT INTO public.categories (slug, name_en, subtitle_en, sort_order, is_active)
VALUES ('burgers', 'Burger Special', 'Any Time, Any Day!', 3, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, subtitle_en = EXCLUDED.subtitle_en, sort_order = EXCLUDED.sort_order;
INSERT INTO public.categories (slug, name_en, subtitle_en, sort_order, is_active)
VALUES ('shawarma-roll', 'Shawarma & Roll', NULL, 4, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, subtitle_en = EXCLUDED.subtitle_en, sort_order = EXCLUDED.sort_order;
INSERT INTO public.categories (slug, name_en, subtitle_en, sort_order, is_active)
VALUES ('injected-broast', 'Injected Broast', NULL, 5, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, subtitle_en = EXCLUDED.subtitle_en, sort_order = EXCLUDED.sort_order;
INSERT INTO public.categories (slug, name_en, subtitle_en, sort_order, is_active)
VALUES ('bbq', 'B.B.Q', 'Charcoal Grilled', 6, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, subtitle_en = EXCLUDED.subtitle_en, sort_order = EXCLUDED.sort_order;
INSERT INTO public.categories (slug, name_en, subtitle_en, sort_order, is_active)
VALUES ('fast-food', 'Fast Food', 'Wings, Nuggets & Hot Shots', 7, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, subtitle_en = EXCLUDED.subtitle_en, sort_order = EXCLUDED.sort_order;
INSERT INTO public.categories (slug, name_en, subtitle_en, sort_order, is_active)
VALUES ('fried-chicken', 'Fried Chicken', 'Crispy Broast', 8, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, subtitle_en = EXCLUDED.subtitle_en, sort_order = EXCLUDED.sort_order;
INSERT INTO public.categories (slug, name_en, subtitle_en, sort_order, is_active)
VALUES ('fried-fish', 'Fried & Grill Fish', NULL, 9, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, subtitle_en = EXCLUDED.subtitle_en, sort_order = EXCLUDED.sort_order;
INSERT INTO public.categories (slug, name_en, subtitle_en, sort_order, is_active)
VALUES ('pastas', 'Pastas', NULL, 10, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, subtitle_en = EXCLUDED.subtitle_en, sort_order = EXCLUDED.sort_order;
INSERT INTO public.categories (slug, name_en, subtitle_en, sort_order, is_active)
VALUES ('fries', 'Fries', NULL, 11, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, subtitle_en = EXCLUDED.subtitle_en, sort_order = EXCLUDED.sort_order;

-- 3. ADDONS
INSERT INTO public.addons (slug, name_en, default_price, needs_review, needs_review_note, sort_order, is_active)
VALUES ('dip-sauce', 'Dip Sauce', 50, FALSE, NULL, 1, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, default_price = EXCLUDED.default_price;
INSERT INTO public.addons (slug, name_en, default_price, needs_review, needs_review_note, sort_order, is_active)
VALUES ('garlic-sauce', 'Garlic Sauce', 50, TRUE, 'Partially clipped at bottom edge of Branch 1 menu photo; confirmed Rs. 50 on Branch 2.', 2, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, default_price = EXCLUDED.default_price;

-- 4. ITEMS, VARIANTS & PER-BRANCH PRICES
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'regular-pizza'), 'chicken-tikka-pizza', 'Chicken Tikka Pizza', NULL, TRUE, TRUE, FALSE, NULL, 1, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Small (8 inch)', 'S', 1 FROM public.items WHERE slug = 'chicken-tikka-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Small (8 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 450, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'chicken-tikka-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 550, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-tikka-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Medium (10 inch)', 'M', 2 FROM public.items WHERE slug = 'chicken-tikka-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Medium (10 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 700, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'chicken-tikka-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 900, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-tikka-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large (13 inch)', 'L', 3 FROM public.items WHERE slug = 'chicken-tikka-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large (13 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 950, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'chicken-tikka-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1350, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-tikka-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Family (16 inch)', 'F', 4 FROM public.items WHERE slug = 'chicken-tikka-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Family (16 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'chicken-tikka-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-tikka-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'regular-pizza'), 'chicken-fajita-pizza', 'Chicken Fajita Pizza', NULL, TRUE, TRUE, FALSE, NULL, 2, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Small (8 inch)', 'S', 1 FROM public.items WHERE slug = 'chicken-fajita-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Small (8 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 450, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'chicken-fajita-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 550, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-fajita-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Medium (10 inch)', 'M', 2 FROM public.items WHERE slug = 'chicken-fajita-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Medium (10 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 700, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'chicken-fajita-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 900, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-fajita-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large (13 inch)', 'L', 3 FROM public.items WHERE slug = 'chicken-fajita-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large (13 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 950, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'chicken-fajita-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1350, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-fajita-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Family (16 inch)', 'F', 4 FROM public.items WHERE slug = 'chicken-fajita-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Family (16 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'chicken-fajita-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-fajita-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'regular-pizza'), 'achari-pizza', 'Achari Pizza', NULL, TRUE, TRUE, FALSE, NULL, 3, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Small (8 inch)', 'S', 1 FROM public.items WHERE slug = 'achari-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Small (8 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 450, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'achari-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 550, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'achari-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Medium (10 inch)', 'M', 2 FROM public.items WHERE slug = 'achari-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Medium (10 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 700, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'achari-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 900, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'achari-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large (13 inch)', 'L', 3 FROM public.items WHERE slug = 'achari-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large (13 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 950, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'achari-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1350, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'achari-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Family (16 inch)', 'F', 4 FROM public.items WHERE slug = 'achari-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Family (16 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'achari-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'achari-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'regular-pizza'), 'tandoori-pizza', 'Tandoori Pizza', NULL, TRUE, TRUE, FALSE, NULL, 4, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Small (8 inch)', 'S', 1 FROM public.items WHERE slug = 'tandoori-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Small (8 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 450, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'tandoori-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 550, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'tandoori-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Medium (10 inch)', 'M', 2 FROM public.items WHERE slug = 'tandoori-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Medium (10 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 700, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'tandoori-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 900, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'tandoori-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large (13 inch)', 'L', 3 FROM public.items WHERE slug = 'tandoori-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large (13 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 950, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'tandoori-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1350, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'tandoori-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Family (16 inch)', 'F', 4 FROM public.items WHERE slug = 'tandoori-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Family (16 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1350, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'tandoori-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'tandoori-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'regular-pizza'), 'vegi-lover-pizza', 'Vegi Lover Pizza', NULL, TRUE, TRUE, FALSE, NULL, 5, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Small (8 inch)', 'S', 1 FROM public.items WHERE slug = 'vegi-lover-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Small (8 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 430, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'vegi-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 550, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'vegi-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Medium (10 inch)', 'M', 2 FROM public.items WHERE slug = 'vegi-lover-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Medium (10 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 650, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'vegi-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 900, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'vegi-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large (13 inch)', 'L', 3 FROM public.items WHERE slug = 'vegi-lover-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large (13 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 900, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'vegi-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1350, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'vegi-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Family (16 inch)', 'F', 4 FROM public.items WHERE slug = 'vegi-lover-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Family (16 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1250, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'vegi-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'vegi-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'regular-pizza'), 'bar-bq-pizza', 'Bar B.Q Pizza', NULL, TRUE, TRUE, FALSE, NULL, 6, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Small (8 inch)', 'S', 1 FROM public.items WHERE slug = 'bar-bq-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Small (8 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 450, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'bar-bq-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 550, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'bar-bq-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Medium (10 inch)', 'M', 2 FROM public.items WHERE slug = 'bar-bq-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Medium (10 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 700, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'bar-bq-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 900, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'bar-bq-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large (13 inch)', 'L', 3 FROM public.items WHERE slug = 'bar-bq-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large (13 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 950, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'bar-bq-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1350, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'bar-bq-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Family (16 inch)', 'F', 4 FROM public.items WHERE slug = 'bar-bq-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Family (16 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1400, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'bar-bq-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'bar-bq-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'regular-pizza'), 'hot-and-spicy-pizza', 'Hot & Spicy Pizza', NULL, TRUE, TRUE, FALSE, NULL, 7, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Small (8 inch)', 'S', 1 FROM public.items WHERE slug = 'hot-and-spicy-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Small (8 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 450, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'hot-and-spicy-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 550, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'hot-and-spicy-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Medium (10 inch)', 'M', 2 FROM public.items WHERE slug = 'hot-and-spicy-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Medium (10 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 700, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'hot-and-spicy-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 900, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'hot-and-spicy-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large (13 inch)', 'L', 3 FROM public.items WHERE slug = 'hot-and-spicy-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large (13 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 950, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'hot-and-spicy-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1350, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'hot-and-spicy-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Family (16 inch)', 'F', 4 FROM public.items WHERE slug = 'hot-and-spicy-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Family (16 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'hot-and-spicy-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'hot-and-spicy-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'special-pizza'), 'sbf-special-pizza', 'SBF Special Pizza', NULL, TRUE, TRUE, FALSE, NULL, 1, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Small (8 inch)', 'S', 1 FROM public.items WHERE slug = 'sbf-special-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Small (8 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 550, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'sbf-special-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 600, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'sbf-special-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Medium (10 inch)', 'M', 2 FROM public.items WHERE slug = 'sbf-special-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Medium (10 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1000, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'sbf-special-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1100, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'sbf-special-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large (13 inch)', 'L', 3 FROM public.items WHERE slug = 'sbf-special-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large (13 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1400, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'sbf-special-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1650, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'sbf-special-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Family (16 inch)', 'F', 4 FROM public.items WHERE slug = 'sbf-special-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Family (16 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'sbf-special-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 2200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'sbf-special-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'special-pizza'), 'lazania-pizza', 'Lazania Pizza', NULL, TRUE, TRUE, FALSE, NULL, 2, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Medium (10 inch)', 'M', 1 FROM public.items WHERE slug = 'lazania-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Medium (10 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'lazania-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'lazania-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large (13 inch)', 'L', 2 FROM public.items WHERE slug = 'lazania-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large (13 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'lazania-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1850, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'lazania-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Family (16 inch)', 'F', 3 FROM public.items WHERE slug = 'lazania-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Family (16 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 2400, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'lazania-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 2400, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'lazania-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'special-pizza'), 'crown-crust-pizza', 'Crown Crust', NULL, TRUE, TRUE, FALSE, NULL, 3, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Medium (10 inch)', 'M', 1 FROM public.items WHERE slug = 'crown-crust-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Medium (10 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1000, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'crown-crust-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1100, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'crown-crust-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large (13 inch)', 'L', 2 FROM public.items WHERE slug = 'crown-crust-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large (13 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'crown-crust-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1650, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'crown-crust-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Family (16 inch)', 'F', 3 FROM public.items WHERE slug = 'crown-crust-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Family (16 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'crown-crust-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 2200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'crown-crust-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'special-pizza'), 'cheese-lover-pizza', 'Cheese Lover', NULL, TRUE, TRUE, FALSE, NULL, 4, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Small (8 inch)', 'S', 1 FROM public.items WHERE slug = 'cheese-lover-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Small (8 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 550, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'cheese-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 600, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'cheese-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Medium (10 inch)', 'M', 2 FROM public.items WHERE slug = 'cheese-lover-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Medium (10 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1000, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'cheese-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1100, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'cheese-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large (13 inch)', 'L', 3 FROM public.items WHERE slug = 'cheese-lover-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large (13 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'cheese-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1650, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'cheese-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Family (16 inch)', 'F', 4 FROM public.items WHERE slug = 'cheese-lover-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Family (16 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'cheese-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 2200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'cheese-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'special-pizza'), 'kabab-crust-pizza', 'Kabab Crust', NULL, TRUE, TRUE, FALSE, NULL, 5, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Medium (10 inch)', 'M', 1 FROM public.items WHERE slug = 'kabab-crust-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Medium (10 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1000, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'kabab-crust-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1100, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'kabab-crust-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large (13 inch)', 'L', 2 FROM public.items WHERE slug = 'kabab-crust-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large (13 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'kabab-crust-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1650, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'kabab-crust-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Family (16 inch)', 'F', 3 FROM public.items WHERE slug = 'kabab-crust-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Family (16 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'kabab-crust-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 2200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'kabab-crust-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'special-pizza'), 'kababish-pizza', 'Kababish Pizza', NULL, TRUE, TRUE, FALSE, NULL, 6, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Small (8 inch)', 'S', 1 FROM public.items WHERE slug = 'kababish-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Small (8 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 600, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'kababish-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 600, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'kababish-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Medium (10 inch)', 'M', 2 FROM public.items WHERE slug = 'kababish-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Medium (10 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1000, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'kababish-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1100, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'kababish-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large (13 inch)', 'L', 3 FROM public.items WHERE slug = 'kababish-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large (13 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'kababish-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1650, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'kababish-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Family (16 inch)', 'F', 4 FROM public.items WHERE slug = 'kababish-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Family (16 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'kababish-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 2200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'kababish-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'special-pizza'), 'malai-boti-pizza', 'Malai Boti Pizza', NULL, TRUE, TRUE, FALSE, NULL, 7, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Small (8 inch)', 'S', 1 FROM public.items WHERE slug = 'malai-boti-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Small (8 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 600, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'malai-boti-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 600, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'malai-boti-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Medium (10 inch)', 'M', 2 FROM public.items WHERE slug = 'malai-boti-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Medium (10 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1000, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'malai-boti-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1100, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'malai-boti-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large (13 inch)', 'L', 3 FROM public.items WHERE slug = 'malai-boti-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large (13 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'malai-boti-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1650, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'malai-boti-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Family (16 inch)', 'F', 4 FROM public.items WHERE slug = 'malai-boti-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Family (16 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'malai-boti-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 2200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'malai-boti-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'special-pizza'), 'cheese-crust-pizza', 'Cheese Crust Pizza', NULL, TRUE, TRUE, FALSE, NULL, 8, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Medium (10 inch)', 'M', 1 FROM public.items WHERE slug = 'cheese-crust-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Medium (10 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1000, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'cheese-crust-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1100, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'cheese-crust-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large (13 inch)', 'L', 2 FROM public.items WHERE slug = 'cheese-crust-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large (13 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'cheese-crust-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1650, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'cheese-crust-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Family (16 inch)', 'F', 3 FROM public.items WHERE slug = 'cheese-crust-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Family (16 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'cheese-crust-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 2200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'cheese-crust-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'special-pizza'), 'super-supreme-pizza', 'Super Supreme', NULL, TRUE, TRUE, FALSE, NULL, 9, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Small (8 inch)', 'S', 1 FROM public.items WHERE slug = 'super-supreme-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Small (8 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 550, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'super-supreme-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 600, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'super-supreme-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Medium (10 inch)', 'M', 2 FROM public.items WHERE slug = 'super-supreme-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Medium (10 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1000, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'super-supreme-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1100, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'super-supreme-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large (13 inch)', 'L', 3 FROM public.items WHERE slug = 'super-supreme-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large (13 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'super-supreme-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1650, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'super-supreme-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Family (16 inch)', 'F', 4 FROM public.items WHERE slug = 'super-supreme-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Family (16 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'super-supreme-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 2200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'super-supreme-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'special-pizza'), 'two-in-one-flavour-pizza', 'Two In One Flavour', NULL, TRUE, TRUE, FALSE, NULL, 10, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Medium (10 inch)', 'M', 1 FROM public.items WHERE slug = 'two-in-one-flavour-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Medium (10 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1000, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'two-in-one-flavour-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1100, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'two-in-one-flavour-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large (13 inch)', 'L', 2 FROM public.items WHERE slug = 'two-in-one-flavour-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large (13 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'two-in-one-flavour-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1650, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'two-in-one-flavour-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Family (16 inch)', 'F', 3 FROM public.items WHERE slug = 'two-in-one-flavour-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Family (16 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'two-in-one-flavour-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 2200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'two-in-one-flavour-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'special-pizza'), 'chicken-lover-pizza', 'Chicken Lover', NULL, TRUE, TRUE, FALSE, NULL, 11, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Small (8 inch)', 'S', 1 FROM public.items WHERE slug = 'chicken-lover-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Small (8 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 600, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'chicken-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 600, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Medium (10 inch)', 'M', 2 FROM public.items WHERE slug = 'chicken-lover-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Medium (10 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1000, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'chicken-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1100, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large (13 inch)', 'L', 3 FROM public.items WHERE slug = 'chicken-lover-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large (13 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'chicken-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1650, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Family (16 inch)', 'F', 4 FROM public.items WHERE slug = 'chicken-lover-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Family (16 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'chicken-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 2200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-lover-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'special-pizza'), 'jalapeno-olives-pizza', 'Jalapeño & Olives Pizza', NULL, TRUE, TRUE, FALSE, NULL, 12, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Small (8 inch)', 'S', 1 FROM public.items WHERE slug = 'jalapeno-olives-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Small (8 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 600, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'jalapeno-olives-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 600, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'jalapeno-olives-pizza' AND v.item_id = i.id AND v.name_en = 'Small (8 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Medium (10 inch)', 'M', 2 FROM public.items WHERE slug = 'jalapeno-olives-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Medium (10 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1000, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'jalapeno-olives-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1100, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'jalapeno-olives-pizza' AND v.item_id = i.id AND v.name_en = 'Medium (10 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large (13 inch)', 'L', 3 FROM public.items WHERE slug = 'jalapeno-olives-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large (13 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'jalapeno-olives-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1650, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'jalapeno-olives-pizza' AND v.item_id = i.id AND v.name_en = 'Large (13 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Family (16 inch)', 'F', 4 FROM public.items WHERE slug = 'jalapeno-olives-pizza'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Family (16 inch)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'jalapeno-olives-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 2200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'jalapeno-olives-pizza' AND v.item_id = i.id AND v.name_en = 'Family (16 inch)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'burgers'), 'patty-burger', 'Patty Burger', NULL, FALSE, TRUE, FALSE, NULL, 1, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 250, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'patty-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 250, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'patty-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'burgers'), 'zinger-burger', 'Zinger Burger', NULL, FALSE, TRUE, FALSE, NULL, 2, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'zinger-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 350, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'zinger-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'burgers'), 'zinger-cheese-burger', 'Zinger Cheese Burger', NULL, FALSE, TRUE, FALSE, NULL, 3, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 350, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'zinger-cheese-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 450, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'zinger-cheese-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'burgers'), 'jumbo-burger', 'Jumbo Burger', NULL, FALSE, TRUE, FALSE, NULL, 4, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 450, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'jumbo-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 450, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'jumbo-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'burgers'), 'donnar', 'Donnar', NULL, FALSE, TRUE, FALSE, NULL, 5, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 400, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'donnar'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'donnar'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'burgers'), 'tower-burger', 'TOWER Burger', NULL, FALSE, TRUE, FALSE, NULL, 6, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 550, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'tower-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 600, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'tower-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'burgers'), 'fish-burger', 'Fish Burger', NULL, FALSE, TRUE, TRUE, 'Listed at Rs. 500 on Branch 1; Branch 2 lists Fish Burger under Fried Fish with no price printed.', 7, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'fish-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 500, FALSE, FALSE, TRUE, 'No price printed on Branch 2 flyer.'
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'fish-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'burgers'), 'club-sandwich', 'Club Sandwich', NULL, FALSE, TRUE, FALSE, NULL, 8, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 350, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'club-sandwich'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'burgers'), 'grill-burger', 'Grill Burger', NULL, FALSE, TRUE, FALSE, NULL, 9, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 450, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'grill-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'grill-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'burgers'), 'sbf-special-burger', 'SBF Special Burger', NULL, FALSE, TRUE, FALSE, NULL, 10, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 550, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'sbf-special-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 600, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'sbf-special-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'burgers'), 'pizza-burger', 'Pizza Burger', NULL, FALSE, TRUE, FALSE, NULL, 11, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 450, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'pizza-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'pizza-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'burgers'), 'signature-burger-double-twist', 'Signature Burger (Double Twist)', NULL, FALSE, TRUE, FALSE, NULL, 12, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 450, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'signature-burger-double-twist'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'signature-burger-double-twist'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'burgers'), 'tikka-burger', 'Tikka Burger', NULL, FALSE, TRUE, FALSE, NULL, 13, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'tikka-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'tikka-burger'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'shawarma-roll'), 'pizza-shawarma', 'Pizza Shawarma', NULL, FALSE, TRUE, FALSE, NULL, 1, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'pizza-shawarma'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'pizza-shawarma'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'shawarma-roll'), 'chicken-shawarma', 'Chicken Shawarma', NULL, FALSE, TRUE, FALSE, NULL, 2, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'chicken-shawarma'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-shawarma'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'shawarma-roll'), 'zinger-shawarma', 'Zinger Shawarma', NULL, FALSE, TRUE, FALSE, NULL, 3, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 250, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'zinger-shawarma'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'zinger-shawarma'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'shawarma-roll'), 'malai-boti-shawarma', 'Malai Boti Shawarma', NULL, FALSE, TRUE, FALSE, NULL, 4, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 250, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'malai-boti-shawarma'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'malai-boti-shawarma'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'shawarma-roll'), 'chicken-platter-shawarma', 'Chicken Platter Shawarma', NULL, FALSE, TRUE, FALSE, NULL, 5, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'chicken-platter-shawarma'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-platter-shawarma'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'shawarma-roll'), 'chicken-paratha-roll', 'Chicken Paratha Roll', NULL, FALSE, TRUE, FALSE, NULL, 6, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'chicken-paratha-roll'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-paratha-roll'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'shawarma-roll'), 'bar-bq-paratha-roll', 'BAR B.Q Paratha Roll', NULL, FALSE, TRUE, FALSE, NULL, 7, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'bar-bq-paratha-roll'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'bar-bq-paratha-roll'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'shawarma-roll'), 'special-paratha-roll', 'Special Paratha Roll', NULL, FALSE, TRUE, FALSE, NULL, 8, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 350, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'special-paratha-roll'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 350, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'special-paratha-roll'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'shawarma-roll'), 'zinger-paratha-roll', 'Zinger Paratha Roll', NULL, FALSE, TRUE, FALSE, NULL, 9, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'zinger-paratha-roll'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'zinger-paratha-roll'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'shawarma-roll'), 'chicken-kabab-paratha-roll', 'Chicken Kabab Paratha Roll', NULL, FALSE, TRUE, FALSE, NULL, 10, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'chicken-kabab-paratha-roll'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-kabab-paratha-roll'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'shawarma-roll'), 'malai-boti-paratha-roll', 'Malai Boti Paratha Roll', NULL, FALSE, TRUE, FALSE, NULL, 11, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'malai-boti-paratha-roll'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'malai-boti-paratha-roll'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'shawarma-roll'), 'fish-paratha-roll', 'Fish Paratha Roll', NULL, FALSE, TRUE, FALSE, NULL, 12, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 450, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'fish-paratha-roll'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 450, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'fish-paratha-roll'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'shawarma-roll'), 'jalapeno-paratha-roll', 'Jalapeño Paratha Roll', NULL, FALSE, TRUE, FALSE, NULL, 13, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'jalapeno-paratha-roll'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'jalapeno-paratha-roll'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'shawarma-roll'), 'jalapeno-olives-special-shawarma', 'Jalapeño & Olives Special Shawarma', NULL, FALSE, TRUE, FALSE, NULL, 14, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'jalapeno-olives-special-shawarma'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'shawarma-roll'), 'malai-kabab-paratha-roll', 'Malai Kabab Paratha Roll', NULL, FALSE, TRUE, FALSE, NULL, 15, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 400, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'malai-kabab-paratha-roll'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'shawarma-roll'), 'fish-shawarma', 'Fish Shawarma', NULL, FALSE, TRUE, FALSE, NULL, 16, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 400, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'fish-shawarma'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 400, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'fish-shawarma'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'injected-broast'), 'injected-half-broast', 'Half Broast (Injected)', '1 Leg + 1 Thigh + 1 Chest + 1 Wings + Bun + Fries + 2 Dips', FALSE, TRUE, TRUE, 'Printed price tag slightly smudged (appears Rs. 1300/-).', 1, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 1300, TRUE, TRUE, TRUE, 'Confirm Rs. 1300/- on printed tag.'
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'injected-half-broast'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'injected-broast'), 'injected-full-broast', 'Full Broast (Injected)', '2 Leg + 2 Thigh + 2 Chest + 2 Wings + 2 Bun + 2 Fries + 4 Dips', FALSE, TRUE, FALSE, NULL, 2, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 2550, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'injected-full-broast'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'bbq'), 'chicken-chest-piece', 'Chicken Chest Piece', NULL, FALSE, TRUE, FALSE, NULL, 1, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 450, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-chest-piece'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'bbq'), 'chicken-leg-piece', 'Chicken Leg Piece', NULL, FALSE, TRUE, FALSE, NULL, 2, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 370, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-leg-piece'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'bbq'), 'chicken-malai-leg', 'Chicken Malai Leg', NULL, FALSE, TRUE, FALSE, NULL, 3, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 400, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-malai-leg'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'bbq'), 'chicken-tikka-boti-bbq', 'Chicken Tikka Boti (1 Seekh)', NULL, TRUE, TRUE, TRUE, 'Flyer shows H/F prices 200 / 440 next to (1seekh). Confirm portion labels.', 4, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Half (1 Seekh)', 'H', 1 FROM public.items WHERE slug = 'chicken-tikka-boti-bbq'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Half (1 Seekh)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 200, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-tikka-boti-bbq' AND v.item_id = i.id AND v.name_en = 'Half (1 Seekh)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Full', 'F', 2 FROM public.items WHERE slug = 'chicken-tikka-boti-bbq'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Full');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 440, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-tikka-boti-bbq' AND v.item_id = i.id AND v.name_en = 'Full'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'bbq'), 'chicken-malai-boti-bbq', 'Chicken Malai Boti (1 Seekh)', NULL, TRUE, TRUE, TRUE, 'Flyer shows H/F prices 320 / 540 next to (1seekh). Confirm portion labels.', 5, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Half (1 Seekh)', 'H', 1 FROM public.items WHERE slug = 'chicken-malai-boti-bbq'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Half (1 Seekh)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 320, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-malai-boti-bbq' AND v.item_id = i.id AND v.name_en = 'Half (1 Seekh)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Full', 'F', 2 FROM public.items WHERE slug = 'chicken-malai-boti-bbq'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Full');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 540, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-malai-boti-bbq' AND v.item_id = i.id AND v.name_en = 'Full'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'bbq'), 'chicken-seekh-kabab', 'Chicken Seekh Kabab', NULL, FALSE, TRUE, FALSE, NULL, 6, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 130, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-seekh-kabab'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'bbq'), 'drum-stick-3-pcs', 'Drum Stick (3 pcs)', NULL, FALSE, TRUE, FALSE, NULL, 7, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 450, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'drum-stick-3-pcs'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'bbq'), 'chicken-green-kabab', 'Chicken Green Kabab', NULL, FALSE, TRUE, FALSE, NULL, 8, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 150, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-green-kabab'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'bbq'), 'chicken-reshmi-kabab', 'Chicken Reshmi Kabab', NULL, FALSE, TRUE, FALSE, NULL, 9, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'chicken-reshmi-kabab'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'bbq'), 'beef-kabab', 'Beef Kabab', NULL, FALSE, TRUE, FALSE, NULL, 10, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 180, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'beef-kabab'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'bbq'), 'tikka-1kg', 'Tikka (1 Kg)', NULL, TRUE, TRUE, FALSE, NULL, 11, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Half (0.5 Kg)', 'H', 1 FROM public.items WHERE slug = 'tikka-1kg'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Half (0.5 Kg)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 700, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'tikka-1kg' AND v.item_id = i.id AND v.name_en = 'Half (0.5 Kg)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Full (1 Kg)', 'F', 2 FROM public.items WHERE slug = 'tikka-1kg'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Full (1 Kg)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1400, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'tikka-1kg' AND v.item_id = i.id AND v.name_en = 'Full (1 Kg)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'bbq'), 'kabab-1kg', 'Kabab (1 Kg)', NULL, TRUE, TRUE, FALSE, NULL, 12, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Half (0.5 Kg)', 'H', 1 FROM public.items WHERE slug = 'kabab-1kg'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Half (0.5 Kg)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'kabab-1kg' AND v.item_id = i.id AND v.name_en = 'Half (0.5 Kg)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Full (1 Kg)', 'F', 2 FROM public.items WHERE slug = 'kabab-1kg'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Full (1 Kg)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1600, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'kabab-1kg' AND v.item_id = i.id AND v.name_en = 'Full (1 Kg)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'bbq'), 'malai-boti-1kg', 'Malai Boti (1 Kg)', NULL, TRUE, TRUE, FALSE, NULL, 13, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Half (0.5 Kg)', 'H', 1 FROM public.items WHERE slug = 'malai-boti-1kg'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Half (0.5 Kg)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 850, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'malai-boti-1kg' AND v.item_id = i.id AND v.name_en = 'Half (0.5 Kg)'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Full (1 Kg)', 'F', 2 FROM public.items WHERE slug = 'malai-boti-1kg'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Full (1 Kg)');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1700, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'malai-boti-1kg' AND v.item_id = i.id AND v.name_en = 'Full (1 Kg)'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'fast-food'), 'hot-wings', 'Hot Wings', NULL, TRUE, TRUE, FALSE, NULL, 1, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, '5 Pcs', '5PC', 1 FROM public.items WHERE slug = 'hot-wings'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = '5 Pcs');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 250, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'hot-wings' AND v.item_id = i.id AND v.name_en = '5 Pcs'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 350, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'hot-wings' AND v.item_id = i.id AND v.name_en = '5 Pcs'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, '10 Pcs', '10PC', 2 FROM public.items WHERE slug = 'hot-wings'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = '10 Pcs');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 450, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'hot-wings' AND v.item_id = i.id AND v.name_en = '10 Pcs'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 650, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'hot-wings' AND v.item_id = i.id AND v.name_en = '10 Pcs'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'fast-food'), 'nuggets', 'Nuggets', NULL, TRUE, TRUE, FALSE, NULL, 2, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, '5 Pcs', '5PC', 1 FROM public.items WHERE slug = 'nuggets'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = '5 Pcs');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 250, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'nuggets' AND v.item_id = i.id AND v.name_en = '5 Pcs'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'nuggets' AND v.item_id = i.id AND v.name_en = '5 Pcs'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, '10 Pcs', '10PC', 2 FROM public.items WHERE slug = 'nuggets'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = '10 Pcs');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 450, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'nuggets' AND v.item_id = i.id AND v.name_en = '10 Pcs'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 550, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'nuggets' AND v.item_id = i.id AND v.name_en = '10 Pcs'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'fast-food'), 'hot-shots-10-pcs', '10 Pcs Hot Shots', NULL, FALSE, TRUE, FALSE, NULL, 3, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'hot-shots-10-pcs'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 400, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'hot-shots-10-pcs'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'fried-chicken'), 'fried-full-broast', 'Full Broast', NULL, FALSE, TRUE, FALSE, NULL, 1, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 1500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'fried-full-broast'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 1500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'fried-full-broast'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'fried-chicken'), 'fried-half-broast', 'Half Broast', NULL, FALSE, TRUE, FALSE, NULL, 2, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'fried-half-broast'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 800, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'fried-half-broast'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'fried-chicken'), 'fried-quarter-broast', 'Quarter Broast', NULL, FALSE, TRUE, FALSE, NULL, 3, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 400, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'fried-quarter-broast'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 400, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'fried-quarter-broast'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'fried-chicken'), 'fried-single-pc', 'Single Piece', NULL, FALSE, TRUE, FALSE, NULL, 4, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'fried-single-pc'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'fried-single-pc'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'fried-fish'), 'finger-fish', 'Finger Fish', NULL, TRUE, TRUE, FALSE, NULL, 1, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, '5 Pcs', '5PC', 1 FROM public.items WHERE slug = 'finger-fish'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = '5 Pcs');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 600, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'finger-fish' AND v.item_id = i.id AND v.name_en = '5 Pcs'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, '10 Pcs', '10PC', 2 FROM public.items WHERE slug = 'finger-fish'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = '10 Pcs');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1000, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'finger-fish' AND v.item_id = i.id AND v.name_en = '10 Pcs'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, '250 gm', '250G', 3 FROM public.items WHERE slug = 'finger-fish'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = '250 gm');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 600, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'finger-fish' AND v.item_id = i.id AND v.name_en = '250 gm'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, '500 gm', '500G', 4 FROM public.items WHERE slug = 'finger-fish'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = '500 gm');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 1200, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'finger-fish' AND v.item_id = i.id AND v.name_en = '500 gm'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'fried-fish'), 'grill-fish-1kg', 'Grill Fish (1 Kg)', NULL, FALSE, TRUE, TRUE, 'Bottom-left of Branch 1 flyer photo is cropped; confirm if Branch 1 sells Grill Fish.', 2, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 1500, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'grill-fish-1kg'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'pastas'), 'sbf-special-pasta', 'SBF Special Pasta', NULL, TRUE, TRUE, TRUE, 'Flyer lists two prices (400/700, 550/800) without size names; confirm Regular vs Full.', 1, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Regular', 'R', 1 FROM public.items WHERE slug = 'sbf-special-pasta'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Regular');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 400, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'sbf-special-pasta' AND v.item_id = i.id AND v.name_en = 'Regular'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 550, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'sbf-special-pasta' AND v.item_id = i.id AND v.name_en = 'Regular'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Full', 'F', 2 FROM public.items WHERE slug = 'sbf-special-pasta'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Full');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 700, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'sbf-special-pasta' AND v.item_id = i.id AND v.name_en = 'Full'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 800, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'sbf-special-pasta' AND v.item_id = i.id AND v.name_en = 'Full'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'pastas'), 'crunchy-pasta', 'Crunchy Pasta', NULL, TRUE, TRUE, TRUE, 'Confirm Regular vs Full size labels.', 2, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Regular', 'R', 1 FROM public.items WHERE slug = 'crunchy-pasta'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Regular');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 500, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'crunchy-pasta' AND v.item_id = i.id AND v.name_en = 'Regular'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 500, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'crunchy-pasta' AND v.item_id = i.id AND v.name_en = 'Regular'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Full', 'F', 2 FROM public.items WHERE slug = 'crunchy-pasta'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Full');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 700, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'crunchy-pasta' AND v.item_id = i.id AND v.name_en = 'Full'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 800, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'crunchy-pasta' AND v.item_id = i.id AND v.name_en = 'Full'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'pastas'), 'creamy-pasta', 'Creamy Pasta', NULL, TRUE, TRUE, TRUE, 'Confirm Regular vs Full size labels.', 3, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Regular', 'R', 1 FROM public.items WHERE slug = 'creamy-pasta'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Regular');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 400, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'creamy-pasta' AND v.item_id = i.id AND v.name_en = 'Regular'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 500, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'creamy-pasta' AND v.item_id = i.id AND v.name_en = 'Regular'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Full', 'F', 2 FROM public.items WHERE slug = 'creamy-pasta'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Full');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 700, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'creamy-pasta' AND v.item_id = i.id AND v.name_en = 'Full'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 800, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'creamy-pasta' AND v.item_id = i.id AND v.name_en = 'Full'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'pastas'), 'white-sauce-pasta', 'White Sauce Pasta', NULL, TRUE, TRUE, TRUE, 'Confirm Regular vs Full size labels.', 4, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Regular', 'R', 1 FROM public.items WHERE slug = 'white-sauce-pasta'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Regular');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 400, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'white-sauce-pasta' AND v.item_id = i.id AND v.name_en = 'Regular'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 550, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'white-sauce-pasta' AND v.item_id = i.id AND v.name_en = 'Regular'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Full', 'F', 2 FROM public.items WHERE slug = 'white-sauce-pasta'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Full');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 700, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'white-sauce-pasta' AND v.item_id = i.id AND v.name_en = 'Full'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 800, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'white-sauce-pasta' AND v.item_id = i.id AND v.name_en = 'Full'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'fries'), 'regular-fries', 'Regular Fries', NULL, FALSE, TRUE, FALSE, NULL, 1, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 150, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'regular-fries'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 150, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'regular-fries'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'fries'), 'large-fries', 'Large Fries', NULL, FALSE, TRUE, FALSE, NULL, 2, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 250, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'large-fries'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 250, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'large-fries'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'fries'), 'family-fries', 'Family Fries', NULL, FALSE, TRUE, FALSE, NULL, 3, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 350, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'family-fries'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 350, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'family-fries'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'fries'), 'cheese-fries', 'Cheese Fries', NULL, FALSE, TRUE, FALSE, NULL, 4, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 300, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'nishter-colony' AND i.slug = 'cheese-fries'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, NULL, 400, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i
WHERE b.slug = 'purana-kahna' AND i.slug = 'cheese-fries'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'fries'), 'crispy-fries-zinger-crumbs', 'Crispy Fries (With Zinger Crumbs)', NULL, TRUE, TRUE, TRUE, 'Branch 1 has two sizes (300/450); Branch 2 has single price (400).', 5, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Regular', 'R', 1 FROM public.items WHERE slug = 'crispy-fries-zinger-crumbs'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Regular');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 300, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'crispy-fries-zinger-crumbs' AND v.item_id = i.id AND v.name_en = 'Regular'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 400, TRUE, TRUE, FALSE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'crispy-fries-zinger-crumbs' AND v.item_id = i.id AND v.name_en = 'Regular'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large', 'L', 2 FROM public.items WHERE slug = 'crispy-fries-zinger-crumbs'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 450, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'crispy-fries-zinger-crumbs' AND v.item_id = i.id AND v.name_en = 'Large'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'fries'), 'masala-fries', 'Masala Fries', NULL, TRUE, TRUE, TRUE, 'Confirm Regular vs Large labels for 150/250.', 6, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Regular', 'R', 1 FROM public.items WHERE slug = 'masala-fries'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Regular');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 150, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'masala-fries' AND v.item_id = i.id AND v.name_en = 'Regular'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 150, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'masala-fries' AND v.item_id = i.id AND v.name_en = 'Regular'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large', 'L', 2 FROM public.items WHERE slug = 'masala-fries'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 250, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'masala-fries' AND v.item_id = i.id AND v.name_en = 'Large'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 250, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'masala-fries' AND v.item_id = i.id AND v.name_en = 'Large'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'fries'), 'garlic-fries', 'Garlic Fries', NULL, TRUE, TRUE, TRUE, 'Confirm Regular vs Large labels for 200/350.', 7, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Regular', 'R', 1 FROM public.items WHERE slug = 'garlic-fries'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Regular');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 200, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'garlic-fries' AND v.item_id = i.id AND v.name_en = 'Regular'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 200, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'garlic-fries' AND v.item_id = i.id AND v.name_en = 'Regular'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large', 'L', 2 FROM public.items WHERE slug = 'garlic-fries'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 350, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'garlic-fries' AND v.item_id = i.id AND v.name_en = 'Large'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 350, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'garlic-fries' AND v.item_id = i.id AND v.name_en = 'Large'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'fries'), 'pizza-fries', 'Pizza Fries', NULL, TRUE, TRUE, TRUE, 'Confirm Regular vs Large labels.', 8, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Regular', 'R', 1 FROM public.items WHERE slug = 'pizza-fries'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Regular');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 400, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'pizza-fries' AND v.item_id = i.id AND v.name_en = 'Regular'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 500, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'pizza-fries' AND v.item_id = i.id AND v.name_en = 'Regular'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large', 'L', 2 FROM public.items WHERE slug = 'pizza-fries'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 600, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'pizza-fries' AND v.item_id = i.id AND v.name_en = 'Large'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 700, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'pizza-fries' AND v.item_id = i.id AND v.name_en = 'Large'
ON CONFLICT DO NOTHING;
INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)
VALUES ((SELECT id FROM public.categories WHERE slug = 'fries'), 'full-loaded-fries', 'Full Loaded Fries', NULL, TRUE, TRUE, TRUE, 'Bottom-right item name cropped on Branch 1 photo (Rs 400/600 visible); matched with Branch 2 Full Loaded Fries.', 9, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Regular', 'R', 1 FROM public.items WHERE slug = 'full-loaded-fries'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Regular');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 400, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'full-loaded-fries' AND v.item_id = i.id AND v.name_en = 'Regular'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 500, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'full-loaded-fries' AND v.item_id = i.id AND v.name_en = 'Regular'
ON CONFLICT DO NOTHING;
INSERT INTO public.variants (item_id, name_en, size_code, sort_order)
SELECT id, 'Large', 'L', 2 FROM public.items WHERE slug = 'full-loaded-fries'
AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = 'Large');
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 600, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'nishter-colony' AND i.slug = 'full-loaded-fries' AND v.item_id = i.id AND v.name_en = 'Large'
ON CONFLICT DO NOTHING;
INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)
SELECT b.id, i.id, v.id, 700, TRUE, TRUE, TRUE, NULL
FROM public.branches b, public.items i, public.variants v
WHERE b.slug = 'purana-kahna' AND i.slug = 'full-loaded-fries' AND v.item_id = i.id AND v.name_en = 'Large'
ON CONFLICT DO NOTHING;

-- 5. DEALS & DEAL_BRANCHES
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('deal-1', 'Deal 1', 'Zinger Burger, Fries, Regular Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 450, TRUE, TRUE, FALSE, NULL, 1, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 450, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-1' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 500, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-1' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('deal-2', 'Deal 2', 'Patty Burger, Fries, Regular Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 400, TRUE, FALSE, FALSE, NULL, 2, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 400, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-2' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 400, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-2' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('deal-3', 'Deal 3', 'Tower Burger, Fries, Regular Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 700, TRUE, FALSE, FALSE, NULL, 3, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 700, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-3' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 700, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-3' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('deal-4', 'Deal 4', '3 Pcs Chk Broast, 1 Ltr Cold Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 680, TRUE, FALSE, FALSE, NULL, 4, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 680, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-4' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 800, '4 Pcs Chk Broast, 1 Ltr Cold Drink', TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-4' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('deal-5', 'Deal 5', '3 Small Pizzas, 1 Ltr Cold Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 1400, TRUE, FALSE, FALSE, NULL, 5, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 1400, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-5' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 1650, NULL, TRUE, TRUE, TRUE, 'Drink text washed out by flash glare on Branch 2 flyer; confirm 1 Ltr vs 1.5 Ltr.' FROM public.deals d, public.branches b WHERE d.slug = 'deal-5' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('deal-6', 'Deal 6', '3 Medium Pizza + Fries, 1.5 Ltr Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 2200, TRUE, FALSE, FALSE, NULL, 6, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 2200, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-6' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 2700, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-6' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('deal-7', 'Deal 7', '3 Large Pizza + Fries, 1.5 Ltr Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 3000, TRUE, FALSE, FALSE, NULL, 7, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 3000, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-7' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 4000, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-7' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('deal-8', 'Deal 8', '5 Chicken Shawarma, 1 Ltr Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 1000, TRUE, TRUE, FALSE, NULL, 8, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 1000, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-8' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 1000, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-8' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('deal-9', 'Deal 9', 'Medium Pizza, 5 Pcs Nuggets, 500ml Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 1050, TRUE, FALSE, FALSE, NULL, 9, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 1050, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-9' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 1300, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-9' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('deal-10', 'Deal 10', 'Large Pizza, 10 Pcs Nuggets, Family Fries, 1.5 Ltr Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 1850, TRUE, FALSE, FALSE, NULL, 10, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 1850, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-10' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 2300, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-10' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('deal-11', 'Deal 11', 'Small Pizza, Medium Pizza, Large Pizza, 1.5 Ltr Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 2200, TRUE, TRUE, FALSE, NULL, 11, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 2200, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-11' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 2800, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-11' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('deal-12', 'Deal 12', '2 Medium Pizza, F1 Pasta, 1.5 Ltr Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 1900, TRUE, FALSE, TRUE, 'Flyer prints ''F1 Pasta'' — confirm pasta flavor/size included.', 12, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 1900, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-12' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 2300, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-12' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('deal-13', 'Deal 13', '2 Large Pizza, 4 Pc Chicken Broast, 1.5 Ltr Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 2800, TRUE, FALSE, FALSE, NULL, 13, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 2800, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-13' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 3500, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-13' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('deal-14', 'Deal 14', 'Medium Pizza, 4 Zinger Burger, 1.5 Ltr Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 2000, TRUE, FALSE, FALSE, NULL, 14, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 2000, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-14' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 2300, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-14' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('deal-15', 'Deal 15', '2 Large Special Pizza, 1.5 Ltr Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 2800, TRUE, FALSE, FALSE, NULL, 15, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 2800, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-15' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 3000, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-15' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('deal-16', 'Deal 16', '5 Zinger Burger, 1.5 Ltr Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 1600, TRUE, FALSE, FALSE, NULL, 16, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 1600, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-16' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 1800, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-16' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('deal-17', 'Deal 17', '1 Small Pizza, 1 Zinger Burger, 1 Regular Fries, 1 Ltr Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 1000, TRUE, FALSE, FALSE, NULL, 17, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 1000, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-17' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 1100, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-17' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('deal-18', 'Deal 18', '1 Tikka Small, 1 Zinger Shawarma, 1 Zinger Burger, 5 Nuggets & Fries Regular, 1 Ltr Cold Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 1500, TRUE, FALSE, FALSE, NULL, 18, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 1500, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-18' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 1650, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'deal-18' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('student-deal', 'Student Deal', '1 Small Pizza, 1 Regular Fries, Regular Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 600, TRUE, TRUE, FALSE, NULL, 19, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 600, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'student-deal' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 700, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'student-deal' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;
INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)
VALUES ('family-deal', 'Family Deal', '2 Large Pizza, 5 Zinger Burger, 10 Hot Wings, 10 Nuggets, 1 Family Fries, 10 Pcs Hot Shots, 2 x 1.5 Ltr Cold Drink', 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', 5000, TRUE, TRUE, FALSE, NULL, 20, TRUE)
ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 5000, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'family-deal' AND b.slug = 'nishter-colony'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;
INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)
SELECT d.id, b.id, 6500, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = 'family-deal' AND b.slug = 'purana-kahna'
ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;

COMMIT;
