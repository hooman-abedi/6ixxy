import { InputHTMLAttributes, forwardRef } from "react";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className = "", ...props }, ref) => (
    <input
      ref={ref}
      className={`w-full rounded-md border border-white/15 bg-bg-card px-3.5 py-2.5 text-sm text-text placeholder:text-text-faint focus:border-accent-2 focus:outline-none ${className}`}
      {...props}
    />
  )
);
Input.displayName = "Input";