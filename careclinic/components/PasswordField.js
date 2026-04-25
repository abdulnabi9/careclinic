"use client";

import { useState } from "react";

export default function PasswordField({
  label = "Password",
  value,
  onChange,
  required = false,
  minLength,
  placeholder = "••••••••",
  autoComplete = "current-password",
}) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div>
      <label className="block text-sm font-medium mb-1 text-gray-700">
        {label} {required ? <span className="text-red-500">*</span> : null}
      </label>

      <div className="relative">
        <input
          type={isVisible ? "text" : "password"}
          required={required}
          minLength={minLength}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="w-full rounded border border-gray-300 px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
        />

        <button
          type="button"
          onClick={() => setIsVisible((current) => !current)}
          className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-gray-700"
          aria-label={isVisible ? "Hide password" : "Show password"}
        >
          <span aria-hidden="true">👁</span>
        </button>
      </div>
    </div>
  );
}
