import React, { useState, useRef, useEffect } from 'react';
import {
  Code2,
  Brain,
  FileSpreadsheet,
  Settings,
  Layers,
  Award,
  SlidersHorizontal
} from 'lucide-react';

const Header = React.memo(function Header({
  profile,
  theme,
  onToggleReduceMotion,
  onToggleDensity,
  activeTab,
  onChangeTab,
  onOpenMethodModal,
  onExportExcel,
  styles
}) {
  const isDark = theme.base === 'dark';
  const accent = theme.accent;
  const { bgCard, bgSubtle, textMuted } = styles;

  const [prefsOpen, setPrefsOpen] = useState(false);
  const prefsRef = useRef(null);

  useEffect(() => {
    if (!prefsOpen) return;
    const onOutside = (e) => {
      if (prefsRef.current && !prefsRef.current.contains(e.target)) {
        setPrefsOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setPrefsOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [prefsOpen]);

  const initial = ((profile.name || 'J').trim()[0] || 'J').toUpperCase();

  const navItems = [
    { id: 'roadmap', label: 'Roadmap', Icon: Layers },
    { id: 'dashboard', label: 'Dashboard', Icon: Award },
    { id: 'settings', label: 'Settings', Icon: Settings }
  ];

  return (
    <header
      className={`sticky top-0 z-30 backdrop-blur-xl border-b transition-colors ${
        isDark
          ? 'bg-[#0b0b0f]/85 border-white/[0.07]'
          : 'bg-[#f7f7f9]/90 border-black/[0.06]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Clean Brand & Target Role */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0"
            style={{ backgroundColor: accent }}
          >
            <Code2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-sm sm:text-[15px] tracking-tight truncate">
                {profile.name}
              </span>
              <span
                className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: `${accent}18`, color: accent }}
              >
                Target: {profile.targetLpa}
              </span>
            </div>
            <p className={`text-[11px] ${textMuted} truncate`}>
              {profile.designation} • {profile.experience} • Java 17
            </p>
          </div>
        </div>

        {/* Center: Fusion-style Pill Nav (Solid dark active pill) */}
        <nav
          className={`flex items-center p-1 rounded-full border order-3 lg:order-2 w-full lg:w-auto justify-center ${
            isDark ? 'bg-zinc-900/90 border-zinc-800' : 'bg-white border-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
          }`}
        >
          {navItems.map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeTab(id)}
                className={`flex-1 lg:flex-initial flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all ${
                  isActive
                    ? isDark
                      ? 'bg-zinc-100 text-zinc-950 shadow-sm font-semibold'
                      : 'bg-zinc-900 text-white shadow-sm font-semibold'
                    : `${textMuted} hover:opacity-85`
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Utility Buttons + Preferences Popover (Theme lives in Settings) */}
        <div className="flex items-center gap-2 order-2 lg:order-3 shrink-0" ref={prefsRef}>
          <button
            type="button"
            onClick={onOpenMethodModal}
            className={`hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-medium transition hover:opacity-85 ${
              isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-black/[0.06]'
            }`}
            title="The 5-Step Java DSA Method"
          >
            <Brain className="w-3.5 h-3.5" style={{ color: accent }} />
            <span>5-Step Rule</span>
          </button>

          <button
            type="button"
            onClick={onExportExcel}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-medium transition hover:opacity-85 ${
              isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-black/[0.06]'
            }`}
            title="Export Progress to Excel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" style={{ color: accent }} />
            <span className="hidden sm:inline">Export Excel</span>
          </button>

          {/* Compact Preferences / Avatar Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setPrefsOpen((v) => !v)}
              className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border transition ${
                isDark
                  ? 'bg-zinc-100 text-zinc-950 border-zinc-700'
                  : 'bg-zinc-900 text-white border-zinc-800'
              }`}
              title="Preferences & Settings"
              aria-expanded={prefsOpen}
            >
              {initial}
            </button>

            {prefsOpen && (
              <div
                className={`animate-dropdown-pop absolute right-0 mt-2.5 w-64 rounded-2xl border p-3.5 shadow-[0_14px_34px_rgba(15,23,42,0.14)] z-50 space-y-3 ${bgCard}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Preferences</span>
                  <SlidersHorizontal className={`w-3.5 h-3.5 ${textMuted}`} />
                </div>

                <label className="flex items-center justify-between text-xs cursor-pointer py-1">
                  <span className={textMuted}>Reduce motion</span>
                  <input
                    type="checkbox"
                    checked={Boolean(theme.reduceMotion)}
                    onChange={onToggleReduceMotion}
                    className="rounded cursor-pointer accent-current"
                  />
                </label>

                <label className="flex items-center justify-between text-xs cursor-pointer py-1">
                  <span className={textMuted}>Compact density</span>
                  <input
                    type="checkbox"
                    checked={theme.density === 'compact'}
                    onChange={onToggleDensity}
                    className="rounded cursor-pointer accent-current"
                  />
                </label>

                <div className={`pt-2 border-t ${isDark ? 'border-zinc-800' : 'border-slate-100'}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setPrefsOpen(false);
                      onChangeTab('settings');
                    }}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition ${bgSubtle} hover:opacity-85`}
                  >
                    <Settings className="w-3.5 h-3.5" style={{ color: accent }} />
                    <span>All settings &amp; theme</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
});

export default Header;
