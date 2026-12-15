import React from 'react';
import { Flame, Brain, FileSpreadsheet } from 'lucide-react';

const ProgressStrip = React.memo(function ProgressStrip({
  stats,
  isDark,
  accent,
  styles,
  onOpenMethodModal,
  onExportExcel
}) {
  const { bgCard, bgSubtle } = styles;

  return (
    <div className={`rounded-2xl border p-4 mb-6 ${bgCard}`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Flame className="w-4 h-4" style={{ color: accent }} />
              Overall Interview Readiness
            </span>
            <span className="text-sm sm:text-base font-bold" style={{ color: accent }}>
              {stats.solved} / {stats.total} Solved ({stats.percent}%)
            </span>
          </div>
          <div className={`w-full h-3 rounded-full overflow-hidden ${isDark ? 'bg-zinc-800' : 'bg-slate-200'}`}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${stats.percent}%`, backgroundColor: accent }}
            />
          </div>
        </div>

        {/* Difficulty Pills + Quick Actions */}
        <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3 flex-wrap">
          <div className={`px-3 py-1.5 rounded-xl border text-xs font-semibold ${bgSubtle}`}>
            <span className="text-emerald-500">Easy:</span> {stats.diff.Easy.solved}/{stats.diff.Easy.total}
          </div>
          <div className={`px-3 py-1.5 rounded-xl border text-xs font-semibold ${bgSubtle}`}>
            <span className="text-amber-500">Med:</span> {stats.diff.Medium.solved}/{stats.diff.Medium.total}
          </div>
          <div className={`px-3 py-1.5 rounded-xl border text-xs font-semibold ${bgSubtle}`}>
            <span className="text-rose-500">Hard:</span> {stats.diff.Hard.solved}/{stats.diff.Hard.total}
          </div>
          <button
            type="button"
            onClick={onOpenMethodModal}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 hover:opacity-90 transition"
            style={{ borderColor: accent, color: accent }}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>5-Step Rule</span>
          </button>
          <button
            type="button"
            onClick={onExportExcel}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 shadow-sm hover:opacity-90 transition"
            style={{ backgroundColor: accent }}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export Excel</span>
          </button>
        </div>
      </div>
    </div>
  );
});

export default ProgressStrip;
