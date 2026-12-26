"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, AlertTriangle, Check, Search } from "lucide-react";
import type { Branch, Category, UserRoleRecord, Variant } from "@/types/database";

interface RawItem {
  id: string;
  category_id: string;
  slug: string;
  name_en: string;
  name_ur: string | null;
  description_en: string | null;
  has_variants: boolean;
  needs_review: boolean;
  needs_review_note: string | null;
  is_active: boolean;
}

interface RawBranchPrice {
  id: string;
  branch_id: string;
  item_id: string;
  variant_id: string | null;
  price: number;
  is_available: boolean;
  is_visible: boolean;
  needs_review: boolean;
  needs_review_note: string | null;
}

export function CatalogPanel({
  admin,
  branches,
}: {
  admin: UserRoleRecord;
  branches: Branch[];
}) {
  const [selectedBranchId, setSelectedBranchId] = useState<string>(
    admin.role === "branch_manager" && admin.branch_id
      ? admin.branch_id
      : branches[0]?.id ?? ""
  );

  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<RawItem[]>([]);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [branchPrices, setBranchPrices] = useState<RawBranchPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [reviewOnly, setReviewOnly] = useState(false);

  const [newItemOpen, setNewItemOpen] = useState(false);
  const [newItem, setNewItem] = useState({
    category_id: "",
    name_en: "",
    name_ur: "",
    slug: "",
    description_en: "",
    default_price: 350,
    branchOnly: false,
  });

  const loadCatalog = useCallback(async () => {
    if (!selectedBranchId) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/catalog?branchId=${encodeURIComponent(selectedBranchId)}`
      );
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories || []);
        setItems(data.items || []);
        setVariants(data.variants || []);
        setBranchPrices(data.branchPrices || []);
        if (!newItem.category_id && data.categories?.[0]?.id) {
          setNewItem((p) => ({ ...p, category_id: data.categories[0].id }));
        }
      }
    } finally {
      setLoading(false);
    }
  }, [selectedBranchId]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const priceLookup = useMemo(() => {
    const map = new Map<string, RawBranchPrice>();
    for (const bp of branchPrices) {
      map.set(`${bp.item_id}::${bp.variant_id ?? "NONE"}`, bp);
    }
    return map;
  }, [branchPrices]);

  const variantsByItem = useMemo(() => {
    const map = new Map<string, Variant[]>();
    for (const v of variants) {
      const arr = map.get(v.item_id) ?? [];
      arr.push(v);
      map.set(v.item_id, arr);
    }
    return map;
  }, [variants]);

  const saveBranchRow = async (params: {
    item_id: string;
    variant_id: string | null;
    price: number;
    is_available: boolean;
    is_visible: boolean;
  }) => {
    const res = await fetch("/api/admin/catalog", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "upsert_branch_price",
        branch_id: selectedBranchId,
        ...params,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setBranchPrices((prev) => {
        const key = `${params.item_id}::${params.variant_id ?? "NONE"}`;
        const filtered = prev.filter(
          (p) => `${p.item_id}::${p.variant_id ?? "NONE"}` !== key
        );
        return [...filtered, data.branchPrice];
      });
    }
  };

  const updateUrduName = async (itemId: string, name_ur: string) => {
    const res = await fetch("/api/admin/catalog", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_master_item",
        item_id: itemId,
        name_ur: name_ur.trim() || null,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setItems((prev) => prev.map((it) => (it.id === itemId ? data.item : it)));
    }
  };

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/catalog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "item",
        category_id: newItem.category_id,
        name_en: newItem.name_en,
        name_ur: newItem.name_ur || null,
        slug:
          newItem.slug ||
          newItem.name_en.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        description_en: newItem.description_en || null,
        default_price: Number(newItem.default_price),
        target_branch_ids: newItem.branchOnly ? [selectedBranchId] : undefined,
      }),
    });
    if (res.ok) {
      setNewItemOpen(false);
      await loadCatalog();
    } else {
      const d = await res.json();
      alert(d.error || "Failed to add item");
    }
  };

  const catNameMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name_en])),
    [categories]
  );

  const filteredItems = items.filter((it) => {
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      if (!it.name_en.toLowerCase().includes(q)) return false;
    }
    if (reviewOnly) {
      const itemVars = variantsByItem.get(it.id) ?? [];
      const rowNeedsReview =
        it.needs_review ||
        (it.has_variants
          ? itemVars.some((v) => priceLookup.get(`${it.id}::${v.id}`)?.needs_review)
          : priceLookup.get(`${it.id}::NONE`)?.needs_review);
      if (!rowNeedsReview) return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold uppercase text-[var(--sbf-ink)]">
            Menu &amp; Per-Branch Prices
          </h2>
          <p className="text-xs text-[var(--sbf-ink-muted)]">
            Edit prices, mark items Sold Out, or hide items per branch without affecting other branches.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {admin.role === "super_admin" && (
            <select
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(e.target.value)}
              className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-white px-3 text-xs font-bold"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name_en}
                </option>
              ))}
            </select>
          )}
          {admin.role === "super_admin" && (
            <button
              type="button"
              onClick={() => setNewItemOpen(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--sbf-crimson)] px-4 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              <span>Add Menu Item</span>
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sbf-ink-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter menu items…"
            className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-white pl-9 pr-3 text-xs"
          />
        </div>
        <label className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900">
          <input
            type="checkbox"
            checked={reviewOnly}
            onChange={(e) => setReviewOnly(e.target.checked)}
          />
          <span>Needs Review Only</span>
        </label>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-[var(--radius-md)] bg-white border border-[var(--sbf-border)]" />
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const itemVariants = variantsByItem.get(item.id) ?? [];
            const rows = item.has_variants
              ? itemVariants.map((v) => ({
                  variantId: v.id,
                  label: v.name_en,
                  bp: priceLookup.get(`${item.id}::${v.id}`),
                }))
              : [
                  {
                    variantId: null,
                    label: "Standard",
                    bp: priceLookup.get(`${item.id}::NONE`),
                  },
                ];

            return (
              <div
                key={item.id}
                className="rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-white p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--sbf-border)] pb-2.5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[var(--sbf-ink)]">
                        {item.name_en}
                      </span>
                      <span className="rounded-full bg-[var(--sbf-surface-muted)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--sbf-ink-muted)]">
                        {catNameMap.get(item.category_id)}
                      </span>
                      {item.needs_review && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                          <AlertTriangle className="h-3 w-3" />
                          Needs Review
                        </span>
                      )}
                    </div>
                    {item.needs_review_note && (
                      <p className="mt-1 text-xs text-amber-800">{item.needs_review_note}</p>
                    )}
                  </div>

                  {admin.role === "super_admin" && (
                    <input
                      type="text"
                      dir="rtl"
                      defaultValue={item.name_ur ?? ""}
                      placeholder="اردو نام (اختیاری)"
                      onBlur={(e) => {
                        if (e.target.value !== (item.name_ur ?? "")) {
                          void updateUrduName(item.id, e.target.value);
                        }
                      }}
                      className="h-8 w-44 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-2.5 text-xs"
                    />
                  )}
                </div>

                <div className="mt-3 space-y-2">
                  {rows.map((r) => (
                    <PriceRowEditor
                      key={r.variantId ?? "base"}
                      label={r.label}
                      initialPrice={r.bp?.price ?? 0}
                      initialAvailable={r.bp?.is_available ?? false}
                      initialVisible={r.bp?.is_visible ?? false}
                      needsReview={r.bp?.needs_review ?? false}
                      onSave={(vals) =>
                        saveBranchRow({
                          item_id: item.id,
                          variant_id: r.variantId,
                          ...vals,
                        })
                      }
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {newItemOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleCreateItem}
            className="w-full max-w-md space-y-3 rounded-[var(--radius-lg)] bg-white p-5 shadow-xl"
          >
            <h3 className="font-display text-2xl font-bold uppercase">Add Menu Item</h3>
            <div>
              <label className="mb-1 block text-xs font-bold">Category</label>
              <select
                value={newItem.category_id}
                onChange={(e) =>
                  setNewItem({ ...newItem, category_id: e.target.value })
                }
                className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-xs"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name_en}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Item Name (EN) *</label>
              <input
                required
                value={newItem.name_en}
                onChange={(e) => setNewItem({ ...newItem, name_en: e.target.value })}
                className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Item Name (UR)</label>
              <input
                dir="rtl"
                value={newItem.name_ur}
                onChange={(e) => setNewItem({ ...newItem, name_ur: e.target.value })}
                className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Default Price (PKR)</label>
              <input
                type="number"
                min="0"
                required
                value={newItem.default_price}
                onChange={(e) =>
                  setNewItem({ ...newItem, default_price: Number(e.target.value) })
                }
                className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-sm"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={newItem.branchOnly}
                onChange={(e) =>
                  setNewItem({ ...newItem, branchOnly: e.target.checked })
                }
              />
              Visible only at selected branch
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNewItemOpen(false)}
                className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-4 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 rounded-[var(--radius-sm)] bg-[var(--sbf-crimson)] px-4 text-xs font-bold text-white"
              >
                Create Item
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function PriceRowEditor({
  label,
  initialPrice,
  initialAvailable,
  initialVisible,
  needsReview,
  onSave,
}: {
  label: string;
  initialPrice: number;
  initialAvailable: boolean;
  initialVisible: boolean;
  needsReview: boolean;
  onSave: (vals: {
    price: number;
    is_available: boolean;
    is_visible: boolean;
  }) => Promise<void>;
}) {
  const [price, setPrice] = useState(initialPrice);
  const [available, setAvailable] = useState(initialAvailable);
  const [visible, setVisible] = useState(initialVisible);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setPrice(initialPrice);
    setAvailable(initialAvailable);
    setVisible(initialVisible);
  }, [initialPrice, initialAvailable, initialVisible]);

  const handleSave = async () => {
    await onSave({ price, is_available: available, is_visible: visible });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] bg-[var(--sbf-bg)] px-3 py-2 text-xs">
      <div className="flex items-center gap-2">
        <span className="font-semibold text-[var(--sbf-ink)]">{label}</span>
        {needsReview && (
          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
            Review
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1">
          <span className="text-[var(--sbf-ink-muted)]">Rs.</span>
          <input
            type="number"
            min="0"
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            className="h-8 w-20 rounded border border-[var(--sbf-border)] bg-white px-2 text-xs font-bold tabular-nums"
          />
        </div>

        <label className="inline-flex items-center gap-1 font-semibold">
          <input
            type="checkbox"
            checked={available}
            onChange={(e) => setAvailable(e.target.checked)}
          />
          <span>In Stock</span>
        </label>

        <label className="inline-flex items-center gap-1 font-semibold">
          <input
            type="checkbox"
            checked={visible}
            onChange={(e) => setVisible(e.target.checked)}
          />
          <span>Visible</span>
        </label>

        <button
          type="button"
          onClick={() => void handleSave()}
          className="inline-flex h-8 items-center gap-1 rounded bg-[var(--sbf-ink)] px-3 text-xs font-bold text-white hover:bg-black"
        >
          {saved ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : null}
          <span>{saved ? "Saved" : "Save"}</span>
        </button>
      </div>
    </div>
  );
}
