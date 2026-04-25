"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function loadUserRole(sessionUser) {
      if (!sessionUser) {
        if (mounted) setRole(null);
        return;
      }

      const { data } = await supabase
        .from("users")
        .select("role")
        .eq("id", sessionUser.id)
        .single();

      if (mounted) {
        setRole(data?.role ?? "worker");
      }
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      setUser(session?.user ?? null);
      loadUserRole(session?.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!mounted) return;
        setUser(session?.user ?? null);
        loadUserRole(session?.user ?? null);
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  if (pathname === "/login") return null;

  return (
    <header className="bg-slate-800 text-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <Link href="/dashboard" className="text-lg font-bold">
          CareClinic
        </Link>

        {user && (
          <div className="flex items-center gap-2">
            <nav className="flex items-center gap-1 text-sm">
              <Link
                href="/dashboard"
                className="rounded px-3 py-1.5 text-white/90 hover:bg-slate-700"
              >
                Dashboard
              </Link>
              <Link
                href="/patients"
                className="rounded px-3 py-1.5 text-white/90 hover:bg-slate-700"
              >
                Patients
              </Link>
              {role === "admin" && (
                <Link
                  href="/workers"
                  className="rounded px-3 py-1.5 text-white/90 hover:bg-slate-700"
                >
                  Workers
                </Link>
              )}
            </nav>

            <button
              onClick={handleLogout}
              className="rounded bg-slate-700 px-3 py-1.5 text-sm hover:bg-slate-600"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
