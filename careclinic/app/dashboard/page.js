"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

export default function DashboardPage() {
  const router = useRouter();
  const [role, setRole] = useState(null);
  const [patientStats, setPatientStats] = useState({ today: 0, month: 0, total: 0 });
  const [revenueStats, setRevenueStats] = useState({ today: 0, month: 0, total: 0 });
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

      // Patient counts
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

      // Revenue stats (admin only)
      const isAdmin = userData?.role === "admin";
      
      let todayRevenue = 0, monthRevenue = 0, totalRevenue = 0;
      
      if (isAdmin) {
        const { data: todayRevData } = await supabase
          .from("patients")
          .select("total_amount")
          .gte("created_at", today.toISOString());
        
        const { data: monthRevData } = await supabase
          .from("patients")
          .select("total_amount")
          .gte("created_at", monthStart.toISOString());
        
        const { data: totalRevData } = await supabase
          .from("patients")
          .select("total_amount");

        todayRevenue = todayRevData?.reduce((sum, p) => sum + (Number(p.total_amount) || 0), 0) || 0;
        monthRevenue = monthRevData?.reduce((sum, p) => sum + (Number(p.total_amount) || 0), 0) || 0;
        totalRevenue = totalRevData?.reduce((sum, p) => sum + (Number(p.total_amount) || 0), 0) || 0;
      }

      if (!mounted) return;

      setPatientStats({
        today: todayCount || 0,
        month: monthCount || 0,
        total: total || 0,
      });

      setRevenueStats({
        today: todayRevenue,
        month: monthRevenue,
        total: totalRevenue,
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

      {/* Patient Statistics */}
      <div>
        <h3 className="text-sm font-semibold text-gray-600 mb-3">Patient Statistics</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-sm text-gray-500 mb-1">Today</p>
            <p className="text-3xl font-bold text-slate-800">{patientStats.today}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-sm text-gray-500 mb-1">This Month</p>
            <p className="text-3xl font-bold text-slate-800">{patientStats.month}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-sm text-gray-500 mb-1">Total Patients</p>
            <p className="text-3xl font-bold text-slate-800">{patientStats.total}</p>
          </div>
        </div>
      </div>

      {/* Revenue Statistics (Admin Only) */}
      {role === "admin" && (
        <div>
          <h3 className="text-sm font-semibold text-gray-600 mb-3">Revenue</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-sm text-gray-500 mb-1">Today</p>
              <p className="text-3xl font-bold text-slate-800">₹{revenueStats.today.toFixed(2)}</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-sm text-gray-500 mb-1">This Month</p>
              <p className="text-3xl font-bold text-slate-800">₹{revenueStats.month.toFixed(2)}</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-sm text-gray-500 mb-1">Total Revenue</p>
              <p className="text-3xl font-bold text-slate-800">₹{revenueStats.total.toFixed(2)}</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Link
          href="/patients"
          className="inline-block rounded bg-slate-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700"
        >
          Manage Patients
        </Link>
        {role === "admin" && (
          <Link
            href="/workers"
            className="inline-block rounded bg-slate-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700"
          >
            Manage Workers
          </Link>
        )}
      </div>
    </div>
  );
}

