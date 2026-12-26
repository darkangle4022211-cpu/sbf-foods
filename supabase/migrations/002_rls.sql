-- 002_rls.sql
-- Row Level Security Policies for SBF Foods

-- Helper functions evaluated as SECURITY DEFINER so RLS avoids recursive lookups
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'super_admin' AND is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.current_admin_branch_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT branch_id FROM public.user_roles
  WHERE user_id = auth.uid() AND is_active = TRUE
  LIMIT 1;
$$;

-- Enable RLS on every table
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.branch_item_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.branch_addon_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deal_branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discount_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- BRANCHES
-- ============================================================================
CREATE POLICY "Public can read active branches"
  ON public.branches FOR SELECT
  USING (is_active = TRUE OR public.is_active_admin());

CREATE POLICY "Super admin manages branches"
  ON public.branches FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- ============================================================================
-- MASTER CATALOG (CATEGORIES, ITEMS, VARIANTS, ADDONS)
-- ============================================================================
CREATE POLICY "Public reads active categories"
  ON public.categories FOR SELECT
  USING (is_active = TRUE OR public.is_active_admin());

CREATE POLICY "Super admin manages categories"
  ON public.categories FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "Public reads active items"
  ON public.items FOR SELECT
  USING (is_active = TRUE OR public.is_active_admin());

CREATE POLICY "Super admin manages items"
  ON public.items FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "Public reads variants"
  ON public.variants FOR SELECT
  USING (TRUE);

CREATE POLICY "Super admin manages variants"
  ON public.variants FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "Public reads active addons"
  ON public.addons FOR SELECT
  USING (is_active = TRUE OR public.is_active_admin());

CREATE POLICY "Super admin manages addons"
  ON public.addons FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- ============================================================================
-- PER-BRANCH PRICES & AVAILABILITY
-- ============================================================================
CREATE POLICY "Public reads visible branch prices"
  ON public.branch_item_prices FOR SELECT
  USING (is_visible = TRUE OR public.is_active_admin());

CREATE POLICY "Admins manage branch item prices"
  ON public.branch_item_prices FOR ALL
  USING (
    public.is_super_admin()
    OR (public.is_active_admin() AND branch_id = public.current_admin_branch_id())
  )
  WITH CHECK (
    public.is_super_admin()
    OR (public.is_active_admin() AND branch_id = public.current_admin_branch_id())
  );

CREATE POLICY "Public reads branch addon prices"
  ON public.branch_addon_prices FOR SELECT
  USING (TRUE);

CREATE POLICY "Admins manage branch addon prices"
  ON public.branch_addon_prices FOR ALL
  USING (
    public.is_super_admin()
    OR (public.is_active_admin() AND branch_id = public.current_admin_branch_id())
  )
  WITH CHECK (
    public.is_super_admin()
    OR (public.is_active_admin() AND branch_id = public.current_admin_branch_id())
  );

-- ============================================================================
-- DEALS & DEAL_BRANCHES
-- ============================================================================
CREATE POLICY "Public reads active deals"
  ON public.deals FOR SELECT
  USING (is_active = TRUE OR public.is_active_admin());

CREATE POLICY "Super admin manages deals"
  ON public.deals FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "Public reads visible deal branches"
  ON public.deal_branches FOR SELECT
  USING (is_visible = TRUE OR public.is_active_admin());

CREATE POLICY "Admins manage deal branches"
  ON public.deal_branches FOR ALL
  USING (
    public.is_super_admin()
    OR (public.is_active_admin() AND branch_id = public.current_admin_branch_id())
  )
  WITH CHECK (
    public.is_super_admin()
    OR (public.is_active_admin() AND branch_id = public.current_admin_branch_id())
  );

-- ============================================================================
-- DISCOUNT CODES (Not exposed directly to anon SELECT; validated via API/RPC)
-- ============================================================================
CREATE POLICY "Admins read discount codes"
  ON public.discount_codes FOR SELECT
  USING (
    public.is_super_admin()
    OR (public.is_active_admin() AND (branch_id IS NULL OR branch_id = public.current_admin_branch_id()))
  );

CREATE POLICY "Super admin manages discount codes"
  ON public.discount_codes FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- ============================================================================
-- ORDERS & ORDER ITEMS
-- Public creates orders via server API (service role) and tracks via secure RPC
-- Realtime customer status subscription is allowed by order UUID/lookup token or API polling
-- ============================================================================
CREATE POLICY "Admins view branch orders"
  ON public.orders FOR SELECT
  USING (
    public.is_super_admin()
    OR (public.is_active_admin() AND branch_id = public.current_admin_branch_id())
  );

CREATE POLICY "Admins update branch orders"
  ON public.orders FOR UPDATE
  USING (
    public.is_super_admin()
    OR (public.is_active_admin() AND branch_id = public.current_admin_branch_id())
  )
  WITH CHECK (
    public.is_super_admin()
    OR (public.is_active_admin() AND branch_id = public.current_admin_branch_id())
  );

CREATE POLICY "Admins view branch order items"
  ON public.order_items FOR SELECT
  USING (
    public.is_super_admin()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND o.branch_id = public.current_admin_branch_id()
    )
  );

-- ============================================================================
-- USER ROLES
-- ============================================================================
CREATE POLICY "Users can read own role"
  ON public.user_roles FOR SELECT
  USING (user_id = auth.uid() OR public.is_super_admin());

CREATE POLICY "Super admin manages user roles"
  ON public.user_roles FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());
