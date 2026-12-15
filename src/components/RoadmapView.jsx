import React, { useMemo, useDeferredValue } from 'react';
import { Wand2, Search, Loader2, Sparkles, Flame } from 'lucide-react';
import QuestionRow from './QuestionRow';
import CustomDropdown from './CustomDropdown';
import {
  buildLast16WeeksGrid,
  getLocalDateKey,
  getMotivationLine
} from '../utils/activityUtils';

const EMPTY_NOTE = { javaDs: '', complexity: '', revisionNote: '' };

export default function RoadmapView({
  profile,
  stats,
  streakDays,
  activityLog,
  sections,
  sectionStatsMap,
  currentSection,
  selectedSectionId,
  onSelectSection,
  searchQuery,
  onSearchChange,
  difficultyFilter,
  onDifficultyFilterChange,
  statusFilter,
  onStatusFilterChange,
  progress,
  notes,
  aiCache,
  aiLoadingId,
  aiErrors,
  interviewChats,
  interviewLoadingId,
  interviewErrors,
  aiConfig,
  expandedQuestionId,
  onToggleExpand,
  onCycleStatus,
  onSetExactStatus,
  onUpdateNote,
  onDeleteQuestion,
  onGenerateAiExplanation,
  onStartOrSendInterview,
  onResetInterview,
  onCopyPrompt,
  onOpenAiSectionModal,
  onAiExpandExistingSection,
  isExpandingSectionId,
  onGoToSettings,
  density,
  isDark,
  accent,
  styles
}) {
  const { bgCard, bgSubtle, textMuted } = styles;
  const isCompact = density === 'compact';

  const deferredSearch = useDeferredValue(searchQuery);

  const firstName = useMemo(() => {
    const trimmed = (profile.name || 'Developer').trim();
    return trimmed.split(/\s+/)[0] || 'Developer';
  }, [profile.name]);

  const solvedToday = useMemo(() => {
    const todayKey = getLocalDateKey();
    return activityLog[todayKey] || 0;
  }, [activityLog]);

  const heatmapWeeks = useMemo(() => buildLast16WeeksGrid(activityLog), [activityLog]);

  const sectionDropdownOptions = useMemo(
    () =>
      sections.map((sec) => {
        const sStat = sectionStatsMap.get(sec.id);
        return {
          value: sec.id,
          label: `${sec.isAiGenerated ? '[AI] ' : ''}${sec.title}`,
          meta: `${sStat?.solved || 0} / ${sStat?.total || 0} solved`
        };
      }),
    [sections, sectionStatsMap]
  );

  const difficultyOptions = useMemo(
    () => [
      { value: 'ALL', label: 'All Levels' },
      { value: 'Easy', label: 'Easy' },
      { value: 'Medium', label: 'Medium' },
      { value: 'Hard', label: 'Hard' }
    ],
    []
  );

  const statusOptions = useMemo(
    () => [
      { value: 'ALL', label: 'All Status' },
      { value: 'solved', label: 'Solved' },
      { value: 'revisit', label: 'Revisit' },
      { value: 'unsolved', label: 'Unsolved' }
    ],
    []
  );

  const filteredQuestions = useMemo(() => {
    if (!currentSection) return [];
    const qLower = deferredSearch.trim().toLowerCase();
    return currentSection.questions.filter((q) => {
      if (qLower) {
        const matchTitle = q.title.toLowerCase().includes(qLower);
        const matchPattern = q.pattern && q.pattern.toLowerCase().includes(qLower);
        if (!matchTitle && !matchPattern) return false;
      }
      if (difficultyFilter !== 'ALL' && q.difficulty !== difficultyFilter) return false;
      const currentStatus = progress[q.id] || 'unsolved';
      if (statusFilter !== 'ALL' && currentStatus !== statusFilter) return false;
      return true;
    });
  }, [currentSection, deferredSearch, difficultyFilter, statusFilter, progress]);

  if (!currentSection) return null;

  const currentStat = sectionStatsMap.get(currentSection.id);

  // Circular ring geometry
  const ringRadius = 34;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (stats.percent / 100) * ringCircumference;

  const getCellStyle = (cell) => {
    if (cell.isFuture) return { backgroundColor: 'transparent', opacity: 0 };
    if (cell.count <= 0) return { backgroundColor: isDark ? '#27272a' : '#e5e7eb' };
    if (cell.count === 1) return { backgroundColor: `${accent}66` };
    if (cell.count === 2) return { backgroundColor: `${accent}99` };
    if (cell.count === 3) return { backgroundColor: `${accent}cc` };
    return { backgroundColor: accent };
  };

  return (
    <div className="animate-view-enter space-y-6">
      {/* =====================================================================
          1. SPACIOUS TOP FLASH CARDS (REAL DATA ONLY)
         ===================================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4">
        {/* Flash Card 1: Circular Ring + Greeting */}
        <div
          className={`xl:col-span-4 rounded-3xl border transition-transform duration-200 hover:-translate-y-0.5 flex items-center gap-4 ${
            isCompact ? 'p-4' : 'p-5 sm:p-6'
          } ${bgCard}`}
        >
          <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 84 84">
              <circle
                cx="42"
                cy="42"
                r={ringRadius}
                fill="none"
                stroke={isDark ? '#27272a' : '#e5e7eb'}
                strokeWidth="6"
              />
              <circle
                cx="42"
                cy="42"
                r={ringRadius}
                fill="none"
                stroke={accent}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-all duration-500"
              />
            </svg>
            <span className="absolute text-sm font-bold tracking-tight">{stats.percent}%</span>
          </div>

          <div className="min-w-0">
            <h2 className="text-lg font-bold tracking-tight truncate">Hello, {firstName}</h2>
            <p className={`text-xs mt-0.5 leading-relaxed ${textMuted}`}>
              {getMotivationLine(stats.percent, stats.solved)}
            </p>
            <p className={`text-xs mt-2 ${textMuted}`}>
              <strong className={isDark ? 'text-zinc-100' : 'text-slate-900'}>
                {stats.solved}
              </strong>{' '}
              of {stats.total} solved <span className="mx-1 opacity-50">/</span> {profile.targetLpa}
            </p>
          </div>
        </div>

        {/* Flash Card 2: Featured Accent Card (Streak & Today + Quick AI Action) */}
        <div
          className={`xl:col-span-3 rounded-3xl text-white flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 shadow-sm ${
            isCompact ? 'p-4' : 'p-5 sm:p-6'
          }`}
          style={{
            background: `linear-gradient(135deg, ${accent} 0%, ${accent}dd 100%)`
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-90 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5" />
              Daily Streak
            </span>
            <button
              type="button"
              onClick={onOpenAiSectionModal}
              className="px-2.5 py-1 rounded-full bg-white text-zinc-900 text-[11px] font-semibold flex items-center gap-1 shadow-sm hover:opacity-95 transition"
            >
              <Wand2 className="w-3 h-3" />
              <span>AI Section</span>
            </button>
          </div>

          <div className="mt-3 flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-bold tracking-tight">{streakDays}</span>
              <span className="text-xs opacity-90">days</span>
            </div>
            <span className="text-xs font-medium opacity-90">{solvedToday} solved today</span>
          </div>
        </div>

        {/* Flash Card 3: Difficulty Breakdown */}
        <div
          className={`xl:col-span-2 rounded-3xl border flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 ${
            isCompact ? 'p-4' : 'p-5'
          } ${bgCard}`}
        >
          <span className={`text-xs font-medium ${textMuted}`}>Difficulty</span>
          <div className="space-y-2.5 mt-2">
            {[
              { label: 'Easy', color: '#10b981', text: 'text-emerald-500', data: stats.diff.Easy },
              { label: 'Med', color: '#f59e0b', text: 'text-amber-500', data: stats.diff.Medium },
              { label: 'Hard', color: '#f43f5e', text: 'text-rose-500', data: stats.diff.Hard }
            ].map((d) => {
              const pct = d.data.total > 0 ? Math.round((d.data.solved / d.data.total) * 100) : 0;
              return (
                <div key={d.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-semibold ${d.text}`}>{d.label}</span>
                    <span className="font-semibold">
                      {d.data.solved}
                      <span className={`font-normal ${textMuted}`}>/{d.data.total}</span>
                    </span>
                  </div>
                  <div className={`w-full h-1 rounded-full overflow-hidden ${isDark ? 'bg-zinc-800' : 'bg-slate-200/80'}`}>
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: d.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Flash Card 4: Last 16 Weeks Daily Heatmap */}
        <div
          className={`xl:col-span-3 rounded-3xl border flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 ${
            isCompact ? 'p-4' : 'p-5'
          } ${bgCard}`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-medium ${textMuted}`}>Last 16 weeks</span>
            <span className={`text-[11px] ${textMuted}`}>Daily solves</span>
          </div>

          <div className="overflow-x-auto">
            <div className="inline-flex gap-1">
              {heatmapWeeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-1">
                  {week.map((cell) => (
                    <div
                      key={cell.key}
                      className="w-2.5 h-2.5 rounded-[2px]"
                      style={getCellStyle(cell)}
                      title={cell.isFuture ? '' : `${cell.key}: ${cell.count} solved`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          2. SEARCH & CUSTOM ANIMATED DROPDOWNS + SECTION CONTEXT
         ===================================================================== */}
      <div className={`rounded-3xl border space-y-4 ${isCompact ? 'p-4' : 'p-5 sm:p-6'} ${bgCard}`}>
        {/* Top Row: Pill Search + Custom Dropdowns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          {/* Custom Section Dropdown */}
          <div className="lg:col-span-5">
            <CustomDropdown
              labelPrefix="Topic:"
              value={selectedSectionId}
              options={sectionDropdownOptions}
              onChange={onSelectSection}
              isDark={isDark}
              accent={accent}
              menuWidthClass="w-full"
            />
          </div>

          {/* Pill Search Bar */}
          <div className="lg:col-span-3 relative">
            <Search className={`w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 ${textMuted}`} />
            <input
              type="text"
              maxLength={100}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search questions or patterns..."
              className={`w-full rounded-full border pl-10 pr-4 py-2.5 text-xs sm:text-sm outline-none transition ${
                isDark
                  ? 'bg-zinc-900 border-zinc-800 text-zinc-100 placeholder-zinc-500 focus:border-zinc-700'
                  : 'bg-[#f7f7f9] border-black/[0.06] text-slate-900 placeholder-slate-400 focus:bg-white focus:border-black/15'
              }`}
            />
          </div>

          {/* Difficulty & Status Custom Dropdowns */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-2.5">
            <CustomDropdown
              labelPrefix="Level:"
              value={difficultyFilter}
              options={difficultyOptions}
              onChange={onDifficultyFilterChange}
              isDark={isDark}
              accent={accent}
            />
            <CustomDropdown
              labelPrefix="Status:"
              value={statusFilter}
              options={statusOptions}
              onChange={onStatusFilterChange}
              isDark={isDark}
              accent={accent}
            />
          </div>
        </div>

        {/* Section Details & Sleek Progress Bar */}
        <div className={`pt-4 border-t ${isDark ? 'border-zinc-800/80' : 'border-black/[0.06]'}`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
                  style={{ backgroundColor: `${accent}18`, color: accent }}
                >
                  {currentSection.subtitle}
                </span>
                <span className="text-xs sm:text-sm font-medium">{currentSection.objective}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onAiExpandExistingSection(currentSection)}
                disabled={isExpandingSectionId === currentSection.id}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border flex items-center gap-1.5 transition hover:opacity-85 disabled:opacity-50 ${bgSubtle}`}
                style={{ borderColor: `${accent}50`, color: accent }}
              >
                {isExpandingSectionId === currentSection.id ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Adding 5 Qs...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>+5 AI Questions</span>
                  </>
                )}
              </button>
              <span className="text-xs font-semibold" style={{ color: accent }}>
                {currentStat?.solved || 0}/{currentStat?.total || 0} ({currentStat?.percent || 0}%)
              </span>
            </div>
          </div>

          <div
            className={`w-full h-1.5 rounded-full overflow-hidden mb-3.5 ${
              isDark ? 'bg-zinc-800' : 'bg-slate-200/80'
            }`}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${currentStat?.percent || 0}%`, backgroundColor: accent }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`text-xs font-medium mr-1 ${textMuted}`}>Patterns:</span>
            {currentSection.patterns.map((pat, idx) => {
              const isActivePat = searchQuery.toLowerCase() === pat.toLowerCase();
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSearchChange(isActivePat ? '' : pat)}
                  className={`text-xs px-3 py-1 rounded-full border font-medium transition hover:opacity-85 ${bgSubtle}`}
                  style={isActivePat ? { borderColor: accent, color: accent } : undefined}
                >
                  {pat}
                </button>
              );
            })}
          </div>

          {currentSection.javaFocus && (
            <p className={`text-xs mt-3 ${textMuted}`}>
              <strong className={isDark ? 'text-zinc-200' : 'text-slate-800'}>Java 17 Focus:</strong>{' '}
              {currentSection.javaFocus}
            </p>
          )}
        </div>
      </div>

      {/* =====================================================================
          3. TOPIC-WISE QUESTION LIST
         ===================================================================== */}
      <div className={isCompact ? 'space-y-2' : 'space-y-3'}>
        {filteredQuestions.length === 0 ? (
          <div className={`rounded-3xl border p-10 text-center ${bgCard}`}>
            <p className="font-semibold text-base mb-1">No topics match your current filter</p>
            <p className={`text-sm ${textMuted}`}>
              Try clearing your search filter or add new topics in Settings.
            </p>
          </div>
        ) : (
          filteredQuestions.map((question) => (
            <QuestionRow
              key={question.id}
              question={question}
              sectionId={currentSection.id}
              sectionTitle={currentSection.title}
              isCustomSection={currentSection.isCustom}
              status={progress[question.id] || 'unsolved'}
              isExpanded={expandedQuestionId === question.id}
              qNote={notes[question.id] || EMPTY_NOTE}
              cachedExplanation={aiCache[question.id]}
              isAiLoading={aiLoadingId === question.id}
              aiError={aiErrors[question.id]}
              interviewChat={interviewChats[question.id]}
              isInterviewLoading={interviewLoadingId === question.id}
              interviewError={interviewErrors[question.id]}
              defaultExperience={profile.experience}
              aiProvider={aiConfig.provider}
              hasApiKey={Boolean(aiConfig.apiKey)}
              density={density}
              isDark={isDark}
              accent={accent}
              styles={styles}
              onToggleExpand={onToggleExpand}
              onCycleStatus={onCycleStatus}
              onSetExactStatus={onSetExactStatus}
              onUpdateNote={onUpdateNote}
              onDeleteQuestion={onDeleteQuestion}
              onGenerateAiExplanation={onGenerateAiExplanation}
              onStartOrSendInterview={onStartOrSendInterview}
              onResetInterview={onResetInterview}
              onCopyPrompt={onCopyPrompt}
              onGoToSettings={onGoToSettings}
            />
          ))
        )}
      </div>
    </div>
  );
}
