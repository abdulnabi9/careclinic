"use client";

import { SERVICES, getServicePrice } from "@/lib/services";

export default function ServiceSelector({ selectedServices, onToggle }) {
  return (
    <fieldset>
      <legend className="block text-sm font-medium mb-2 text-gray-700">
        Services
      </legend>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {SERVICES.map((service) => {
          const isSelected = selectedServices.includes(service);

          return (
            <label
              key={service}
              className={`flex items-center justify-between gap-3 rounded border px-3 py-2 text-sm ${
                isSelected
                  ? "border-slate-800 bg-slate-50 text-slate-800"
                  : "border-gray-300 bg-white text-gray-700"
              }`}
            >
              <span className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => onToggle(service)}
                  className="h-4 w-4 rounded border-gray-300 text-slate-800 focus:ring-slate-500"
                />
                <span>{service}</span>
              </span>
              <span className="text-xs text-gray-500">
                ₹{getServicePrice(service)}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
