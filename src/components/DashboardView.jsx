import React from 'react';
import {
  ExternalLink,
  Calendar,
  BookOpen,
  FileSpreadsheet,
  Download,
  Target
} from 'lucide-react';
import { WEEKLY_SCHEDULE, SDE2_PREP_GUIDE, PRACTICE_SITES } from '../data/roadmapData';
import { sanitizeUrl } from '../utils/security';

export default function DashboardView({
  stats,
  isDark,
  accent,
  styles,
  onSelectSectionAndNavigate,
  onExportExcel,
  onExportJson
}) {
  const { bgCard, bgSubtle, textMuted } = styles;

  return (
    <div className="animate-view-enter space-y-5">
      {/* 1. Progress by Section (Clean Spacious Bento Card) */}
      <div className={`rounded-3xl border p-6 ${bgCard}`}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Target className="w-4 h-4" style={{ color: accent }} />
            Progress by section
          </h2>
          <span className={`text-xs ${textMuted}`}>Click any section to open in Roadmap</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
          {stats.sectionStats.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => onSelectSectionAndNavigate(sec.id)}
              className="w-full text-left group block focus:outline-none"
            >
              <div className="flex items-center justify-between gap-3 text-xs sm:text-sm mb-1.5">
                <span className="font-medium group-hover:underline truncate">{sec.title}</span>
                <span className={`text-xs font-medium shrink-0 ${textMuted}`}>
                  {sec.solved}/{sec.total} ({sec.percent}%)
                </span>
              </div>
              <div
                className={`w-full h-1.5 rounded-full overflow-hidden ${
                  isDark ? 'bg-zinc-800' : 'bg-slate-200/80'
                }`}
              >
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${sec.percent}%`, backgroundColor: accent }}
                />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Weekly Solving Routine + SDE II Prep Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className={`lg:col-span-7 rounded-3xl border p-6 ${bgCard}`}>
          <h3 className="font-bold text-base mb-1 flex items-center gap-2">
            <Calendar className="w-4 h-4" style={{ color: accent }} />
            Weekly Solving Routine (10–12 Qs / Week)
          </h3>
          <p className={`text-xs mb-4 ${textMuted}`}>
            Consistency beats cramming, with Friday revision and Sunday mock simulation.
          </p>
          <div className="space-y-2">
            {WEEKLY_SCHEDULE.map((item) => (
              <div
                key={item.day}
                className={`px-4 py-2.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs ${bgSubtle}`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-semibold w-24" style={{ color: accent }}>
                    {item.day}
                  </span>
                  <span className="font-medium">{item.task}</span>
                </div>
                <span className={textMuted}>{item.focus}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={`lg:col-span-5 rounded-3xl border p-6 flex flex-col justify-between gap-4 ${bgCard}`}>
          <div className="space-y-3">
            <h3 className="font-bold text-base flex items-center gap-2">
              <BookOpen className="w-4 h-4" style={{ color: accent }} />
              Java Backend / SDE II Prep Guide
            </h3>
            <div className={`p-3.5 rounded-2xl border text-xs ${bgSubtle}`}>
              <p className="font-semibold mb-1" style={{ color: accent }}>Daily Target</p>
              <p className={textMuted}>{SDE2_PREP_GUIDE.daily}</p>
            </div>
            <div className={`p-3.5 rounded-2xl border text-xs ${bgSubtle}`}>
              <p className="font-semibold mb-1" style={{ color: accent }}>Weekly Deep Dive</p>
              <p className={textMuted}>{SDE2_PREP_GUIDE.weekly}</p>
            </div>
            <div className={`p-3.5 rounded-2xl border text-xs ${bgSubtle}`}>
              <p className="font-semibold mb-1" style={{ color: accent }}>Interview Rule</p>
              <p className={textMuted}>{SDE2_PREP_GUIDE.interviewRule}</p>
            </div>
          </div>

          <div className={`p-4 rounded-2xl border ${bgSubtle}`}>
            <div className="flex items-center justify-between text-xs font-medium mb-2.5">
              <span>Backup &amp; Spreadsheet Export</span>
              <span style={{ color: accent }}>Local Safe</span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onExportExcel}
                className="flex-1 py-2 px-3 rounded-full text-xs font-semibold text-white flex items-center justify-center gap-1.5"
                style={{ backgroundColor: accent }}
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Export Excel
              </button>
              <button
                type="button"
                onClick={onExportJson}
                className={`py-2 px-3.5 rounded-full text-xs font-medium border flex items-center justify-center gap-1.5 ${bgCard}`}
              >
                <Download className="w-3.5 h-3.5" />
                JSON
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Practice Sites Quick Links */}
      <div className={`rounded-3xl border p-6 ${bgCard}`}>
        <h2 className={`text-xs font-semibold uppercase tracking-wider mb-3 ${textMuted}`}>
          Practice sites
        </h2>
        <div className="flex flex-wrap gap-2">
          {PRACTICE_SITES.map((site) => {
            const safeHref = sanitizeUrl(site.url, '');
            if (!safeHref) return null;
            return (
              <a
                key={site.name}
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`px-3.5 py-2 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 transition hover:opacity-80 ${bgSubtle}`}
              >
                <span>{site.name}</span>
                <ExternalLink className="w-3 h-3 opacity-60" />
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
