"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { SERVICES } from "@/lib/services";

export default function PatientsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [mobile, setMobile] = useState("");
  const [area, setArea] = useState("");
  const [selectedServices, setSelectedServices] = useState([]);
  const [totalAmount, setTotalAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.replace("/login");
        return;
      }

      if (!mounted) return;
      setUser(session.user);

      const { data: userData, error: userError } = await supabase
        .from("users")
        .select("role")
        .eq("id", session.user.id)
        .single();

      if (!mounted) return;
      setRole(userError || !userData ? "worker" : userData.role);

      await loadPatients();

      if (mounted) setLoading(false);
    }

    init();

    return () => {
      mounted = false;
    };
  }, [router]);

  async function loadPatients() {
    const { data, error } = await supabase
      .from("patients")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Failed to load patients");
    } else {
      setPatients(data || []);
    }
  }

  function toggleService(service) {
    setSelectedServices((prev) =>
      prev.includes(service)
        ? prev.filter((s) => s !== service)
        : [...prev, service]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const payload = {
      name: name.trim(),
      age: age ? parseInt(age, 10) : null,
      mobile: mobile.trim(),
      area: area.trim() || null,
      services: selectedServices,
      total_amount:
        role === "admin" && totalAmount ? parseFloat(totalAmount) : null,
      created_by: user.id,
    };

    const { error: insertError } = await supabase
      .from("patients")
      .insert(payload);

    setSubmitting(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setName("");
    setAge("");
    setMobile("");
    setArea("");
    setSelectedServices([]);
    setTotalAmount("");
    loadPatients();
  }

  async function handleDelete(id) {
    if (!confirm("Are you sure you want to delete this patient?")) return;

    const { error: deleteError } = await supabase
      .from("patients")
      .delete()
      .eq("id", id);

    if (deleteError) {
      setError("Failed to delete patient");
    } else {
      loadPatients();
    }
  }

  function formatDate(dateString) {
    if (!dateString) return "";
    const d = new Date(dateString);
    return d.toLocaleDateString("en-IN");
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
        <h2 className="text-xl font-bold text-slate-800">Patients</h2>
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

      {/* Add Form */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
        <h3 className="font-semibold text-slate-800">Add Patient</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                Age
              </label>
              <input
                type="number"
                min="0"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">
                Mobile <span className="text-red-500">*</span>
              </label>
              <input
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">
                Area
              </label>
              <input
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">
              Services
            </label>
            <div className="flex flex-wrap gap-2">
              {SERVICES.map((service) => (
                <button
                  key={service}
                  type="button"
                  onClick={() => toggleService(service)}
                  className={`text-xs px-3 py-1.5 rounded border transition-colors ${
                    selectedServices.includes(service)
                      ? "bg-slate-800 text-white border-slate-800"
                      : "bg-white text-gray-700 border-gray-300 hover:border-gray-400"
                  }`}
                >
                  {service}
                </button>
              ))}
            </div>
          </div>

          {role === "admin" && (
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">
                Total Amount
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                className="w-full sm:w-48 rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto rounded bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
          >
            {submitting ? "Saving..." : "Add Patient"}
          </button>
        </form>
      </div>

      {/* List */}
      <div className="space-y-3">
        <h3 className="font-semibold text-slate-800">Patient List</h3>

        {patients.length === 0 ? (
          <p className="text-gray-500 text-sm">No patients found.</p>
        ) : (
          <div className="space-y-3">
            {patients.map((patient) => (
              <div
                key={patient.id}
                className="bg-white border border-gray-200 rounded-lg p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-800 truncate">
                      {patient.name}
                    </p>
                    <p className="text-sm text-gray-500">{patient.mobile}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <a
                      href={`https://wa.me/91${patient.mobile}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs bg-green-600 text-white px-3 py-1.5 rounded hover:bg-green-700 font-medium"
                    >
                      WhatsApp
                    </a>
                    {role === "admin" && (
                      <button
                        onClick={() => handleDelete(patient.id)}
                        className="text-xs bg-red-600 text-white px-3 py-1.5 rounded hover:bg-red-700 font-medium"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {(patient.services || []).length === 0 ? (
                    <span className="text-xs text-gray-400">No services</span>
                  ) : (
                    patient.services.map((s) => (
                      <span
                        key={s}
                        className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded"
                      >
                        {s}
                      </span>
                    ))
                  )}
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">
                    {formatDate(patient.created_at)}
                  </span>
                  {role === "admin" && patient.total_amount != null && (
                    <span className="font-medium text-slate-800">
                      ₹{Number(patient.total_amount).toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

