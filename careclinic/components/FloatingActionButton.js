"use client";

import { usePathname, useRouter } from "next/navigation";

export default function FloatingActionButton() {
  const router = useRouter();
  const pathname = usePathname();

  if (pathname === "/login") {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => router.push("/patients?add=1")}
      className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-slate-800 text-3xl font-semibold text-white shadow-lg hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
      aria-label="Add patient"
    >
      +
    </button>
  );
}
