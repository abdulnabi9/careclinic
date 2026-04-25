"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import Modal from "@/components/Modal";
import ServiceSelector from "@/components/ServiceSelector";
import { calculateServiceTotal } from "@/lib/services";

// Separate component for search params to wrap in Suspense
function PatientsContent({ isAddModalOpen }) {
  const router = useRouter();
  const pathname = usePathname();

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
  const [submitting, setSubmitting] = useState(false);

  const isAdmin = role === "admin";

  const totalAmount = useMemo(
    () => calculateServiceTotal(selectedServices),
    [selectedServices]
  );

  useEffect(() => {
    let mounted = true;

    async function init() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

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

      const { data, error: patientsError } = await supabase
        .from("patients")
        .select("*")
        .order("created_at", { ascending: false });

      if (!mounted) return;

      if (patientsError) {
        setError("Failed to load patients");
      } else {
        setPatients(data || []);
      }

      setLoading(false);
    }

    init();

    return () => {
      mounted = false;
    };
  }, [router]);

  function toggleService(service) {
    setSelectedServices((currentServices) =>
      currentServices.includes(service)
        ? currentServices.filter((current) => current !== service)
        : [...currentServices, service]
    );
  }

  function resetForm() {
    setName("");
    setAge("");
    setMobile("");
    setArea("");
    setSelectedServices([]);
  }

  function closeModal() {
    resetForm();
    router.replace(pathname);
  }

  function openModal() {
    router.push(`${pathname}?add=1`);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    if (!user) {
      setSubmitting(false);
      setError("Session expired. Please login again.");
      return;
    }

    const payload = {
      name: name.trim(),
      age: age ? parseInt(age, 10) : null,
      mobile: mobile.trim(),
      area: area.trim() || null,
      services: selectedServices,
      total_amount: totalAmount,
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

    await loadPatients();
    closeModal();
  }

  async function loadPatients() {
    const { data, error: patientsError } = await supabase
      .from("patients")
      .select("*")
      .order("created_at", { ascending: false });

    if (patientsError) {
      setError("Failed to load patients");
      return;
    }

    setPatients(data || []);
  }

  async function handleDelete(id) {
    if (!confirm("Are you sure you want to delete this patient?")) return;

    const { error: deleteError } = await supabase
      .from("patients")
      .delete()
      .eq("id", id);

    if (deleteError) {
      setError("Failed to delete patient");
      return;
    }

    loadPatients();
  }

  function formatDate(dateString) {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN");
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-800">Patients</h2>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="text-sm text-slate-600 underline hover:text-slate-800"
          >
            Back to Dashboard
          </Link>
          <button
            type="button"
            onClick={openModal}
            className="rounded bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Add Patient
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded border border-red-100 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="space-y-3">
        <h3 className="font-semibold text-slate-800">Patient List</h3>

        {patients.length === 0 ? (
          <p className="text-sm text-gray-500">No patients found.</p>
        ) : (
          <div className="space-y-3">
            {patients.map((patient) => (
              <div
                key={patient.id}
                className="space-y-2 rounded-lg border border-gray-200 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-800">
                      {patient.name}
                    </p>
                    <p className="text-sm text-gray-500">{patient.mobile}</p>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <a
                      href={`https://wa.me/91${patient.mobile}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700"
                    >
                      WhatsApp
                    </a>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleDelete(patient.id)}
                        className="rounded bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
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
                    patient.services.map((service) => (
                      <span
                        key={service}
                        className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-700"
                      >
                        {service}
                      </span>
                    ))
                  )}
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">
                    {formatDate(patient.created_at)}
                  </span>
                  {isAdmin && patient.total_amount != null && (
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

      {isAddModalOpen && (
        <Modal title="Add Patient" onClose={closeModal}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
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
                <label className="mb-1 block text-sm font-medium text-gray-700">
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
                <label className="mb-1 block text-sm font-medium text-gray-700">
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
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Area
                </label>
                <input
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>
            </div>

            <ServiceSelector
              selectedServices={selectedServices}
              onToggle={toggleService}
            />

            {isAdmin && (
              <div className="rounded border border-gray-200 bg-gray-50 p-3">
                <p className="text-sm text-gray-500">Auto total</p>
                <p className="text-xl font-bold text-slate-800">
                  ₹{totalAmount.toFixed(2)}
                </p>
              </div>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeModal}
                className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
              >
                {submitting ? "Saving..." : "Save Patient"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

// Component that reads search params and passes to PatientsContent
function PatientsPageInner() {
  const searchParams = useSearchParams();
  const isAddModalOpen = searchParams.get("add") === "1";
  
  return <PatientsContent isAddModalOpen={isAddModalOpen} />;
}

// Main export with Suspense boundary
export default function PatientsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center p-12">
        <p className="text-gray-500">Loading...</p>
      </div>
    }>
      <PatientsPageInner />
    </Suspense>
  );
}
