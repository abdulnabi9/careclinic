"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { createWorker } from "./actions";

export default function WorkersPage() {
  const router = useRouter();
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.replace("/login");
        return;
      }

      const { data: userData } = await supabase
        .from("users")
        .select("role")
        .eq("id", session.user.id)
        .single();

      if (!mounted) return;

      const userRole = userData?.role ?? "worker";
      if (userRole !== "admin") {
        router.replace("/dashboard");
        return;
      }

      setRole(userRole);
      setLoading(false);
    }

    init();

    return () => {
      mounted = false;
    };
  }, [router]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    const result = await createWorker({
      name: name.trim(),
      email: email.trim(),
      password,
    });

    setSubmitting(false);

    if (result.error) {
      setError(result.error);
    } else {
      setSuccess("Worker created successfully");
      setName("");
      setEmail("");
      setPassword("");
    }
  }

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
        <h2 className="text-xl font-bold text-slate-800">Manage Workers</h2>
        <Link
          href="/dashboard"
          className="text-sm text-slate-600 hover:text-slate-800 underline"
        >
          Back to Dashboard
        </Link>
      </div>

      {error && (
        <p className="text-red-600 text-sm bg-red-50 p-3 rounded border border-red-100">
          {error}
        </p>
      )}
      {success && (
        <p className="text-green-700 text-sm bg-green-50 p-3 rounded border border-green-100">
          {success}
        </p>
      )}

      <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4 max-w-md">
        <h3 className="font-semibold text-slate-800">Create Worker</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
          >
            {submitting ? "Creating..." : "Create Worker"}
          </button>
        </form>
      </div>
    </div>
  );
}