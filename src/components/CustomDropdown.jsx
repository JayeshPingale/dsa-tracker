import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

const CustomDropdown = React.memo(function CustomDropdown({
  labelPrefix,
  value,
  options,
  onChange,
  isDark,
  accent,
  className = '',
  menuWidthClass = 'w-full min-w-[220px]'
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`w-full flex items-center justify-between gap-2 rounded-full border px-4 py-2.5 text-xs sm:text-sm font-medium transition-all outline-none ${
          isDark
            ? 'bg-zinc-900 border-zinc-800 text-zinc-100 hover:border-zinc-700'
            : 'bg-white border-black/[0.08] text-slate-800 hover:border-black/15 shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
        }`}
      >
        <span className="truncate flex items-center gap-1.5">
          {labelPrefix && (
            <span className={isDark ? 'text-zinc-400 font-normal' : 'text-slate-400 font-normal'}>
              {labelPrefix}
            </span>
          )}
          <span className="font-semibold truncate">{selectedOption?.label}</span>
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          } ${isDark ? 'text-zinc-400' : 'text-slate-400'}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={`animate-dropdown-pop absolute left-0 mt-2 ${menuWidthClass} max-h-80 overflow-y-auto rounded-2xl border p-1.5 z-50 shadow-[0_12px_32px_rgba(15,23,42,0.12)] ${
            isDark
              ? 'bg-[#18181d] border-zinc-800 text-zinc-100'
              : 'bg-white border-black/[0.08] text-slate-800'
          }`}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left text-xs sm:text-sm transition-colors ${
                  isSelected
                    ? isDark
                      ? 'bg-zinc-800/80 font-semibold'
                      : 'bg-slate-100/80 font-semibold'
                    : isDark
                    ? 'hover:bg-zinc-800/50 text-zinc-300'
                    : 'hover:bg-slate-50 text-slate-600'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div
                    className="truncate"
                    style={isSelected ? { color: accent } : undefined}
                  >
                    {opt.label}
                  </div>
                  {opt.meta && (
                    <div className={`text-[11px] mt-0.5 ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>
                      {opt.meta}
                    </div>
                  )}
                </div>
                {isSelected && <Check className="w-4 h-4 shrink-0" style={{ color: accent }} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
});

export default CustomDropdown;
