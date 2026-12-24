import React from 'react';
import { cn } from '../../utils/cn.js';

export function FormField({ label, htmlFor, error, hint, children, className }) {
  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="block text-xs font-semibold text-[#26332F] mb-1.5"
        >
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1 text-xs text-[#DC4C4C]">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-[#91A099]">{hint}</p>
      ) : null}
    </div>
  );
}

export default FormField;