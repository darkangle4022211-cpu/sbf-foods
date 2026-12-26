# NEEDS REVIEW — SBF Foods (Sultan Bahoo Foods) Extraction & Seeding Audit

All data below was extracted directly from the four uploaded menu flyer images in `WhatsApp Unknown 2026-11-30 at 3.21.53 AM/`. Nothing has been invented; uncertain, cropped, glare-obscured, or missing items are logged here and flagged in the Admin Panel for review.

---

## 1. Brand & Assets
- **Logo File**: Flyers only contain a low-resolution circular chef badge (`Sultan Bahoo Foods`). A crisp vector emblem (`public/brand/sbf-logo.svg`) has been created inspired by the chef badge + wordmark. Replace with your original vector/PNG logo if available.
- **Real Food Photography**: Flyer thumbnails are low-resolution print cutouts. Clean culinary placeholders are rendered per category/item (`image_url = null`) until real food photos are uploaded in the Admin Catalog.

## 2. Branch Configuration & Coordinates
- **Branch 1 (`SBF Foods` — Nishter Colony)**:
  - **Plus Code `C9C7+V4 Lahore`** decoded via `open-location-code` (reference Lahore `31.5204, 74.3587`) → `8J3PC9C7+V4` → **`31.4221875, 74.3628125`**. Please double-check on the map.
  - **Address discrepancy**: Confirmed Google Maps address is `Plot 326 A, Nishter Colony, Lahore, Pakistan`. The printed flyer states `371-ammar Block Near Bab E Arqam School, Barri Park, Nishter Colony, Lhr`. Both are stored (`address_en` = Google Maps confirmed address; `landmark_note_en` = flyer landmark).
  - **Opening Hours**: Flyer prints `Timing 4PM To 3:00AM` (`16:00`–`03:00`). Seeded from flyer (editable in Admin).
  - **Delivery Fee**: Flyer prints `Free Home Delivery (Minimum Rs. 500)`. Seeded `delivery_fee = 0` and `minimum_order = 500` (flagged as editable in Admin if you prefer the `PKR 150` placeholder).
  - **Placeholders**: `delivery_radius_km = 5`, `tax_rate = 0`.
- **Branch 2 (`Sultan Bahoo Foods (Branch 2)` — Purana Kahna)**:
  - **Address**: `Main Ferozepur Road, Purana Kahna, Near KIPS College, Kasur Road`
  - **Phone / WhatsApp**: `+92 329 6596060`
  - **Coordinates (`lat`, `lng`)**: **UNSET (`NULL`)** — per instructions, add via Admin Panel → Branches → 5-method Branch Location Input. Until set, Branch 2 is excluded from automatic distance detection but selectable via "Change Branch".
  - **Delivery Fee & Min Order**: Flyer prints `Free Home Delivery (Minimum Rs. 1000)`. Seeded `delivery_fee = 0`, `minimum_order = 1000`.
  - **Placeholders**: `opening_time = 11:00`, `closing_time = 23:00` (not printed on Branch 2 flyer — verify whether it matches Branch 1's `16:00–03:00`), `delivery_radius_km = 5`, `tax_rate = 0`.

## 3. Cropped, Glare-Obscured, or Ambiguous Menu Items
1. **Branch 1 — Bottom-Right Fries Row (`Rs 400/600`)**: Label is cropped off below `Pizza Fries` in photo 2 (`WhatsApp Image 2026-11-30 at 3.20.30 AM.jpeg`). Branch 2 lists `Full Loaded Fries` (`Rs 500/700`) in that exact position. Seeded as `Full Loaded Fries` for Branch 1 at `400 / 600` with `needs_review = true`.
2. **Branch 1 — Bottom-Left Cropped Area (`Grill Fish (1Kg)`)**: Photo 2 crops off below `Special Pizza`. Branch 2 shows `Grill Fish (1Kg) 1500` there. Seeded as visible for Branch 2 (`1500`) and hidden (`is_visible = false`) for Branch 1 until confirmed.
3. **Branch 1 — Injected Broast (`Half Broast`)**: Red price tag appears to read `Rs. 1300/-` (last two digits slightly smudged vs `Full Broast Rs. 2550/-`). Seeded `1300` with `needs_review = true`.
4. **Branch 1 — `Garlic Sauce Rs 50`**: Top half of text is visible at the clipped bottom edge of photo 2 (matching Branch 2's `Dip Sauce Rs 50` & `Garlic Sauce Rs 50`). Seeded `50` with `needs_review = true`.
5. **Branch 2 — `Fish Burger` (under `FRIED FISH`)**: Listed with no price printed next to it on either flyer. Branch 1 lists `Fish Burger` at `Rs. 500` in Burgers, while Branch 2 replaced that burger slot with `Club Sandwich (Rs. 350)`. Seeded as hidden/unavailable on Branch 2 (`needs_review = true`).
6. **Branch 2 — `Deal 5` Drink Text**: Price `Rs. 1650` is clear, but the drink description above the 3 pizzas + bottle is washed out by camera flash glare. Seeded with Branch 1's description (`3 small pizzas, 1 ltr Cold drink`) and flagged `needs_review = true` to verify `1 Ltr` vs `1.5 Ltr`.
7. **Deal 12 — `F1 Pasta`**: Both flyers print `F1 Pasta`. Seeded verbatim as `F1 Pasta` and flagged `needs_review = true` to clarify which pasta/size is included.
8. **Branch 2 — Deal 11 Thumbnail Mismatch**: Text reads `Small Pizza, Medium Pizza, Large Pizza, 1.5 Ltr Drink (Rs. 2800)`, while the flyer thumbnail shows fries/nuggets/1 pizza. Text was treated as authoritative.
9. **Branch 1 — Bottom Urdu Deal Line**: Reads `ڈیل کے ساتھ گورمے یا نیکسٹ کی بوتل ہو گی` (bottom-left edge slightly clipped). Please verify no words follow `ہو گی`.

## 4. Variant Labels & Spelling Questions
- **Pastas** (`400/700`, `500/700`, `550/800`): Flyer gives two prices without size labels. Seeded as `Regular` / `Full` with `needs_review = true`.
- **Dual-Price Fries** (`Masala 150/250`, `Garlic 200/350`, `Pizza 400/600`, `Full Loaded 400/600` & `500/700`, B1 `Crispy Fries 300/450`): Seeded as `Regular` / `Large` with `needs_review = true`.
- **Branch 2 B.B.Q (`H / F` columns)**:
  - `Tikka (1Kg) 700/1400`, `Kabab (1Kg) 800/1600`, `Malai Boti (1Kg) 850/1700` → seeded as `Half (0.5 Kg)` / `Full (1 Kg)`.
  - `Chicken Tikka Boti (1seekh) 200/440` & `Chicken Malai Boti (1seekh) 320/540` → seeded as `Half (1 Seekh)` / `Full` with `needs_review = true`.
- **Printed Menu Typos**: Cleaned in display titles (`Jalapeño & Olives`, `Hot Shots`, `Fried Chicken`, `Quarter Broast`, `Single Pc`, `Creamy Pasta`, `Crispy Fries (With Zinger Crumbs)`) — easily editable in Admin Catalog.

## 5. Urdu Menu Translations
- The printed flyers only contain Urdu text for the three deal policy notes (`ڈیل میں ریگولر پیزا ہوں گے`, `اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے`, `ڈیل کے ساتھ گورمے یا نیکسٹ کی بوتل ہو گی`).
- Per instructions, category/item/deal `name_ur` and `description_ur` fields are left blank (`NULL`) for review (English names display cleanly as fallback until Urdu names are added in Admin Catalog). All storefront UI labels, navigation, checkout, and tracking support full Urdu RTL via `src/lib/i18n`.
