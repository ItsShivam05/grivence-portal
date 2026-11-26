"use client";

import { useState } from "react";

// Accessible form field: label + control + error message wired with aria attributes.
// Password inputs get a show/hide toggle.
const inputClass =
  "mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition " +
  "focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/30 " +
  "aria-[invalid=true]:border-red-500 aria-[invalid=true]:ring-red-500/20";

export default function Field({ label, name, error, as = "input", hint, counter, className = "", type, ...props }) {
  const [showPassword, setShowPassword] = useState(false);
  const Control = as; // "input" | "textarea" | "select"
  const errorId = `${name}-error`;
  const hintId = `${name}-hint`;
  const message = Array.isArray(error) ? error[0] : error;
  const isPassword = type === "password";

  return (
    <div className={className}>
      <div className="flex items-baseline justify-between">
        <label htmlFor={name} className="block text-sm font-medium text-slate-700">
          {label}
        </label>
        {counter}
      </div>
      <div className="relative">
        <Control
          id={name}
          name={name}
          type={isPassword && showPassword ? "text" : type}
          className={`${inputClass} ${isPassword ? "pr-16" : ""}`}
          aria-invalid={message ? "true" : "false"}
          aria-describedby={[message && errorId, hint && hintId].filter(Boolean).join(" ") || undefined}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-2 my-auto h-7 rounded px-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {hint && !message && (
        <p id={hintId} className="mt-1 text-xs text-slate-500">
          {hint}
        </p>
      )}
      {message && (
        <p id={errorId} role="alert" className="mt-1 animate-fade-in text-xs text-red-600">
          {message}
        </p>
      )}
    </div>
  );
}
