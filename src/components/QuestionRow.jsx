import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ExternalLink,
  Youtube,
  Loader2,
  AlertCircle,
  Trash2,
  MessageSquare,
  Copy,
  Send,
  Lightbulb,
  Flag
} from 'lucide-react';
import { getQuestionLinks } from '../utils/links';
import { buildDsaInterviewerPrompt } from '../services/aiService';

function getDifficultyBadge(diff, isDark) {
  if (diff === 'Easy') {
    return isDark
      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (diff === 'Medium') {
    return isDark
      ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
      : 'bg-amber-50 text-amber-700 border-amber-200';
  }
  return isDark
    ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
    : 'bg-rose-50 text-rose-700 border-rose-200';
}

const QuestionRow = React.memo(function QuestionRow({
  question,
  sectionId,
  sectionTitle,
  isCustomSection,
  status,
  isExpanded,
  qNote,
  cachedExplanation,
  isAiLoading,
  aiError,
  interviewChat,
  isInterviewLoading,
  interviewError,
  defaultExperience,
  aiProvider,
  hasApiKey,
  density,
  isDark,
  accent,
  styles,
  onToggleExpand,
  onCycleStatus,
  onSetExactStatus,
  onUpdateNote,
  onDeleteQuestion,
  onGenerateAiExplanation,
  onStartOrSendInterview,
  onResetInterview,
  onCopyPrompt,
  onGoToSettings
}) {
  const { bgCard, bgSubtle, textMuted, inputStyle } = styles;
  const isCompact = density === 'compact';
  const links = isExpanded ? getQuestionLinks(question) : null;

  const [aiMode, setAiMode] = useState('hinglish'); // 'hinglish' | 'interviewer'
  const [interviewExp, setInterviewExp] = useState(() =>
    sectionId.startsWith('sde2-') ? '4-6 years experience (SDE II)' : defaultExperience || '1-2 years experience'
  );
  const [interviewLang, setInterviewLang] = useState('Java 17');
  const [interviewInput, setInterviewInput] = useState('');

  const messages = interviewChat || [];

  const handleSendAnswer = (e) => {
    if (e) e.preventDefault();
    const trimmed = interviewInput.trim();
    if (!trimmed || isInterviewLoading) return;
    setInterviewInput('');
    onStartOrSendInterview(question, trimmed, {
      experience: interviewExp,
      language: interviewLang,
      sectionTitle
    });
  };

  const handleCopyInterviewerPrompt = () => {
    const promptText = buildDsaInterviewerPrompt({
      experience: interviewExp,
      language: interviewLang,
      questionTitle: question.title,
      difficulty: question.difficulty,
      sectionTitle
    });
    onCopyPrompt(promptText);
  };

  return (
    <div
      className={`question-card rounded-2xl border transition-all duration-200 overflow-hidden ${bgCard}`}
      style={isExpanded ? { borderColor: accent } : undefined}
    >
      {/* Collapsed Row */}
      <div
        onClick={() => onToggleExpand(question.id)}
        className={`${isCompact ? 'p-3 sm:p-3.5' : 'p-4 sm:p-5'} flex items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
          isDark ? 'hover:bg-zinc-900/50' : 'hover:bg-slate-50/80'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={(e) => onCycleStatus(e, question.id)}
            className="p-1 rounded-lg transition-transform active:scale-90 shrink-0"
            title="Click to cycle: Unsolved -> Solved -> Revisit"
          >
            {status === 'solved' ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-500" />
            ) : status === 'revisit' ? (
              <RotateCcw className="w-6 h-6 text-amber-500" />
            ) : (
              <Circle className={`w-6 h-6 ${textMuted}`} />
            )}
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-xs font-mono font-bold ${textMuted}`}>
                #{String(question.num).padStart(2, '0')}
              </span>
              <h3
                className={`font-semibold text-sm sm:text-base truncate ${
                  status === 'solved' ? 'line-through opacity-75' : ''
                }`}
              >
                {question.title}
              </h3>
            </div>
            {(question.pattern || qNote.javaDs || cachedExplanation || messages.length > 0) && (
              <div className="flex items-center gap-2 flex-wrap mt-0.5">
                {question.pattern && (
                  <span className={`text-[11px] font-medium px-1.5 py-0.5 rounded border ${bgSubtle} ${textMuted}`}>
                    {question.pattern}
                  </span>
                )}
                {qNote.javaDs && (
                  <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400">
                    Java: {qNote.javaDs}
                  </span>
                )}
                {cachedExplanation && (
                  <span className="text-[11px] font-medium flex items-center gap-1" style={{ color: accent }}>
                    <Sparkles className="w-3 h-3" /> Hinglish Saved
                  </span>
                )}
                {messages.length > 0 && (
                  <span className="text-[11px] font-medium flex items-center gap-1 text-emerald-500">
                    <MessageSquare className="w-3 h-3" /> Mock Round ({messages.length})
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <span
            className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${getDifficultyBadge(
              question.difficulty,
              isDark
            )}`}
          >
            {question.difficulty}
          </span>
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${bgSubtle}`}>
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" style={{ color: accent }} />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </div>
        </div>
      </div>

      {/* Expanded Drawer */}
      {isExpanded && links && (
        <div
          className={`p-4 sm:p-5 border-t space-y-5 ${
            isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50/90 border-slate-200'
          }`}
        >
          {/* Status Quick Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-xs font-semibold ${textMuted}`}>Mark Status:</span>
              {[
                { id: 'unsolved', label: 'Unsolved', color: 'border-zinc-500 text-zinc-400' },
                { id: 'solved', label: 'Solved', color: 'border-emerald-500 text-emerald-500 bg-emerald-500/10' },
                { id: 'revisit', label: 'Revisit (2d/7d)', color: 'border-amber-500 text-amber-500 bg-amber-500/10' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSetExactStatus(question.id, opt.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border transition ${
                    status === opt.id ? opt.color : `${bgSubtle} opacity-70 hover:opacity-100`
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {isCustomSection && (
              <button
                type="button"
                onClick={() => onDeleteQuestion(sectionId, question.id)}
                className="text-xs text-rose-500 hover:underline flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove Topic
              </button>
            )}
          </div>

          {/* 1. Practice Platforms & YouTube Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <ExternalLink className="w-3.5 h-3.5" style={{ color: accent }} />
              Practice Platforms & YouTube Explanations
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
              <a
                href={links.leetcode}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold text-white shadow-sm hover:opacity-90 transition"
                style={{ backgroundColor: accent }}
              >
                <span>LeetCode</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={links.gfg}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border hover:opacity-85 transition ${bgCard}`}
              >
                <span className="text-emerald-500 font-bold">GFG</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={links.neetcode}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border hover:opacity-85 transition ${bgCard}`}
              >
                <span>NeetCode</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={links.striver}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border hover:opacity-85 transition ${bgCard}`}
              >
                <span>Striver A2Z</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={links.code360}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border hover:opacity-85 transition ${bgCard}`}
              >
                <span>Code360</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={links.ytStriver}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border hover:opacity-85 transition ${bgCard}`}
              >
                <Youtube className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span>YT Java</span>
              </a>
              <a
                href={links.ytNeetcode}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border hover:opacity-85 transition ${bgCard}`}
              >
                <Youtube className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span>YT Pattern</span>
              </a>
              <a
                href={links.ytJavaHindi}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border hover:opacity-85 transition ${bgCard}`}
              >
                <Youtube className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span>YT Hinglish</span>
              </a>
            </div>
          </div>

          {/* 2. Dynamic BYOK AI Analysis: Hinglish Explainer + Strict Mock Interviewer */}
          <div
            className={`rounded-2xl border p-4 space-y-3 ${
              isDark ? 'bg-zinc-900/90 border-zinc-800' : 'bg-white border-slate-200'
            }`}
          >
            {/* Header + Mode Switcher */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
              <div>
                <h4 className="text-sm font-bold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" style={{ color: accent }} />
                  AI Analysis &amp; Mock Interviewer
                </h4>
                <p className={`text-xs ${textMuted}`}>
                  Powered by your API key ({aiProvider.toUpperCase()}) • Hinglish breakdown or strict 25-min mock interview
                </p>
              </div>

              <div className={`flex p-1 rounded-xl border self-start md:self-auto ${bgSubtle}`}>
                <button
                  type="button"
                  onClick={() => setAiMode('hinglish')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                    aiMode === 'hinglish' ? 'text-white shadow-sm' : textMuted
                  }`}
                  style={aiMode === 'hinglish' ? { backgroundColor: accent } : undefined}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Hinglish Explainer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAiMode('interviewer')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                    aiMode === 'interviewer' ? 'text-white shadow-sm' : textMuted
                  }`}
                  style={aiMode === 'interviewer' ? { backgroundColor: accent } : undefined}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Mock Interviewer</span>
                </button>
              </div>
            </div>

            {/* MODE A: HINGLISH EXPLAINER */}
            {aiMode === 'hinglish' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-end gap-2">
                  {!hasApiKey && (
                    <button
                      type="button"
                      onClick={onGoToSettings}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-amber-500/40 text-amber-500 hover:bg-amber-500/10"
                    >
                      Add API Key in Settings
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onGenerateAiExplanation(question, Boolean(cachedExplanation))}
                    disabled={isAiLoading}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 shadow-sm disabled:opacity-50 transition"
                    style={{ backgroundColor: accent }}
                  >
                    {isAiLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>AI Explaining...</span>
                      </>
                    ) : cachedExplanation ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Regenerate Example</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Explain in Hinglish</span>
                      </>
                    )}
                  </button>
                </div>

                {aiError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">{aiError}</p>
                      <button type="button" onClick={onGoToSettings} className="underline mt-1 font-bold">
                        Open Settings to configure API Key
                      </button>
                    </div>
                  </div>
                )}

                {cachedExplanation ? (
                  <div
                    className={`p-3.5 rounded-xl border text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                      isDark ? 'bg-zinc-950 border-zinc-800 text-zinc-200' : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    {cachedExplanation}
                  </div>
                ) : (
                  !aiError &&
                  !isAiLoading && (
                    <p className={`text-xs italic ${textMuted}`}>
                      Click "Explain in Hinglish" to get a custom Hinglish breakdown + step-by-step example without spoiling the solution.
                    </p>
                  )
                )}
              </div>
            )}

            {/* MODE B: STRICT MOCK INTERVIEWER */}
            {aiMode === 'interviewer' && (
              <div className="space-y-3">
                {/* Interview Controls */}
                <div className={`p-3 rounded-xl border flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 ${bgSubtle}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={interviewExp}
                      onChange={(e) => setInterviewExp(e.target.value)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium outline-none ${inputStyle}`}
                      aria-label="Experience level"
                    >
                      <option value="fresher">Fresher</option>
                      <option value="1-2 years experience">1-2 Years Exp</option>
                      <option value="4-6 years experience (SDE II)">4-6 Years (SDE II)</option>
                    </select>
                    <select
                      value={interviewLang}
                      onChange={(e) => setInterviewLang(e.target.value)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium outline-none ${inputStyle}`}
                      aria-label="Coding language"
                    >
                      <option value="Java 17">Java 17</option>
                      <option value="Java">Java</option>
                      <option value="Python">Python</option>
                      <option value="C++">C++</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyInterviewerPrompt}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 hover:opacity-85 transition ${bgCard}`}
                      title="Copy strict interviewer prompt to paste into ChatGPT, Gemini, or Claude"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Prompt</span>
                    </button>

                    {messages.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onResetInterview(question.id)}
                        disabled={isInterviewLoading}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 hover:opacity-85 transition ${bgCard}`}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    )}

                    {messages.length === 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          onStartOrSendInterview(question, null, {
                            experience: interviewExp,
                            language: interviewLang,
                            sectionTitle
                          })
                        }
                        disabled={isInterviewLoading}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 shadow-sm disabled:opacity-50 transition"
                        style={{ backgroundColor: accent }}
                      >
                        {isInterviewLoading ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Starting Round...</span>
                          </>
                        ) : (
                          <>
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>Start 25-Min Mock Round</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {interviewError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">{interviewError}</p>
                      <button type="button" onClick={onGoToSettings} className="underline mt-1 font-bold">
                        Open Settings to configure API Key
                      </button>
                    </div>
                  </div>
                )}

                {messages.length === 0 && !isInterviewLoading && (
                  <div className={`p-3 rounded-xl border text-xs space-y-1 ${bgSubtle}`}>
                    <p className="font-semibold">Strict Interviewer Rules:</p>
                    <p className={textMuted}>
                      1. Gives ONE problem with input/output/example (aim for 25 mins). 2. Never spoils code; gives one smallest hint only if asked. 3. Quizzes complexity, dry-run, edge cases, and a follow-up. 4. Say "end" to get scored 1-4 on problem solving, code quality, communication, and testing.
                    </p>
                  </div>
                )}

                {messages.length > 0 && (
                  <div className="space-y-3">
                    {/* Chat Transcript */}
                    <div
                      className={`max-h-96 overflow-y-auto space-y-2.5 p-3 rounded-xl border ${
                        isDark ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      {messages.map((msg, idx) => {
                        const isAssistant = msg.role === 'assistant';
                        return (
                          <div
                            key={idx}
                            className={`p-3 rounded-xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap border ${
                              isAssistant
                                ? isDark
                                  ? 'bg-zinc-900 border-zinc-800 text-zinc-100'
                                  : 'bg-white border-slate-200 text-slate-900'
                                : isDark
                                ? 'bg-zinc-800/60 border-zinc-700 text-zinc-100 ml-6'
                                : 'bg-slate-200/70 border-slate-300 text-slate-900 ml-6'
                            }`}
                          >
                            <div
                              className="text-[11px] font-bold uppercase tracking-wider mb-1"
                              style={isAssistant ? { color: accent } : undefined}
                            >
                              {isAssistant ? 'Interviewer' : 'You'}
                            </div>
                            {msg.content}
                          </div>
                        );
                      })}
                      {isInterviewLoading && (
                        <div className={`p-3 rounded-xl text-xs flex items-center gap-2 ${textMuted}`}>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" style={{ color: accent }} />
                          <span>Interviewer is reviewing your response...</span>
                        </div>
                      )}
                    </div>

                    {/* Quick Interview Actions + Answer Input */}
                    <form onSubmit={handleSendAnswer} className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={isInterviewLoading}
                          onClick={() =>
                            onStartOrSendInterview(
                              question,
                              'I am stuck, please give me one smallest hint.',
                              { experience: interviewExp, language: interviewLang, sectionTitle }
                            )
                          }
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border flex items-center gap-1 hover:opacity-85 disabled:opacity-50 ${bgSubtle}`}
                        >
                          <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                          <span>Ask for Hint</span>
                        </button>
                        <button
                          type="button"
                          disabled={isInterviewLoading}
                          onClick={() =>
                            onStartOrSendInterview(question, 'end', {
                              experience: interviewExp,
                              language: interviewLang,
                              sectionTitle
                            })
                          }
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border flex items-center gap-1 hover:opacity-85 disabled:opacity-50 ${bgSubtle}`}
                          style={{ borderColor: `${accent}60`, color: accent }}
                        >
                          <Flag className="w-3.5 h-3.5" />
                          <span>End &amp; Score (1-4)</span>
                        </button>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2">
                        <textarea
                          rows={3}
                          maxLength={4000}
                          value={interviewInput}
                          onChange={(e) => setInterviewInput(e.target.value)}
                          onKeyDown={(e) => {
                            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                              handleSendAnswer(e);
                            }
                          }}
                          placeholder="Share your approach, Java code, time/space complexity, or dry-run... (Ctrl+Enter to send)"
                          className={`flex-1 rounded-xl border px-3 py-2 text-xs sm:text-sm outline-none resize-y ${inputStyle}`}
                        />
                        <button
                          type="submit"
                          disabled={isInterviewLoading || !interviewInput.trim()}
                          className="px-4 py-2 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50 sm:self-end"
                          style={{ backgroundColor: accent }}
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Send</span>
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 3. Java 17 Implementation & Revision Log */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className={`block text-xs font-semibold mb-1 ${textMuted}`}>
                Java 17 Data Structures Used
              </label>
              <input
                type="text"
                maxLength={300}
                value={qNote.javaDs}
                onChange={(e) => onUpdateNote(question.id, 'javaDs', e.target.value)}
                placeholder="e.g. HashMap, ArrayDeque, PriorityQueue"
                className={`w-full rounded-xl border px-3 py-2 text-xs outline-none ${inputStyle}`}
              />
            </div>
            <div>
              <label className={`block text-xs font-semibold mb-1 ${textMuted}`}>
                Time & Space Complexity
              </label>
              <input
                type="text"
                maxLength={200}
                value={qNote.complexity}
                onChange={(e) => onUpdateNote(question.id, 'complexity', e.target.value)}
                placeholder="e.g. Time: O(N), Space: O(N)"
                className={`w-full rounded-xl border px-3 py-2 text-xs outline-none ${inputStyle}`}
              />
            </div>
            <div>
              <label className={`block text-xs font-semibold mb-1 ${textMuted}`}>
                Key Mistake / Spaced Revision Note
              </label>
              <input
                type="text"
                maxLength={1000}
                value={qNote.revisionNote}
                onChange={(e) => onUpdateNote(question.id, 'revisionNote', e.target.value)}
                placeholder="e.g. Watch integer overflow; revisit in 2 days"
                className={`w-full rounded-xl border px-3 py-2 text-xs outline-none ${inputStyle}`}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default QuestionRow;
