import React, { useState } from 'react';
import {
  User,
  Sparkles,
  Palette,
  Moon,
  Sun,
  FileSpreadsheet,
  Download,
  Upload,
  Wand2,
  Loader2,
  AlertCircle,
  Trash2,
  BookOpen,
  Plus,
  Check,
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowLeft,
  Database
} from 'lucide-react';
import { ACCENT_PRESETS, AI_SECTION_PRESETS } from '../data/roadmapData';

export default function SettingsView({
  profile,
  setProfile,
  aiConfig,
  onUpdateAiConfig,
  onClearApiKey,
  theme,
  onToggleBaseTheme,
  onChangeAccent,
  onChangeDensity,
  onToggleReduceMotion,
  sections,
  aiGenPrompt,
  setAiGenPrompt,
  aiGenCount,
  setAiGenCount,
  isGeneratingSection,
  isExpandingSectionId,
  aiGenError,
  onAiGenerateSection,
  onAiExpandExistingSection,
  onDeleteCustomSection,
  onAddCustomSection,
  onAddCustomQuestion,
  onExportExcel,
  onExportJson,
  onImportJson,
  onBackToRoadmap,
  onNotify,
  isDark,
  accent,
  styles
}) {
  const { bgCard, bgSubtle, textMuted, inputStyle } = styles;

  const [settingsTab, setSettingsTab] = useState('profile');
  const [showApiKey, setShowApiKey] = useState(false);

  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [targetSectionForQ, setTargetSectionForQ] = useState(sections[0]?.id || 'month-1');
  const [newQTitle, setNewQTitle] = useState('');
  const [newQDifficulty, setNewQDifficulty] = useState('Medium');
  const [newQLcUrl, setNewQLcUrl] = useState('');
  const [newQYtUrl, setNewQYtUrl] = useState('');

  const handleManualQuestionSubmit = (e) => {
    e.preventDefault();
    const ok = onAddCustomQuestion({
      sectionId: targetSectionForQ,
      title: newQTitle,
      difficulty: newQDifficulty,
      customLcUrl: newQLcUrl,
      customYtUrl: newQYtUrl
    });
    if (ok) {
      setNewQTitle('');
      setNewQLcUrl('');
      setNewQYtUrl('');
    }
  };

  const handleManualSectionSubmit = (e) => {
    e.preventDefault();
    if (!newSectionTitle.trim()) return;
    const newId = onAddCustomSection({ title: newSectionTitle });
    if (newId) {
      setTargetSectionForQ(newId);
      setNewSectionTitle('');
    }
  };

  const navItems = [
    { id: 'profile', label: 'Profile', Icon: User },
    { id: 'appearance', label: 'Appearance', Icon: Palette },
    { id: 'ai', label: 'AI & Builder', Icon: Sparkles },
    { id: 'topics', label: 'Manual Topics', Icon: BookOpen },
    { id: 'data', label: 'Data & Export', Icon: Database }
  ];

  const initial = ((profile.name || 'J').trim()[0] || 'J').toUpperCase();

  return (
    <div className="animate-view-enter space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Settings</h2>
          <p className={`text-xs ${textMuted}`}>
            Everything is saved locally in your browser.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToRoadmap}
          className={`px-3.5 py-2 rounded-full border text-xs font-medium flex items-center gap-1.5 transition hover:opacity-85 ${bgCard}`}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Roadmap</span>
        </button>
      </div>

      {/* Sidebar + Content Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Navigation Panel */}
        <aside className={`lg:col-span-3 rounded-3xl border p-2.5 space-y-1 ${bgCard}`}>
          {navItems.map(({ id, label, Icon }) => {
            const isActive = settingsTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSettingsTab(id)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-medium transition-all text-left ${
                  isActive
                    ? isDark
                      ? 'bg-zinc-100 text-zinc-950 font-semibold shadow-sm'
                      : 'bg-zinc-900 text-white font-semibold shadow-sm'
                    : `${textMuted} hover:opacity-85`
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </aside>

        {/* Right Panel */}
        <div className="lg:col-span-9 space-y-5">
          {/* TAB 1: PROFILE */}
          {settingsTab === 'profile' && (
            <div className={`rounded-3xl border p-6 sm:p-7 space-y-6 ${bgCard}`}>
              <div>
                <h3 className="text-base font-bold">Profile</h3>
                <p className={`text-xs mt-0.5 ${textMuted}`}>
                  Personalize your interview tracker and Excel export header.
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center text-white text-lg font-bold shadow-sm shrink-0"
                  style={{ backgroundColor: accent }}
                >
                  {initial}
                </div>
                <div>
                  <div className="font-semibold text-base">{profile.name}</div>
                  <div className={`text-xs ${textMuted}`}>
                    {profile.designation} • Target {profile.targetLpa}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={`block text-xs font-medium mb-1.5 ${textMuted}`}>Full Name</label>
                  <input
                    type="text"
                    maxLength={100}
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputStyle}`}
                  />
                </div>
                <div>
                  <label className={`block text-xs font-medium mb-1.5 ${textMuted}`}>Target LPA</label>
                  <input
                    type="text"
                    maxLength={50}
                    value={profile.targetLpa}
                    onChange={(e) => setProfile({ ...profile, targetLpa: e.target.value })}
                    placeholder="e.g. ₹12–18 LPA"
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputStyle}`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={`block text-xs font-medium mb-1.5 ${textMuted}`}>Target Designation</label>
                  <input
                    type="text"
                    maxLength={80}
                    value={profile.designation}
                    onChange={(e) => setProfile({ ...profile, designation: e.target.value })}
                    placeholder="e.g. Java Backend Engineer"
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputStyle}`}
                  />
                </div>
                <div>
                  <label className={`block text-xs font-medium mb-1.5 ${textMuted}`}>Age</label>
                  <input
                    type="text"
                    maxLength={12}
                    value={profile.age}
                    onChange={(e) => setProfile({ ...profile, age: e.target.value })}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputStyle}`}
                  />
                </div>
                <div>
                  <label className={`block text-xs font-medium mb-1.5 ${textMuted}`}>Experience</label>
                  <input
                    type="text"
                    maxLength={40}
                    value={profile.experience}
                    onChange={(e) => setProfile({ ...profile, experience: e.target.value })}
                    placeholder="e.g. 1.5 Years"
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputStyle}`}
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => onNotify('Profile saved.')}
                  className="px-5 py-2.5 rounded-full text-xs font-semibold text-white shadow-sm hover:opacity-90 transition"
                  style={{ backgroundColor: accent }}
                >
                  Save profile
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: APPEARANCE (Theme Base, Accent Color, Density, Reduce Motion) */}
          {settingsTab === 'appearance' && (
            <div className={`rounded-3xl border p-6 sm:p-7 space-y-6 ${bgCard}`}>
              <div>
                <h3 className="text-base font-bold">Appearance</h3>
                <p className={`text-xs mt-0.5 ${textMuted}`}>
                  Colors, theme mode, spacing density, and motion preferences.
                </p>
              </div>

              {/* Theme Base Mode */}
              <div>
                <span className={`block text-xs font-medium mb-2.5 ${textMuted}`}>Theme Mode</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleBaseTheme('light')}
                    className={`p-4 rounded-2xl border text-left flex items-center justify-between transition ${
                      !isDark ? 'ring-2' : bgSubtle
                    }`}
                    style={!isDark ? { borderColor: accent, '--tw-ring-color': `${accent}33` } : undefined}
                  >
                    <div className="flex items-center gap-3">
                      <Sun className="w-4 h-4 text-amber-500" />
                      <div>
                        <div className="text-sm font-semibold">Light Mode</div>
                        <div className={`text-xs ${textMuted}`}>Soft neutral canvas</div>
                      </div>
                    </div>
                    {!isDark && <Check className="w-4 h-4" style={{ color: accent }} />}
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleBaseTheme('dark')}
                    className={`p-4 rounded-2xl border text-left flex items-center justify-between transition ${
                      isDark ? 'ring-2' : bgSubtle
                    }`}
                    style={isDark ? { borderColor: accent, '--tw-ring-color': `${accent}33` } : undefined}
                  >
                    <div className="flex items-center gap-3">
                      <Moon className="w-4 h-4 text-indigo-400" />
                      <div>
                        <div className="text-sm font-semibold">Dark Mode</div>
                        <div className={`text-xs ${textMuted}`}>Low-glare pitch black</div>
                      </div>
                    </div>
                    {isDark && <Check className="w-4 h-4" style={{ color: accent }} />}
                  </button>
                </div>
              </div>

              {/* Accent Colour */}
              <div>
                <span className={`block text-xs font-medium mb-2.5 ${textMuted}`}>Accent Colour</span>
                <div className="flex flex-wrap items-center gap-3">
                  {ACCENT_PRESETS.map((preset) => {
                    const active = accent.toLowerCase() === preset.hex.toLowerCase();
                    return (
                      <button
                        key={preset.hex}
                        type="button"
                        onClick={() => onChangeAccent(preset.hex)}
                        className={`w-8 h-8 rounded-full transition-transform ${
                          active ? 'scale-110 ring-2 ring-offset-2 ring-current' : 'opacity-80 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: preset.hex }}
                        title={preset.name}
                      />
                    );
                  })}
                  <label
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium cursor-pointer ${bgSubtle}`}
                    title="Pick Custom Accent Color"
                  >
                    <input
                      type="color"
                      value={accent}
                      onChange={(e) => onChangeAccent(e.target.value)}
                      className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                    />
                    <span>Custom</span>
                  </label>
                </div>
              </div>

              {/* Density */}
              <div>
                <span className={`block text-xs font-medium mb-2.5 ${textMuted}`}>Density</span>
                <div className="inline-flex p-1 rounded-full border gap-1">
                  {['cozy', 'compact'].map((mode) => {
                    const active = (theme.density || 'cozy') === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => onChangeDensity(mode)}
                        className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition ${
                          active
                            ? isDark
                              ? 'bg-zinc-100 text-zinc-950'
                              : 'bg-zinc-900 text-white'
                            : textMuted
                        }`}
                      >
                        {mode}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Reduce Motion */}
              <div className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${bgSubtle}`}>
                <div>
                  <div className="text-sm font-semibold">Reduce motion</div>
                  <div className={`text-xs ${textMuted}`}>
                    Turns off entrance choreography and smooth transition delays.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(theme.reduceMotion)}
                  onChange={onToggleReduceMotion}
                  className="w-4 h-4 rounded cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* TAB 3: AI & SECTION BUILDER */}
          {settingsTab === 'ai' && (
            <div className="space-y-5">
              {/* BYOK Key Card */}
              <div className={`rounded-3xl border p-6 sm:p-7 space-y-4 ${bgCard}`}>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold flex items-center gap-2">
                      <Sparkles className="w-4 h-4" style={{ color: accent }} />
                      AI API Key (BYOK)
                    </h3>
                    <p className={`text-xs mt-0.5 ${textMuted}`}>
                      Powers Hinglish Explainer, Mock Interviewer, and AI Section Builder. Keys are never exported.
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-500 flex items-center gap-1 shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    AES-GCM Sealed
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={`block text-xs font-medium mb-1.5 ${textMuted}`}>AI Provider</label>
                    <select
                      value={aiConfig.provider}
                      onChange={(e) => {
                        const prov = e.target.value;
                        const defaultModel =
                          prov === 'gemini'
                            ? 'gemini-3.8-flash'
                            : prov === 'openai'
                            ? 'gpt-4o-mini'
                            : 'llama-3.3-70b-versatile';
                        onUpdateAiConfig({ ...aiConfig, provider: prov, model: defaultModel });
                      }}
                      className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none ${inputStyle}`}
                    >
                      <option value="gemini">Google Gemini (gemini-3.8-flash)</option>
                      <option value="openai">OpenAI (gpt-4o-mini)</option>
                      <option value="groq">Groq (llama-3.3-70b)</option>
                    </select>
                  </div>
                  <div>
                    <label className={`block text-xs font-medium mb-1.5 ${textMuted}`}>Model Preset</label>
                    <select
                      value={aiConfig.model || 'gemini-3.8-flash'}
                      onChange={(e) => onUpdateAiConfig({ ...aiConfig, model: e.target.value })}
                      className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none ${inputStyle}`}
                    >
                      {aiConfig.provider === 'gemini' && (
                        <>
                          <option value="gemini-3.8-flash">gemini-3.8-flash (Recommended)</option>
                          <option value="gemini-3-flash-preview">gemini-3-flash-preview</option>
                          <option value="gemini-3.1-pro-preview">gemini-3.1-pro-preview</option>
                        </>
                      )}
                      {aiConfig.provider === 'openai' && (
                        <>
                          <option value="gpt-4o-mini">gpt-4o-mini (Recommended)</option>
                          <option value="gpt-4o">gpt-4o</option>
                        </>
                      )}
                      {aiConfig.provider === 'groq' && (
                        <>
                          <option value="llama-3.3-70b-versatile">llama-3.3-70b-versatile (Recommended)</option>
                          <option value="mixtral-8x7b-32768">mixtral-8x7b-32768</option>
                        </>
                      )}
                    </select>
                  </div>
                </div>

                <div>
                  <label className={`block text-xs font-medium mb-1.5 ${textMuted}`}>Paste Your API Key *</label>
                  <div className="relative">
                    <input
                      type={showApiKey ? 'text' : 'password'}
                      autoComplete="off"
                      spellCheck={false}
                      maxLength={250}
                      value={aiConfig.apiKey}
                      onChange={(e) => {
                        const key = e.target.value;
                        const trimmed = key.trim();
                        const autoProvider = trimmed.startsWith('AIza')
                          ? 'gemini'
                          : trimmed.startsWith('gsk_')
                          ? 'groq'
                          : trimmed.startsWith('sk-')
                          ? 'openai'
                          : aiConfig.provider;
                        const autoModel =
                          autoProvider === 'gemini'
                            ? 'gemini-3.8-flash'
                            : autoProvider === 'groq'
                            ? 'llama-3.3-70b-versatile'
                            : autoProvider === 'openai'
                            ? 'gpt-4o-mini'
                            : aiConfig.model;
                        onUpdateAiConfig({ ...aiConfig, apiKey: key, provider: autoProvider, model: autoModel });
                      }}
                      placeholder="Paste Gemini, OpenAI, or Groq API key..."
                      className={`w-full rounded-xl border pl-3.5 pr-10 py-2.5 text-sm outline-none ${inputStyle}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey((v) => !v)}
                      className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md ${textMuted}`}
                      title={showApiKey ? 'Hide API key' : 'Show API key'}
                    >
                      {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${bgSubtle}`}>
                  <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(aiConfig.persistKey)}
                      onChange={(e) => onUpdateAiConfig({ ...aiConfig, persistKey: e.target.checked })}
                      className="rounded cursor-pointer"
                    />
                    <span>Remember encrypted key across browser restarts (AES-GCM)</span>
                  </label>
                  {aiConfig.apiKey && (
                    <button
                      type="button"
                      onClick={onClearApiKey}
                      className="text-xs font-semibold text-rose-500 hover:underline flex items-center gap-1 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Clear Key
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-medium text-emerald-500 flex items-center gap-1">
                    {aiConfig.apiKey ? (
                      <>
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Key ready ({aiConfig.provider.toUpperCase()} • {aiConfig.model})
                        </span>
                      </>
                    ) : (
                      <span className={textMuted}>
                        {aiConfig.persistKey
                          ? 'Stored encrypted locally with Web Crypto API.'
                          : 'Session-only mode: key clears when tab closes.'}
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNotify('AI configuration saved.')}
                    className="px-4 py-2 rounded-full text-xs font-semibold text-white"
                    style={{ backgroundColor: accent }}
                  >
                    Save Config
                  </button>
                </div>
              </div>

              {/* AI Auto-Section Generator Card */}
              <div className={`rounded-3xl border p-6 sm:p-7 space-y-4 ${bgCard}`}>
                <div>
                  <h3 className="text-base font-bold flex items-center gap-2">
                    <Wand2 className="w-4 h-4" style={{ color: accent }} />
                    AI Auto-Generate Section &amp; Questions
                  </h3>
                  <p className={`text-xs mt-0.5 ${textMuted}`}>
                    Pick a preset or enter any backend topic to generate a full module automatically.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {AI_SECTION_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setAiGenPrompt(preset.prompt)}
                      className={`text-xs px-3 py-1.5 rounded-full border font-medium flex items-center gap-1 transition hover:opacity-90 ${bgSubtle}`}
                      style={aiGenPrompt === preset.prompt ? { borderColor: accent, color: accent } : undefined}
                    >
                      <Sparkles className="w-3 h-3 shrink-0" />
                      <span>{preset.label}</span>
                    </button>
                  ))}
                </div>

                <form onSubmit={onAiGenerateSection} className="space-y-3">
                  <textarea
                    rows={2}
                    required
                    maxLength={600}
                    value={aiGenPrompt}
                    onChange={(e) => setAiGenPrompt(e.target.value)}
                    placeholder="e.g. Core Java Multithreading, JVM Garbage Collection, Spring Boot Security..."
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none resize-none ${inputStyle}`}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                    <div>
                      <label className={`block text-xs font-medium mb-1 ${textMuted}`}>Question Count</label>
                      <select
                        value={aiGenCount}
                        onChange={(e) => setAiGenCount(Number(e.target.value))}
                        className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none ${inputStyle}`}
                      >
                        <option value={5}>5 Focused Questions</option>
                        <option value={10}>10 Standard Questions</option>
                        <option value={15}>15 Deep-Dive Questions</option>
                        <option value={20}>20 Full-Month Questions</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={isGeneratingSection}
                      className="w-full py-2.5 px-4 rounded-full text-xs sm:text-sm font-semibold text-white flex items-center justify-center gap-2 shadow-sm hover:opacity-90 disabled:opacity-50 transition"
                      style={{ backgroundColor: accent }}
                    >
                      {isGeneratingSection ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Building Section...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          <span>Generate Section with AI</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {aiGenError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{aiGenError}</span>
                  </div>
                )}

                {sections.some((s) => s.isCustom) && (
                  <div className={`pt-4 border-t ${isDark ? 'border-zinc-800' : 'border-slate-100'}`}>
                    <span className={`text-xs font-medium block mb-2 ${textMuted}`}>
                      Your AI &amp; Custom Sections
                    </span>
                    <div className="space-y-2">
                      {sections
                        .filter((s) => s.isCustom)
                        .map((cs) => (
                          <div
                            key={cs.id}
                            className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl border text-xs ${bgSubtle}`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {cs.isAiGenerated && (
                                <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />
                              )}
                              <span className="font-semibold truncate">
                                {cs.title} ({cs.questions.length} topics)
                              </span>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <button
                                type="button"
                                onClick={() => onAiExpandExistingSection(cs)}
                                disabled={isExpandingSectionId === cs.id}
                                className="font-semibold hover:underline"
                                style={{ color: accent }}
                              >
                                {isExpandingSectionId === cs.id ? 'Adding...' : '+5 AI Qs'}
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteCustomSection(cs.id)}
                                className="text-rose-500 hover:underline flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Delete
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: MANUAL TOPICS */}
          {settingsTab === 'topics' && (
            <div className={`rounded-3xl border p-6 sm:p-7 space-y-6 ${bgCard}`}>
              <div>
                <h3 className="text-base font-bold">Manual Topic &amp; Section Entry</h3>
                <p className={`text-xs mt-0.5 ${textMuted}`}>
                  Add custom interview links, company-specific questions, or blank modules.
                </p>
              </div>

              <form onSubmit={handleManualQuestionSubmit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={`block text-xs font-medium mb-1 ${textMuted}`}>Target Section</label>
                    <select
                      value={targetSectionForQ}
                      onChange={(e) => setTargetSectionForQ(e.target.value)}
                      className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none ${inputStyle}`}
                    >
                      {sections.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={`block text-xs font-medium mb-1 ${textMuted}`}>Difficulty</label>
                    <select
                      value={newQDifficulty}
                      onChange={(e) => setNewQDifficulty(e.target.value)}
                      className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none ${inputStyle}`}
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className={`block text-xs font-medium mb-1 ${textMuted}`}>Topic / Question Name *</label>
                  <input
                    type="text"
                    required
                    maxLength={180}
                    value={newQTitle}
                    onChange={(e) => setNewQTitle(e.target.value)}
                    placeholder="e.g. ConcurrentHashMap Internal Working"
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputStyle}`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={`block text-xs font-medium mb-1 ${textMuted}`}>Practice URL (Optional)</label>
                    <input
                      type="url"
                      maxLength={500}
                      value={newQLcUrl}
                      onChange={(e) => setNewQLcUrl(e.target.value)}
                      placeholder="https://..."
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputStyle}`}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs font-medium mb-1 ${textMuted}`}>YouTube URL (Optional)</label>
                    <input
                      type="url"
                      maxLength={500}
                      value={newQYtUrl}
                      onChange={(e) => setNewQYtUrl(e.target.value)}
                      placeholder="https://youtube.com/..."
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputStyle}`}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full text-xs font-semibold text-white inline-flex items-center gap-1.5 shadow-sm"
                  style={{ backgroundColor: accent }}
                >
                  <Plus className="w-4 h-4" /> Add Single Topic
                </button>
              </form>

              <form
                onSubmit={handleManualSectionSubmit}
                className={`space-y-2.5 pt-5 border-t ${isDark ? 'border-zinc-800' : 'border-slate-100'}`}
              >
                <span className={`block text-xs font-medium ${textMuted}`}>Create Blank Empty Section</span>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    required
                    maxLength={150}
                    value={newSectionTitle}
                    onChange={(e) => setNewSectionTitle(e.target.value)}
                    placeholder="Blank Section Title..."
                    className={`flex-1 rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputStyle}`}
                  />
                  <button
                    type="submit"
                    className={`px-4 py-2.5 rounded-full text-xs font-semibold border ${bgSubtle}`}
                  >
                    + Create Empty Section
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 5: DATA & EXPORT (Fusion Video 3-Card Layout) */}
          {settingsTab === 'data' && (
            <div className={`rounded-3xl border p-6 sm:p-7 space-y-5 ${bgCard}`}>
              <div>
                <h3 className="text-base font-bold">Data</h3>
                <p className={`text-xs mt-0.5 ${textMuted}`}>
                  Everything lives locally in this browser. Export spreadsheets or restore JSON backups.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 ${bgSubtle}`}>
                  <div>
                    <div className="font-semibold text-sm">Export Excel</div>
                    <p className={`text-xs mt-1 leading-relaxed ${textMuted}`}>
                      Download all sections, statuses, Java 17 DS notes, and complexities as a formatted .xls workbook.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onExportExcel}
                    className="w-full py-2.5 px-3 rounded-full text-xs font-semibold text-white flex items-center justify-center gap-1.5"
                    style={{ backgroundColor: accent }}
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    Export Excel
                  </button>
                </div>

                <div className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 ${bgSubtle}`}>
                  <div>
                    <div className="font-semibold text-sm">Back up JSON</div>
                    <p className={`text-xs mt-1 leading-relaxed ${textMuted}`}>
                      Download your profile, sections, progress, and notes as JSON. API keys are never included.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onExportJson}
                    className={`w-full py-2.5 px-3 rounded-full text-xs font-semibold border flex items-center justify-center gap-1.5 ${bgCard}`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export JSON
                  </button>
                </div>

                <div className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 ${bgSubtle}`}>
                  <div>
                    <div className="font-semibold text-sm">Restore</div>
                    <p className={`text-xs mt-1 leading-relaxed ${textMuted}`}>
                      Pick a previously exported JSON file to restore your roadmap and solved progress.
                    </p>
                  </div>
                  <label
                    className={`w-full py-2.5 px-3 rounded-full text-xs font-semibold border flex items-center justify-center gap-1.5 cursor-pointer ${bgCard}`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Restore JSON
                    <input type="file" accept=".json,application/json" onChange={onImportJson} className="sr-only" />
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
