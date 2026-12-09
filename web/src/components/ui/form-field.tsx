'use client';

import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

const fieldClass =
  'w-full rounded-xl border border-stone-300 bg-white px-4 text-sm text-stone-900 placeholder:text-stone-400 transition ' +
  'focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-500/15 disabled:bg-stone-100';
const errorClass = 'border-red-500 focus:border-red-500 focus:ring-red-500/15';

type FieldMeta = { label?: string; error?: string; hint?: string };

function Field({ id, label, error, hint, children }: FieldMeta & { id: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-stone-800">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-stone-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

const describedBy = (id: string, { error, hint }: FieldMeta) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;

export function Input({ label, error, hint, id, className, ...props }: ComponentProps<'input'> & FieldMeta) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <Field id={fieldId} label={label} error={error} hint={hint}>
      <input
        id={fieldId}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy(fieldId, { error, hint })}
        className={cn(fieldClass, 'h-11', error && errorClass, className)}
        {...props}
      />
    </Field>
  );
}

export function Textarea({ label, error, hint, id, className, ...props }: ComponentProps<'textarea'> & FieldMeta) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <Field id={fieldId} label={label} error={error} hint={hint}>
      <textarea
        id={fieldId}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy(fieldId, { error, hint })}
        className={cn(fieldClass, 'min-h-28 py-3', error && errorClass, className)}
        {...props}
      />
    </Field>
  );
}

export function Select({ label, error, hint, id, className, children, ...props }: ComponentProps<'select'> & FieldMeta) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <Field id={fieldId} label={label} error={error} hint={hint}>
      <select
        id={fieldId}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy(fieldId, { error, hint })}
        className={cn(fieldClass, 'h-11 cursor-pointer pr-10', error && errorClass, className)}
        {...props}
      >
        {children}
      </select>
    </Field>
  );
}