import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string | null;
}

export function Input({ label, error, id, className = "", ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="font-label text-label-sm text-text-primary">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full px-3.5 py-2 bg-subtle border border-outline rounded-lg font-body text-body-md text-text-primary placeholder:text-text-muted focus:bg-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${className}`}
        {...props}
      />
      {error && (
        <p role="alert" className="font-body text-body-sm text-status-changes">
          {error}
        </p>
      )}
    </div>
  );
}
