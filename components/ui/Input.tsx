import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, leftIcon, className = '', ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label className="block text-sm font-semibold text-ocean-dark">
            {label} {props.required && <span className="text-coral">*</span>}
          </label>
        )}

        <div className="relative rounded-xl shadow-sm">
          {leftIcon && (
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-ocean-mid/60">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            className={`w-full rounded-xl border bg-white/90 text-ocean-dark placeholder:text-ocean-mid/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-mid focus:border-transparent transition-all duration-200 text-sm ${
              leftIcon ? 'pl-10' : 'px-4'
            } py-2.5 ${
              error
                ? 'border-coral focus:ring-coral'
                : 'border-ocean-mid/20 hover:border-ocean-mid/40'
            } ${className}`}
            {...props}
          />
        </div>

        {error ? (
          <p className="text-xs text-coral font-medium flex items-center gap-1">
            <span>⚠️</span> {error}
          </p>
        ) : helperText ? (
          <p className="text-xs text-ocean-mid/70">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
