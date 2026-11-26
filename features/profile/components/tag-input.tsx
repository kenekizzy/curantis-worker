'use client';

import { useState } from 'react';

interface TagInputProps {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
}

export function TagInput({ label, values, onChange, placeholder = 'Add and press Enter' }: TagInputProps) {
  const [draft, setDraft] = useState('');

  const addValue = () => {
    const value = draft.trim();
    if (value && !values.includes(value)) onChange([...values, value]);
    setDraft('');
  };

  const removeValue = (value: string) => onChange(values.filter((v) => v !== value));

  return (
    <div className="mb-4 last:mb-0">
      <span className="mb-1.5 block text-sm font-medium text-landing-ink">{label}</span>

      {values.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {values.map((value) => (
            <span
              key={value}
              className="flex items-center gap-1.5 rounded-full bg-landing-bg-alt px-3 py-1 text-xs font-medium text-landing-ink"
            >
              {value}
              <button
                type="button"
                onClick={() => removeValue(value)}
                className="text-landing-ink-soft hover:text-landing-ink"
                aria-label={`Remove ${value}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 rounded-xl bg-landing-bg-alt px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-landing-accent/40">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addValue();
            }
          }}
          placeholder={placeholder}
          className="w-full bg-transparent text-sm text-landing-ink placeholder:text-landing-ink-soft/60 focus:outline-none"
        />
        <button
          type="button"
          onClick={addValue}
          className="shrink-0 text-xs font-medium text-landing-accent hover:text-landing-accent-strong"
        >
          Add
        </button>
      </div>
    </div>
  );
}
