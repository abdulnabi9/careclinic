"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

export default function DashboardPage() {
  const router = useRouter();
  const [role, setRole] = useState(null);
  const [stats, setStats] = useState({ today: 0, month: 0, total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.replace("/login");
        return;
      }

      const { data: userData, error: userError } = await supabase
        .from("users")
        .select("role")
        .eq("id", session.user.id)
        .single();

      if (!mounted) return;
      setRole(userError || !userData ? "worker" : userData.role);

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

      const { count: total } = await supabase
        .from("patients")
        .select("*", { count: "exact", head: true });

      const { count: todayCount } = await supabase
        .from("patients")
        .select("*", { count: "exact", head: true })
        .gte("created_at", today.toISOString());

      const { count: monthCount } = await supabase
        .from("patients")
        .select("*", { count: "exact", head: true })
        .gte("created_at", monthStart.toISOString());

      if (!mounted) return;

      setStats({
        today: todayCount || 0,
        month: monthCount || 0,
        total: total || 0,
      });
      setLoading(false);
    }

    init();

    return () => {
      mounted = false;
    };
  }, [router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">Dashboard</h2>
        {role && (
          <span className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded uppercase font-medium">
            {role}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-sm text-gray-500 mb-1">Today</p>
          <p className="text-3xl font-bold text-slate-800">{stats.today}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-sm text-gray-500 mb-1">This Month</p>
          <p className="text-3xl font-bold text-slate-800">{stats.month}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-sm text-gray-500 mb-1">Total Patients</p>
          <p className="text-3xl font-bold text-slate-800">{stats.total}</p>
        </div>
      </div>

      <div className="flex gap-3">
        <Link
          href="/patients"
          className="inline-block rounded bg-slate-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700"
        >
          Manage Patients
        </Link>
      </div>
    </div>
  );
}

