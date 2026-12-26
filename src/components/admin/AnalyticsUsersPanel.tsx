"use client";

import { useCallback, useEffect, useState } from "react";
import { BarChart3, Users, Plus } from "lucide-react";
import { formatPkr } from "@/lib/i18n/dictionaries";
import type { Branch, UserRoleRecord } from "@/types/database";

interface AnalyticsData {
  totalOrders: number;
  allOrdersIncludingCancelled: number;
  totalRevenue: number;
  averageOrderValue: number;
  deliveryCount: number;
  pickupCount: number;
  topItems: Array<{ title: string; quantity: number; revenue: number }>;
}

export function AnalyticsUsersPanel({
  admin,
  branches,
}: {
  admin: UserRoleRecord;
  branches: Branch[];
}) {
  const [branchId, setBranchId] = useState(
    admin.role === "branch_manager" && admin.branch_id ? admin.branch_id : "all"
  );
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [users, setUsers] = useState<UserRoleRecord[]>([]);

  const [newUser, setNewUser] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "branch_manager" as "branch_manager" | "super_admin",
    branch_id: branches[0]?.id ?? "",
  });

  const loadAnalytics = useCallback(async () => {
    const qs = new URLSearchParams();
    if (branchId !== "all") qs.set("branchId", branchId);
    if (from) qs.set("from", from);
    if (to) qs.set("to", to);

    const res = await fetch(`/api/admin/analytics?${qs.toString()}`);
    if (res.ok) {
      setAnalytics(await res.json());
    }
  }, [branchId, from, to]);

  const loadUsers = useCallback(async () => {
    if (admin.role !== "super_admin") return;
    const res = await fetch("/api/admin/users");
    if (res.ok) {
      const d = await res.json();
      setUsers(d.users || []);
    }
  }, [admin.role]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newUser,
        branch_id: newUser.role === "branch_manager" ? newUser.branch_id : null,
      }),
    });
    if (res.ok) {
      setNewUser({
        full_name: "",
        email: "",
        password: "",
        role: "branch_manager",
        branch_id: branches[0]?.id ?? "",
      });
      await loadUsers();
    } else {
      const d = await res.json();
      alert(d.error || "Failed to create staff account");
    }
  };

  return (
    <div className="space-y-8">
      {/* ANALYTICS */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display flex items-center gap-2 text-2xl font-extrabold uppercase text-[var(--sbf-ink)]">
            <BarChart3 className="h-5 w-5 text-[var(--sbf-crimson)]" />
            <span>Sales &amp; Order Analytics</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {admin.role === "super_admin" && (
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-white px-3 text-xs font-bold"
              >
                <option value="all">All Branches</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name_en}
                  </option>
                ))}
              </select>
            )}
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-white px-3 text-xs"
            />
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-white px-3 text-xs"
            />
          </div>
        </div>

        {analytics && (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-white p-4">
                <p className="text-xs font-bold uppercase text-[var(--sbf-ink-muted)]">
                  Completed/Active Orders
                </p>
                <p className="font-display mt-1 text-3xl font-extrabold tabular-nums text-[var(--sbf-ink)]">
                  {analytics.totalOrders}
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-white p-4">
                <p className="text-xs font-bold uppercase text-[var(--sbf-ink-muted)]">
                  Revenue
                </p>
                <p className="font-display mt-1 text-3xl font-extrabold tabular-nums text-[var(--sbf-crimson)]">
                  {formatPkr(analytics.totalRevenue)}
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-white p-4">
                <p className="text-xs font-bold uppercase text-[var(--sbf-ink-muted)]">
                  Avg Order Value
                </p>
                <p className="font-display mt-1 text-3xl font-extrabold tabular-nums text-[var(--sbf-ink)]">
                  {formatPkr(analytics.averageOrderValue)}
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-white p-4">
                <p className="text-xs font-bold uppercase text-[var(--sbf-ink-muted)]">
                  Delivery / Pickup
                </p>
                <p className="font-display mt-1 text-3xl font-extrabold tabular-nums text-[var(--sbf-ink)]">
                  {analytics.deliveryCount} / {analytics.pickupCount}
                </p>
              </div>
            </div>

            <div className="rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-white p-4">
              <h3 className="text-sm font-bold text-[var(--sbf-ink)]">Top Selling Items</h3>
              {analytics.topItems.length === 0 ? (
                <p className="mt-2 text-xs text-[var(--sbf-ink-muted)]">
                  No orders in this date range yet.
                </p>
              ) : (
                <div className="mt-3 divide-y divide-[var(--sbf-border)] text-xs">
                  {analytics.topItems.map((it) => (
                    <div
                      key={it.title}
                      className="flex items-center justify-between py-2"
                    >
                      <span className="font-semibold">{it.title}</span>
                      <span className="tabular-nums text-[var(--sbf-ink-muted)]">
                        {it.quantity} sold ·{" "}
                        <strong className="text-[var(--sbf-ink)]">
                          {formatPkr(it.revenue)}
                        </strong>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </section>

      {/* BRANCH MANAGER ACCOUNTS (SUPER ADMIN ONLY) */}
      {admin.role === "super_admin" && (
        <section className="space-y-4">
          <h2 className="font-display flex items-center gap-2 text-2xl font-extrabold uppercase text-[var(--sbf-ink)]">
            <Users className="h-5 w-5 text-[var(--sbf-crimson)]" />
            <span>Staff &amp; Branch Manager Accounts</span>
          </h2>

          <form
            onSubmit={handleCreateUser}
            className="grid grid-cols-1 gap-2.5 rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-white p-4 sm:grid-cols-5"
          >
            <input
              required
              placeholder="Full Name"
              value={newUser.full_name}
              onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
              className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-xs"
            />
            <input
              required
              type="email"
              placeholder="Staff Email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-xs"
            />
            <input
              required
              type="password"
              minLength={8}
              placeholder="Temp Password (8+)"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-xs"
            />
            <select
              value={newUser.branch_id}
              onChange={(e) => setNewUser({ ...newUser, branch_id: e.target.value })}
              className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-xs"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  Manager: {b.name_en}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center gap-1 rounded-[var(--radius-sm)] bg-[var(--sbf-crimson)] px-4 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              <span>Add Manager</span>
            </button>
          </form>

          <div className="space-y-2">
            {users.map((u) => (
              <div
                key={u.user_id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-white p-3.5 text-xs"
              >
                <div>
                  <span className="font-bold">{u.full_name}</span> ({u.email}) —{" "}
                  <span className="font-semibold uppercase text-[var(--sbf-crimson)]">
                    {u.role.replace("_", " ")}
                  </span>
                  {u.branch_id && (
                    <span className="ml-2 text-[var(--sbf-ink-muted)]">
                      · {branches.find((b) => b.id === u.branch_id)?.name_en}
                    </span>
                  )}
                </div>

                {u.user_id !== admin.user_id && (
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch("/api/admin/users", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          user_id: u.user_id,
                          is_active: !u.is_active,
                        }),
                      });
                      await loadUsers();
                    }}
                    className={`rounded px-3 py-1 font-bold ${
                      u.is_active
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-stone-200 text-stone-700"
                    }`}
                  >
                    {u.is_active ? "Active" : "Disabled"}
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
