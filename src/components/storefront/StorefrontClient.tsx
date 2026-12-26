"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Search,
  ShoppingBag,
  Phone,
  Clock,
  Globe,
  Navigation,
  X,
  Plus,
  Store,
  PackageCheck,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import { formatPkr, pickLocalized } from "@/lib/i18n/dictionaries";
import { resolveCategoryBannerImage } from "@/lib/menu/images";
import { DishVisual } from "./DishVisual";
import { BranchSelectorModal } from "./BranchSelectorModal";
import { ItemCustomizeModal } from "./ItemCustomizeModal";
import { CartCheckoutDrawer } from "./CartCheckoutDrawer";
import type {
  Branch,
  BranchMenuPayload,
  CartItem,
  DealView,
  MenuItemView,
  OrderType,
} from "@/types/database";

interface StorefrontClientProps {
  initialMenu: BranchMenuPayload;
  initialBranchSlug?: string;
  isPreviewMode?: boolean;
}

const SESSION_BRANCH_KEY = "sbf_branch_slug";
const CART_STORAGE_KEY = "sbf_cart_v1";

function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  if (!Number.isFinite(h)) return hhmm.slice(0, 5);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr || "00"} ${period}`;
}

export function StorefrontClient({
  initialMenu,
  initialBranchSlug,
  isPreviewMode = false,
}: StorefrontClientProps) {
  const { lang, toggleLang, t } = useLanguage();

  const [menu, setMenu] = useState<BranchMenuPayload>(initialMenu);
  const [loadingBranch, setLoadingBranch] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [outsideRadius, setOutsideRadius] = useState<{
    isOutside: boolean;
    distanceKm: number | null;
    nearestBranch: Branch | null;
  }>({ isOutside: false, distanceKm: null, nearestBranch: null });

  const [customerCoords, setCustomerCoords] = useState<{
    lat: number | null;
    lng: number | null;
  }>({ lat: null, lng: null });

  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [orderType, setOrderType] = useState<OrderType>(
    initialMenu.branch.offers_delivery ? "delivery" : "pickup"
  );

  const [customizeItem, setCustomizeItem] = useState<{
    item: MenuItemView | null;
    deal: DealView | null;
    categorySlug?: string;
  }>({ item: null, deal: null });

  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeNavId, setActiveNavId] = useState<string>("deals");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const didAutoDetect = useRef(false);

  // Restore cart scoped to current branch from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.branchId === menu.branch.id && Array.isArray(parsed.items)) {
          setCart(parsed.items);
        }
      }
    } catch {
      // ignore
    }
  }, [menu.branch.id]);

  // Persist cart
  useEffect(() => {
    try {
      window.localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify({ branchId: menu.branch.id, items: cart })
      );
    } catch {
      // ignore
    }
  }, [cart, menu.branch.id]);

  // Automatic location detection (Browser GPS -> IP fallback -> session memory)
  useEffect(() => {
    if (didAutoDetect.current) return;
    didAutoDetect.current = true;

    const savedSlug =
      initialBranchSlug ||
      (typeof window !== "undefined"
        ? window.sessionStorage.getItem(SESSION_BRANCH_KEY)
        : null);

    if (savedSlug) {
      if (savedSlug !== menu.branch.slug) {
        void switchBranchBySlug(savedSlug, false);
      }
      return;
    }

    let cancelled = false;
    setDetecting(true);

    const runDetection = async (lat: number | null, lng: number | null) => {
      try {
        const res = await fetch("/api/branches/detect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lat, lng }),
        });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (cancelled || !data.menu) return;

        setMenu(data.menu);
        window.sessionStorage.setItem(SESSION_BRANCH_KEY, data.menu.branch.slug);

        if (data.detection && data.detection.withinDeliveryRadius === false) {
          setOutsideRadius({
            isOutside: true,
            distanceKm: data.detection.distanceKm,
            nearestBranch: data.detection.nearestBranchForPickup,
          });
        }
      } catch {
        // Keep initial SSR branch cleanly
      } finally {
        if (!cancelled) setDetecting(false);
      }
    };

    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (cancelled) return;
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setCustomerCoords({ lat, lng });
          void runDetection(lat, lng);
        },
        () => {
          if (cancelled) return;
          void runDetection(null, null);
        },
        { enableHighAccuracy: false, timeout: 4500, maximumAge: 300000 }
      );
    } else {
      void runDetection(null, null);
    }

    return () => {
      cancelled = true;
    };
  }, [initialBranchSlug, menu.branch.slug]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const switchBranchBySlug = async (slug: string, clearCartIfChanged = true) => {
    setLoadingBranch(true);
    try {
      const res = await fetch(`/api/branches/${encodeURIComponent(slug)}/menu`);
      if (!res.ok) return;
      const nextMenu = (await res.json()) as BranchMenuPayload;
      if (clearCartIfChanged && nextMenu.branch.id !== menu.branch.id) {
        setCart([]);
      }
      setMenu(nextMenu);
      setOrderType(nextMenu.branch.offers_delivery ? "delivery" : "pickup");
      setOutsideRadius({ isOutside: false, distanceKm: null, nearestBranch: null });
      window.sessionStorage.setItem(SESSION_BRANCH_KEY, nextMenu.branch.slug);
    } finally {
      setLoadingBranch(false);
    }
  };

  const handleAddToCart = (newItem: CartItem) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex((i) => i.cartKey === newItem.cartKey);
      if (existingIdx > -1) {
        const next = [...prev];
        next[existingIdx] = {
          ...next[existingIdx],
          quantity: Math.min(50, next[existingIdx].quantity + newItem.quantity),
        };
        return next;
      }
      return [...prev, newItem];
    });
    showToast(`${pickLocalized(lang, newItem.title_en, newItem.title_ur)} +${newItem.quantity}`);
  };

  const handleQuickAddItem = (item: MenuItemView) => {
    if (item.has_variants) {
      setCustomizeItem({
        item,
        deal: null,
        categorySlug: menu.categories.find((c) => c.id === item.category_id)?.slug,
      });
      return;
    }
    if (!item.is_available || item.single_price === null) return;
    handleAddToCart({
      cartKey: `item:${item.id}:base::`,
      kind: "item",
      itemId: item.id,
      title_en: item.name_en,
      title_ur: item.name_ur,
      unitPrice: item.single_price,
      addons: [],
      quantity: 1,
    });
  };

  const handleQuickAddDeal = (deal: DealView) => {
    if (!deal.is_available) return;
    handleAddToCart({
      cartKey: `deal:${deal.id}::`,
      kind: "deal",
      dealId: deal.id,
      title_en: deal.name_en,
      title_ur: deal.name_ur,
      variant_en: deal.description_en,
      variant_ur: deal.description_ur,
      unitPrice: deal.price,
      addons: [],
      quantity: 1,
    });
  };

  const updateCartQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.cartKey === cartKey ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const removeCartItem = (cartKey: string) => {
    setCart((prev) => prev.filter((c) => c.cartKey !== cartKey));
  };

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredDeals = useMemo(() => {
    if (!normalizedSearch) return menu.deals;
    return menu.deals.filter(
      (d) =>
        d.name_en.toLowerCase().includes(normalizedSearch) ||
        d.description_en.toLowerCase().includes(normalizedSearch) ||
        (d.name_ur && d.name_ur.includes(normalizedSearch))
    );
  }, [menu.deals, normalizedSearch]);

  const itemsByCategory = useMemo(() => {
    const map = new Map<string, MenuItemView[]>();
    for (const item of menu.items) {
      if (normalizedSearch) {
        const hay = `${item.name_en} ${item.description_en ?? ""} ${item.name_ur ?? ""}`.toLowerCase();
        if (!hay.includes(normalizedSearch)) continue;
      }
      const list = map.get(item.category_id) ?? [];
      list.push(item);
      map.set(item.category_id, list);
    }
    return map;
  }, [menu.items, normalizedSearch]);

  const visibleCategories = useMemo(
    () =>
      menu.categories.filter((c) => (itemsByCategory.get(c.id)?.length ?? 0) > 0),
    [menu.categories, itemsByCategory]
  );

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = cart.reduce((sum, i) => {
    const addonsSum = i.addons.reduce((a, b) => a + b.price, 0);
    return sum + (i.unitPrice + addonsSum) * i.quantity;
  }, 0);

  const scrollToSection = (id: string) => {
    setActiveNavId(id);
    const el = document.getElementById(`section-${id}`);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 124;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  const branch = menu.branch;
  const whatsappClean = branch.whatsapp_phone.replace(/\D/g, "");
  const whatsappUrl = `https://wa.me/${
    whatsappClean.startsWith("0") ? `92${whatsappClean.slice(1)}` : whatsappClean
  }`;

  return (
    <div className="min-h-screen pb-28">
      {/* Top Unobtrusive Branch Bar & Language Toggle */}
      <header className="sticky top-0 z-40 border-b border-[var(--sbf-border)] bg-[var(--sbf-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/" className="flex shrink-0 items-center gap-2.5">
              <Image
                src="/images/menu/chef-emblem.jpg"
                alt="Sultan Bahoo Foods Chef Emblem"
                width={42}
                height={42}
                priority
                className="h-10 w-10 rounded-full border-2 border-[var(--sbf-crimson)] object-cover shadow-xs"
              />
              <div className="hidden sm:block">
                <span className="font-display block text-xl font-extrabold uppercase tracking-wide text-[var(--sbf-crimson)]">
                  {t.brandName}
                </span>
              </div>
            </Link>

            <div className="flex min-w-0 items-center gap-1.5 rounded-full border border-[var(--sbf-border)] bg-[var(--sbf-bg)] px-3 py-1.5 text-xs sm:text-sm">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--sbf-crimson)]" />
              <span className="hidden text-[var(--sbf-ink-muted)] md:inline">
                {t.orderingFrom}:
              </span>
              <span className="truncate font-bold text-[var(--sbf-ink)]">
                {detecting
                  ? t.detectingLocation
                  : pickLocalized(lang, branch.name_en, branch.name_ur)}
              </span>
              <span className="text-[var(--sbf-ink-muted)]">·</span>
              <button
                type="button"
                onClick={() => setBranchModalOpen(true)}
                className="shrink-0 font-bold text-[var(--sbf-crimson)] underline-offset-2 hover:underline"
              >
                {t.changeBranch}
              </button>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/track"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--sbf-border)] bg-[var(--sbf-bg)] px-3 text-xs font-bold text-[var(--sbf-ink)] transition hover:border-[var(--sbf-crimson)] sm:text-sm"
            >
              <PackageCheck className="h-4 w-4 text-[var(--sbf-crimson)]" />
              <span className="hidden sm:inline">{t.trackOrderNav}</span>
            </Link>

            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--sbf-border)] bg-[var(--sbf-bg)] px-3 text-xs font-bold text-[var(--sbf-ink)] transition hover:border-[var(--sbf-crimson)] sm:text-sm"
              aria-label="Switch language"
            >
              <Globe className="h-4 w-4 text-[var(--sbf-crimson)]" />
              <span>{lang === "en" ? "اردو" : "English"}</span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative hidden h-10 items-center gap-2 rounded-full bg-[var(--sbf-crimson)] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[var(--sbf-crimson-hover)] sm:inline-flex"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="tabular-nums">
                {cartCount > 0 ? `${cartCount} · ${formatPkr(cartSubtotal)}` : t.viewCart}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Preview Mode Notice (only if Supabase keys are not yet configured) */}
      {isPreviewMode && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-1.5 text-center text-xs font-medium text-amber-900">
          Menu Preview Mode — connect Supabase in <code>.env.local</code> for live orders &amp; admin persistence.
        </div>
      )}

      {/* Out of Delivery Radius Friendly Banner */}
      {outsideRadius.isOutside && (
        <div className="border-b border-amber-300 bg-[#fef8e6] px-4 py-3">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-sm text-[var(--sbf-ink)]">
              <Navigation className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sbf-crimson)]" />
              <div>
                <p className="font-bold">
                  {t.outsideRadiusTitle}
                  {outsideRadius.distanceKm !== null && ` (${outsideRadius.distanceKm} km)`}
                </p>
                <p className="text-xs text-[var(--sbf-ink-muted)]">
                  {t.outsideRadiusBody}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setOrderType("pickup");
                setOutsideRadius((prev) => ({ ...prev, isOutside: false }));
                setCartOpen(true);
              }}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--sbf-crimson)] px-4 text-xs font-bold text-white hover:bg-[var(--sbf-crimson-hover)]"
            >
              <Store className="h-4 w-4" />
              <span>{t.switchToPickup}</span>
            </button>
          </div>
        </div>
      )}

      {/* SBF Flyer-Inspired Upper Hero: Full-Bleed Crimson Brand Panel + Forward-Slash Gold Seam + Hero Food Collage */}
      <section className="relative overflow-hidden bg-[var(--sbf-crimson)] text-white">
        {/* Full-bleed right-side food collage on desktop */}
        <div className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:end-0 lg:w-[47%]">
          <Image
            src="/images/menu/hero-collage.jpg"
            alt="Sultan Bahoo Foods Pizza, Zinger Burger and Shawarma"
            fill
            priority
            sizes="48vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />
        </div>

        {/* Crisp "/" forward-slash seam shifted right of center (58% top -> 53% bottom) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none hidden lg:block absolute inset-0 z-[5] h-full w-full rtl:-scale-x-100"
        >
          <polygon points="0,0 58,0 53,100 0,100" fill="#9b332e" />
          <line
            x1="58"
            y1="0"
            x2="53"
            y2="100"
            stroke="#f7cb26"
            strokeWidth="6"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 lg:grid-cols-12">
          {/* Left Crimson Brand Panel */}
          <div className="flex flex-col justify-between px-4 py-6 sm:px-6 sm:py-7 lg:col-span-6 lg:pe-8">
            <div>
              {/* Top Row: Chef Emblem + Timing Badge */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-white p-1.5 shadow-md">
                    <Image
                      src="/images/menu/chef-emblem.jpg"
                      alt="Sultan Bahoo Foods Chef Emblem"
                      width={64}
                      height={64}
                      priority
                      className="h-14 w-14 rounded-lg object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--sbf-gold)]">
                      {branch.complaint_phone
                        ? `${t.complaintsLabel}: ${branch.complaint_phone}`
                        : "Lahore, Pakistan"}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-bold text-white tabular-nums">
                      <Clock className="h-4 w-4 text-[var(--sbf-gold)]" />
                      <span>
                        {t.timingsLabel}: {formatTime12h(branch.opening_time)} –{" "}
                        {formatTime12h(branch.closing_time)}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Bold Condensed SULTAN BAHOO FOODS Wordmark */}
              <h1 className="font-display mt-4 text-4xl font-extrabold uppercase leading-none tracking-wide text-white sm:text-5xl">
                {pickLocalized(lang, branch.name_en, branch.name_ur)}
              </h1>
              <p className="mt-1.5 text-sm font-bold uppercase tracking-wider text-[var(--sbf-gold)] sm:text-base">
                {pickLocalized(lang, branch.tagline_en, branch.tagline_ur) || t.brandTagline}
              </p>
            </div>

            {/* Curved Yellow Delivery Arch (signature flyer footer inside cover) */}
            <div className="mt-5 rounded-2xl bg-[var(--sbf-gold)] px-4 py-3.5 text-[var(--sbf-ink)] shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-display text-xl font-extrabold uppercase tracking-wide leading-tight">
                    {branch.delivery_fee === 0
                      ? `${t.freeDelivery} ${t.orderTypeDelivery}`
                      : `${t.orderTypeDelivery}: ${formatPkr(branch.delivery_fee)}`}
                    <span className="ms-2 text-base font-bold tabular-nums">
                      ({t.minOrderNotice}: {formatPkr(branch.minimum_order)})
                    </span>
                  </p>
                  <p className="mt-1 flex items-start gap-1.5 text-xs font-semibold text-[var(--sbf-ink)]/85">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--sbf-crimson)]" />
                    <span>{pickLocalized(lang, branch.address_en, branch.address_ur)}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={`tel:${branch.phone}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--sbf-ink)] px-3.5 text-xs font-bold text-white hover:bg-black"
                  >
                    <Phone className="h-3.5 w-3.5 text-[var(--sbf-gold)]" />
                    <span className="tabular-nums" dir="ltr">
                      {branch.phone}
                    </span>
                  </a>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--sbf-whatsapp)] px-3.5 text-xs font-bold text-white shadow-xs hover:brightness-110"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>{t.whatsappBranch}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile/Tablet Food Collage + Desktop Overlay Badge */}
          <div className="relative min-h-[240px] border-t-4 border-[var(--sbf-gold)] sm:min-h-[300px] lg:col-span-6 lg:min-h-full lg:border-t-0">
            <Image
              src="/images/menu/hero-collage.jpg"
              alt="Sultan Bahoo Foods Pizza, Zinger Burger and Shawarma"
              fill
              priority
              sizes="100vw"
              className="object-cover object-center lg:hidden"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent lg:hidden" />
            <div className="absolute bottom-3 end-3 rounded-full bg-black/80 px-3.5 py-1.5 text-xs font-bold text-[var(--sbf-gold)] shadow-sm backdrop-blur-xs">
              Birthday Deal Available On Your Choice
            </div>
          </div>
        </div>
      </section>

      {/* Search + Sticky Category Nav */}
      <div className="sticky top-[57px] z-30 border-b border-[var(--sbf-border)] bg-[var(--sbf-bg)]/95 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sbf-ink-muted)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="h-11 w-full rounded-full border border-[var(--sbf-border)] bg-[var(--sbf-surface)] ps-10 pe-9 text-sm text-[var(--sbf-ink)] placeholder:text-[var(--sbf-ink-muted)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-[var(--sbf-ink-muted)] hover:text-[var(--sbf-ink)]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <nav
              aria-label="Menu categories"
              className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5"
            >
              {filteredDeals.length > 0 && (
                <button
                  type="button"
                  onClick={() => scrollToSection("deals")}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                    activeNavId === "deals"
                      ? "bg-[var(--sbf-crimson)] text-white"
                      : "border border-[var(--sbf-border)] bg-[var(--sbf-surface)] text-[var(--sbf-ink)] hover:border-[var(--sbf-crimson)]"
                  }`}
                >
                  {t.dealsTitle}
                </button>
              )}
              {visibleCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => scrollToSection(cat.slug)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                    activeNavId === cat.slug
                      ? "bg-[var(--sbf-crimson)] text-white"
                      : "border border-[var(--sbf-border)] bg-[var(--sbf-surface)] text-[var(--sbf-ink)] hover:border-[var(--sbf-crimson)]"
                  }`}
                >
                  {pickLocalized(lang, cat.name_en, cat.name_ur)}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl space-y-12 px-4 py-7 sm:px-6">
        {loadingBranch ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-52 animate-pulse rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-[var(--sbf-surface)]"
              />
            ))}
          </div>
        ) : filteredDeals.length === 0 && visibleCategories.length === 0 ? (
          <div className="rounded-[var(--radius-lg)] border border-[var(--sbf-border)] bg-[var(--sbf-surface)] p-10 text-center">
            <p className="text-base font-semibold text-[var(--sbf-ink)]">
              {t.noSearchResults}
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="mt-4 rounded-full bg-[var(--sbf-crimson)] px-5 py-2.5 text-sm font-bold text-white"
            >
              {t.clearSearch}
            </button>
          </div>
        ) : (
          <>
            {/* PROMINENT DEALS SECTION (Flyer-style cards with real photos + curved crimson price arc) */}
            {filteredDeals.length > 0 && (
              <section id="section-deals" aria-labelledby="heading-deals">
                {/* SBF Crimson Ribbon + Yellow Bar Header */}
                <div className="relative flex flex-wrap items-center justify-between gap-3 border-b-4 border-[var(--sbf-gold)] pb-2.5">
                  <div className="flex items-center gap-3">
                    <div className="inline-flex items-center gap-2 rounded-t-xl rounded-br-xl bg-[var(--sbf-crimson)] px-5 py-2 text-white shadow-xs">
                      <Sparkles className="h-5 w-5 text-[var(--sbf-gold)]" />
                      <h2
                        id="heading-deals"
                        className="font-display text-2xl font-extrabold uppercase tracking-wide sm:text-3xl"
                      >
                        {t.dealsTitle}
                      </h2>
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-[var(--sbf-ink-muted)] sm:text-sm">
                    {t.dealsSubtitle}
                  </p>
                </div>

                {/* Printed Menu Policy Strip */}
                <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-[var(--sbf-ink-muted)]">
                  <span className="rounded-full border border-[var(--sbf-border)] bg-[var(--sbf-surface)] px-3 py-1">
                    {t.dealPolicyRegular}
                  </span>
                  <span className="rounded-full border border-[var(--sbf-border)] bg-[var(--sbf-surface)] px-3 py-1">
                    {t.dealPolicySpecial}
                  </span>
                  <span className="rounded-full border border-[var(--sbf-border)] bg-[var(--sbf-surface)] px-3 py-1">
                    {t.dealPolicyDrink}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {filteredDeals.map((deal) => (
                    <article
                      key={deal.id}
                      className={`group flex flex-col justify-between overflow-hidden rounded-[var(--radius-md)] border bg-[var(--sbf-surface)] shadow-xs transition hover:-translate-y-0.5 hover:border-[var(--sbf-crimson)] hover:shadow-md ${
                        deal.is_featured
                          ? "border-[var(--sbf-gold-deep)] ring-1 ring-[var(--sbf-gold)]/50"
                          : "border-[var(--sbf-border)]"
                      }`}
                    >
                      {/* Top Deal Title & Contents (mirrors printed flyer box) */}
                      <div className="p-3.5 pb-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-2xl font-extrabold uppercase tracking-wide text-[var(--sbf-crimson)]">
                            {pickLocalized(lang, deal.name_en, deal.name_ur)}
                          </h3>
                          <button
                            type="button"
                            onClick={() => setCustomizeItem({ item: null, deal })}
                            className="text-[11px] font-bold text-[var(--sbf-ink-muted)] underline-offset-2 hover:text-[var(--sbf-crimson)] hover:underline"
                          >
                            + Dips
                          </button>
                        </div>
                        <p className="mt-1 min-h-[38px] text-xs font-medium leading-snug text-[var(--sbf-ink)]">
                          {pickLocalized(lang, deal.description_en, deal.description_ur)}
                        </p>
                      </div>

                      {/* Real Food Photograph */}
                      <div className="px-3.5 pb-2">
                        <DishVisual
                          imageUrl={deal.image_url}
                          slug={deal.slug}
                          alt={pickLocalized(lang, deal.name_en, deal.name_ur)}
                          isDeal
                          className="h-36 w-full"
                          sizes="(max-width: 640px) 100vw, 280px"
                        />
                      </div>

                      {/* Signature Curved Crimson Price Arc + Quick Add */}
                      <div className="mt-auto flex items-center justify-between gap-2 bg-[var(--sbf-crimson)] px-3.5 py-2.5 text-white">
                        <span className="font-display text-2xl font-extrabold tabular-nums text-[var(--sbf-gold)]">
                          {formatPkr(deal.price)}
                        </span>
                        <button
                          type="button"
                          disabled={!deal.is_available}
                          onClick={() => handleQuickAddDeal(deal)}
                          className="inline-flex h-9 items-center gap-1 rounded-full bg-[var(--sbf-gold)] px-3.5 text-xs font-extrabold uppercase text-[var(--sbf-ink)] shadow-xs transition hover:brightness-105 disabled:cursor-not-allowed disabled:bg-stone-300"
                        >
                          {deal.is_available ? (
                            <>
                              <Plus className="h-3.5 w-3.5" />
                              <span>{t.addToCart}</span>
                            </>
                          ) : (
                            <span>{t.soldOut}</span>
                          )}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* MENU CATEGORIES (Ribbon headers + photo-led menu cards) */}
            {visibleCategories.map((category) => {
              const catItems = itemsByCategory.get(category.id) ?? [];
              const catBannerImg = resolveCategoryBannerImage(category.slug);
              const isBurgerGrid = category.slug === "burgers";

              return (
                <section
                  key={category.id}
                  id={`section-${category.slug}`}
                  aria-labelledby={`heading-${category.slug}`}
                >
                  {/* Signature Crimson Ribbon Header + Yellow Accent Bar + Round Food Photos */}
                  <div className="relative flex flex-wrap items-center justify-between gap-3 border-b-4 border-[var(--sbf-gold)] pb-2.5">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[var(--sbf-gold)] bg-white shadow-xs">
                        <Image
                          src={catBannerImg}
                          alt={pickLocalized(lang, category.name_en, category.name_ur)}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="rounded-t-xl rounded-br-xl bg-[var(--sbf-crimson)] px-5 py-1.5 text-white shadow-xs">
                        <h2
                          id={`heading-${category.slug}`}
                          className="font-display text-2xl font-extrabold uppercase tracking-wide sm:text-3xl"
                        >
                          {pickLocalized(lang, category.name_en, category.name_ur)}
                        </h2>
                      </div>
                    </div>

                    {(category.subtitle_en || category.subtitle_ur) && (
                      <span className="rounded-full bg-[var(--sbf-gold)] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wide text-[var(--sbf-ink)] shadow-2xs">
                        {pickLocalized(lang, category.subtitle_en, category.subtitle_ur)}
                      </span>
                    )}
                  </div>

                  {/* Burger Special uses the flyer's visual photo-card grid with red/gold price pill */}
                  {isBurgerGrid ? (
                    <div className="mt-4 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
                      {catItems.map((item) => {
                        const price = item.single_price ?? 0;
                        return (
                          <article
                            key={item.id}
                            className={`group flex flex-col justify-between overflow-hidden rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-[var(--sbf-surface)] p-3 text-center shadow-xs transition hover:-translate-y-0.5 hover:border-[var(--sbf-crimson)] hover:shadow-md ${
                              !item.is_available ? "opacity-60" : ""
                            }`}
                          >
                            <div>
                              <div className="mx-auto inline-block rounded-md bg-[var(--sbf-crimson)] px-3 py-0.5 text-xs font-extrabold tabular-nums text-[var(--sbf-gold)] shadow-2xs">
                                {formatPkr(price)}/-
                              </div>
                              <div className="mt-2">
                                <DishVisual
                                  imageUrl={item.image_url}
                                  slug={item.slug}
                                  categorySlug={category.slug}
                                  alt={pickLocalized(lang, item.name_en, item.name_ur)}
                                  className="mx-auto h-32 w-full"
                                  sizes="(max-width: 640px) 50vw, 240px"
                                />
                              </div>
                              <h3 className="mt-2.5 text-sm font-bold leading-snug text-[var(--sbf-ink)] sm:text-base">
                                {pickLocalized(lang, item.name_en, item.name_ur)}
                              </h3>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-1.5 border-t border-[var(--sbf-border)] pt-2.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setCustomizeItem({
                                    item,
                                    deal: null,
                                    categorySlug: category.slug,
                                  })
                                }
                                className="text-[11px] font-semibold text-[var(--sbf-ink-muted)] hover:text-[var(--sbf-crimson)]"
                              >
                                + Dips
                              </button>
                              <button
                                type="button"
                                disabled={!item.is_available}
                                onClick={() => handleQuickAddItem(item)}
                                className="inline-flex h-9 items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--sbf-crimson)] px-3 text-xs font-bold text-white hover:bg-[var(--sbf-crimson-hover)] disabled:bg-stone-300 disabled:text-stone-600"
                              >
                                {item.is_available ? (
                                  <>
                                    <Plus className="h-3.5 w-3.5" />
                                    <span>{t.addToCart}</span>
                                  </>
                                ) : (
                                  <span>{t.soldOut}</span>
                                )}
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
                      {catItems.map((item) => {
                        const minPrice = item.has_variants
                          ? Math.min(...item.variants.map((v) => v.price))
                          : item.single_price ?? 0;

                        return (
                          <article
                            key={item.id}
                            className={`group flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-[var(--sbf-surface)] p-3.5 shadow-xs transition hover:border-[var(--sbf-crimson)] ${
                              !item.is_available ? "opacity-65" : ""
                            }`}
                          >
                            <div className="flex items-start gap-3.5">
                              <DishVisual
                                imageUrl={item.image_url}
                                slug={item.slug}
                                categorySlug={category.slug}
                                alt={pickLocalized(lang, item.name_en, item.name_ur)}
                                className="h-24 w-24 shrink-0"
                                sizes="110px"
                              />

                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                  <h3 className="text-base font-bold leading-snug text-[var(--sbf-ink)] sm:text-lg">
                                    {pickLocalized(lang, item.name_en, item.name_ur)}
                                  </h3>
                                  <span className="shrink-0 rounded-md bg-[var(--sbf-crimson-soft)] px-2 py-0.5 text-sm font-extrabold tabular-nums text-[var(--sbf-crimson)]">
                                    {item.has_variants
                                      ? `${t.startingFrom} ${formatPkr(minPrice)}`
                                      : formatPkr(minPrice)}
                                  </span>
                                </div>

                                {(item.description_en || item.description_ur) && (
                                  <p className="mt-1 text-xs leading-relaxed text-[var(--sbf-ink-muted)] sm:text-sm">
                                    {pickLocalized(lang, item.description_en, item.description_ur)}
                                  </p>
                                )}

                                {/* Direct 1-tap size pills */}
                                {item.has_variants && item.variants.length > 0 && (
                                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                                    {item.variants.map((variant) => (
                                      <button
                                        key={variant.id}
                                        type="button"
                                        disabled={!variant.is_available}
                                        onClick={() =>
                                          handleAddToCart({
                                            cartKey: `item:${item.id}:${variant.id}::`,
                                            kind: "item",
                                            itemId: item.id,
                                            variantId: variant.id,
                                            title_en: item.name_en,
                                            title_ur: item.name_ur,
                                            variant_en: variant.name_en,
                                            variant_ur: variant.name_ur,
                                            unitPrice: variant.price,
                                            addons: [],
                                            quantity: 1,
                                          })
                                        }
                                        className="inline-flex min-h-[36px] items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--sbf-ink)] transition hover:border-[var(--sbf-crimson)] hover:bg-[var(--sbf-crimson-soft)] disabled:cursor-not-allowed disabled:opacity-45"
                                      >
                                        <span>
                                          {variant.size_code ||
                                            pickLocalized(lang, variant.name_en, variant.name_ur)}
                                        </span>
                                        <span className="font-bold tabular-nums text-[var(--sbf-crimson)]">
                                          {variant.is_available ? variant.price : t.soldOut}
                                        </span>
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--sbf-border)] pt-2.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setCustomizeItem({
                                    item,
                                    deal: null,
                                    categorySlug: category.slug,
                                  })
                                }
                                className="text-xs font-semibold text-[var(--sbf-ink-muted)] underline-offset-2 hover:text-[var(--sbf-ink)] hover:underline"
                              >
                                {item.allow_addons ? t.optionalAddons : t.specialInstructions}
                              </button>

                              <button
                                type="button"
                                disabled={!item.is_available}
                                onClick={() => handleQuickAddItem(item)}
                                className="inline-flex h-10 min-w-[96px] items-center justify-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--sbf-crimson)] px-4 text-sm font-bold text-white transition hover:bg-[var(--sbf-crimson-hover)] disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
                              >
                                {!item.is_available ? (
                                  <span>{t.soldOut}</span>
                                ) : item.has_variants ? (
                                  <span>{t.customize}</span>
                                ) : (
                                  <>
                                    <Plus className="h-4 w-4" />
                                    <span>{t.addToCart}</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--sbf-border)] bg-[var(--sbf-surface)] py-8 text-sm text-[var(--sbf-ink-muted)]">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <p className="font-display text-xl font-bold uppercase text-[var(--sbf-crimson)]">
              {t.brandName}
            </p>
            <p className="mt-0.5 text-xs">
              {pickLocalized(lang, branch.address_en, branch.address_ur)}
              {branch.complaint_phone && (
                <>
                  {" "}
                  · {t.complaintsLabel}:{" "}
                  <span className="tabular-nums" dir="ltr">
                    {branch.complaint_phone}
                  </span>
                </>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <Link href="/track" className="hover:text-[var(--sbf-crimson)]">
              {t.trackOrderNav}
            </Link>
            <Link href="/admin" className="hover:text-[var(--sbf-crimson)]">
              {t.adminLoginLink}
            </Link>
          </div>
        </div>
      </footer>

      {/* Added-to-cart feedback pill */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 start-1/2 z-40 -translate-x-1/2 rounded-full bg-[var(--sbf-ink)] px-5 py-2.5 text-sm font-bold text-white shadow-lg"
        >
          {toastMsg}
        </div>
      )}

      {/* Sticky Thumb-Friendly Cart Bar */}
      {cartCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--sbf-border)] bg-[var(--sbf-surface)]/95 p-3 backdrop-blur-md sm:p-4">
          <div className="mx-auto max-w-3xl">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="flex h-13 w-full items-center justify-between rounded-[var(--radius-md)] bg-[var(--sbf-crimson)] px-5 text-white shadow-lg transition hover:bg-[var(--sbf-crimson-hover)]"
            >
              <span className="flex items-center gap-2.5 font-bold">
                <span className="flex h-7 min-w-[28px] items-center justify-center rounded-full bg-[var(--sbf-gold)] px-2 text-xs font-extrabold tabular-nums text-[var(--sbf-ink)]">
                  {cartCount}
                </span>
                <span>{t.viewCart}</span>
              </span>
              <span className="text-base font-extrabold tabular-nums">
                {formatPkr(cartSubtotal)}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Modals & Drawers */}
      <BranchSelectorModal
        open={branchModalOpen}
        branches={menu.allBranches}
        currentBranchId={branch.id}
        onSelect={(b) => {
          setBranchModalOpen(false);
          void switchBranchBySlug(b.slug, true);
        }}
        onClose={() => setBranchModalOpen(false)}
      />

      <ItemCustomizeModal
        item={customizeItem.item}
        deal={customizeItem.deal}
        categorySlug={customizeItem.categorySlug}
        addons={menu.addons}
        onAdd={handleAddToCart}
        onClose={() => setCustomizeItem({ item: null, deal: null })}
      />

      <CartCheckoutDrawer
        open={cartOpen}
        branch={branch}
        cart={cart}
        orderType={orderType}
        customerCoords={customerCoords}
        onOrderTypeChange={setOrderType}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onClearCart={() => setCart([])}
        onClose={() => setCartOpen(false)}
      />
    </div>
  );
}
