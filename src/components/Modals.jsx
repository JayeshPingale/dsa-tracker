import React from 'react';
import { Wand2, X, Loader2, Sparkles, Brain } from 'lucide-react';
import { AI_SECTION_PRESETS, FIVE_STEP_METHOD } from '../data/roadmapData';

export const AiSectionModal = React.memo(function AiSectionModal({
  isOpen,
  isGenerating,
  aiGenPrompt,
  setAiGenPrompt,
  aiGenCount,
  setAiGenCount,
  aiGenError,
  hasApiKey,
  onClose,
  onSubmit,
  onGoToSettings,
  accent,
  styles
}) {
  if (!isOpen) return null;
  const { bgCard, bgSubtle, textMuted, inputStyle } = styles;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={() => !isGenerating && onClose()}
    >
      <div
        className={`max-w-lg w-full rounded-2xl border p-5 sm:p-6 shadow-2xl ${bgCard}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Wand2 className="w-5 h-5" style={{ color: accent }} />
            AI Auto-Create Section & Topics
          </h3>
          <button
            type="button"
            onClick={() => !isGenerating && onClose()}
            className={`p-1.5 rounded-lg border ${bgSubtle}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className={`text-xs mb-3 ${textMuted}`}>
          Pick a preset or type any topic (Core Java, Spring Boot, Microservices, SQL). AI will generate the entire section and questions automatically.
        </p>

        <div className="flex flex-wrap gap-1.5 mb-3">
          {AI_SECTION_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setAiGenPrompt(preset.prompt)}
              className={`text-xs px-2.5 py-1 rounded-lg border font-medium flex items-center gap-1 ${bgSubtle}`}
              style={aiGenPrompt === preset.prompt ? { borderColor: accent, color: accent } : undefined}
            >
              <Sparkles className="w-3 h-3 shrink-0" />
              <span>{preset.label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className={`block text-xs font-semibold mb-1 ${textMuted}`}>Topic / Skill Name *</label>
            <textarea
              rows={2}
              required
              maxLength={600}
              value={aiGenPrompt}
              onChange={(e) => setAiGenPrompt(e.target.value)}
              placeholder="e.g. Spring Boot 3, REST APIs, Security & Microservices"
              className={`w-full rounded-xl border px-3 py-2 text-sm outline-none resize-none ${inputStyle}`}
            />
          </div>

          <div>
            <label className={`block text-xs font-semibold mb-1 ${textMuted}`}>How many questions/topics?</label>
            <select
              value={aiGenCount}
              onChange={(e) => setAiGenCount(Number(e.target.value))}
              className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${inputStyle}`}
            >
              <option value={5}>5 Questions</option>
              <option value={10}>10 Questions</option>
              <option value={15}>15 Questions</option>
              <option value={20}>20 Questions</option>
            </select>
          </div>

          {aiGenError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
              <p className="font-semibold">{aiGenError}</p>
              {!hasApiKey && (
                <button
                  type="button"
                  onClick={onGoToSettings}
                  className="underline font-bold mt-1"
                >
                  Go to Settings to add API Key
                </button>
              )}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={isGenerating}
              onClick={onClose}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border ${bgSubtle}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isGenerating}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 shadow-md disabled:opacity-50"
              style={{ backgroundColor: accent }}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Auto-Create Section</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});

export const FiveStepMethodModal = React.memo(function FiveStepMethodModal({
  isOpen,
  onClose,
  accent,
  styles
}) {
  if (!isOpen) return null;
  const { bgCard, bgSubtle, textMuted } = styles;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className={`max-w-lg w-full rounded-2xl border p-5 sm:p-6 shadow-2xl ${bgCard}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Brain className="w-5 h-5" style={{ color: accent }} />
            The 5-Step Java DSA Method
          </h3>
          <button
            type="button"
            onClick={onClose}
            className={`p-1.5 rounded-lg border ${bgSubtle}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          {FIVE_STEP_METHOD.map((item) => (
            <div key={item.step} className={`p-3 rounded-xl border ${bgSubtle}`}>
              <h4 className="font-bold text-xs sm:text-sm" style={{ color: accent }}>
                {item.step}
              </h4>
              <p className={`text-xs mt-1 leading-relaxed ${textMuted}`}>{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-zinc-700/30 flex items-center justify-between text-xs">
          <span className={textMuted}>Give 30–40 mins for Medium before viewing hints.</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl font-bold text-white"
            style={{ backgroundColor: accent }}
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
});
