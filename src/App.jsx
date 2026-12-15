import React, { useState, useEffect, useMemo, useCallback, useRef, lazy, Suspense } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import {
  INITIAL_SECTIONS,
  DEFAULT_PROFILE,
  DEFAULT_THEME,
  DEFAULT_AI_CONFIG
} from './data/roadmapData';
import { usePersistentState } from './hooks/usePersistentState';
import {
  fetchAiHinglishExplanation,
  generateAiSectionData,
  sendMockInterviewTurn
} from './services/aiService';
import { exportToExcel, exportToJson, parseBackupFile } from './utils/exportUtils';
import {
  limitText,
  safeJsonParse,
  sanitizeHexColor,
  sanitizeModelName,
  sanitizeProvider,
  sanitizeUrl,
  sealApiKey,
  unsealApiKey
} from './utils/security';
import Header from './components/Header';
import RoadmapView from './components/RoadmapView';
import { AiSectionModal, FiveStepMethodModal } from './components/Modals';
import { calculateStreak, getLocalDateKey, sanitizeActivityLog } from './utils/activityUtils';

const DashboardView = lazy(() => import('./components/DashboardView'));
const SettingsView = lazy(() => import('./components/SettingsView'));

const AI_CONFIG_STORAGE_KEY = 'dsa_tracker_ai_config_v1';
const AI_SESSION_KEY_STORAGE = 'dsa_tracker_session_key_v1';

function mergeBuiltInSections(savedSections) {
  if (!Array.isArray(savedSections)) return INITIAL_SECTIONS;
  const existingIds = new Set(savedSections.map((s) => s?.id));
  const missingBuiltIns = INITIAL_SECTIONS.filter((sec) => !existingIds.has(sec.id));
  return missingBuiltIns.length > 0 ? [...savedSections, ...missingBuiltIns] : savedSections;
}

export default function App() {
  // --- Persistent State (Debounced for rapid text inputs) ---
  const [profile, setProfile] = usePersistentState('dsa_tracker_profile_v1', DEFAULT_PROFILE, {
    debounceMs: 300
  });
  const [sections, setSections] = usePersistentState('dsa_tracker_sections_v1', INITIAL_SECTIONS, {
    sanitize: mergeBuiltInSections
  });
  const [progress, setProgress] = usePersistentState('dsa_tracker_progress_v1', {});
  const [notes, setNotes] = usePersistentState('dsa_tracker_notes_v1', {}, { debounceMs: 300 });
  const [aiCache, setAiCache] = usePersistentState('dsa_tracker_ai_cache_v1', {});
  const [interviewChats, setInterviewChats] = usePersistentState('dsa_tracker_interview_chats_v1', {}, {
    debounceMs: 300
  });
  const [activityLog, setActivityLog] = usePersistentState('dsa_tracker_activity_v1', {}, {
    sanitize: sanitizeActivityLog
  });
  const [theme, setTheme] = usePersistentState('dsa_tracker_theme_v1', DEFAULT_THEME, {
    sanitize: (t) => ({
      base: t?.base === 'dark' ? 'dark' : 'light',
      accent: sanitizeHexColor(t?.accent, '#f97316'),
      density: t?.density === 'compact' ? 'compact' : 'cozy',
      reduceMotion: Boolean(t?.reduceMotion)
    })
  });

  // --- Secure BYOK AI Configuration State ---
  const [aiConfig, setAiConfig] = useState(() => {
    try {
      const savedRaw = localStorage.getItem(AI_CONFIG_STORAGE_KEY);
      const parsed = safeJsonParse(savedRaw, null);
      const sessionKey = sessionStorage.getItem(AI_SESSION_KEY_STORAGE) || '';
      if (parsed) {
        const provider = sanitizeProvider(parsed.provider, 'gemini');
        const rawModel = parsed.model;
        const model =
          provider === 'gemini' && (!rawModel || String(rawModel).startsWith('gemini-2.'))
            ? 'gemini-3.8-flash'
            : sanitizeModelName(rawModel, 'gemini-3.8-flash');
        return {
          provider,
          model,
          persistKey: Boolean(parsed.persistKey),
          apiKey: sessionKey
        };
      }
      return { ...DEFAULT_AI_CONFIG, apiKey: sessionKey };
    } catch {
      return DEFAULT_AI_CONFIG;
    }
  });

  // Unseal encrypted persisted API key on initial mount if present
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const savedRaw = localStorage.getItem(AI_CONFIG_STORAGE_KEY);
        const parsed = safeJsonParse(savedRaw, null);
        if (parsed?.sealedKey && parsed.persistKey) {
          const plain = await unsealApiKey(parsed.sealedKey);
          if (active && plain) {
            setAiConfig((prev) => (prev.apiKey ? prev : { ...prev, apiKey: plain }));
          }
        }
      } catch {
        // Ignore unseal errors gracefully
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Persist AI config securely (sessionStorage for ephemeral, AES-GCM sealed for persistent)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (aiConfig.apiKey) {
          sessionStorage.setItem(AI_SESSION_KEY_STORAGE, aiConfig.apiKey);
        } else {
          sessionStorage.removeItem(AI_SESSION_KEY_STORAGE);
        }

        const meta = {
          provider: sanitizeProvider(aiConfig.provider, 'gemini'),
          model: sanitizeModelName(aiConfig.model, 'gemini-3.8-flash'),
          persistKey: Boolean(aiConfig.persistKey)
        };

        if (aiConfig.persistKey && aiConfig.apiKey) {
          const sealed = await sealApiKey(aiConfig.apiKey);
          if (!cancelled) {
            localStorage.setItem(
              AI_CONFIG_STORAGE_KEY,
              JSON.stringify(sealed ? { ...meta, sealedKey: sealed } : meta)
            );
          }
        } else {
          localStorage.setItem(AI_CONFIG_STORAGE_KEY, JSON.stringify(meta));
        }
      } catch {
        // Ignore storage errors gracefully
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [aiConfig]);

  // --- UI Navigation & Interactive States ---
  const [activeTab, setActiveTab] = useState('roadmap');
  const [selectedSectionId, setSelectedSectionId] = useState('month-1');
  const [expandedQuestionId, setExpandedQuestionId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showMethodModal, setShowMethodModal] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const toastTimerRef = useRef(null);

  // Per-question AI loading & error state
  const [aiLoadingId, setAiLoadingId] = useState(null);
  const [aiErrors, setAiErrors] = useState({});
  const [interviewLoadingId, setInterviewLoadingId] = useState(null);
  const [interviewErrors, setInterviewErrors] = useState({});
  const interviewChatsRef = useRef(interviewChats);
  useEffect(() => {
    interviewChatsRef.current = interviewChats;
  }, [interviewChats]);

  // AI Auto-Section Generator States
  const [aiGenPrompt, setAiGenPrompt] = useState('');
  const [aiGenCount, setAiGenCount] = useState(10);
  const [isGeneratingSection, setIsGeneratingSection] = useState(false);
  const [isExpandingSectionId, setIsExpandingSectionId] = useState(null);
  const [aiGenError, setAiGenError] = useState(null);
  const [showAiSectionModal, setShowAiSectionModal] = useState(false);

  const triggerToast = useCallback((msg) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // --- Computed Analytics + O(1) Section Lookup ---
  const { stats, sectionStatsMap } = useMemo(() => {
    let total = 0;
    let solved = 0;
    let revisit = 0;
    const diff = {
      Easy: { total: 0, solved: 0 },
      Medium: { total: 0, solved: 0 },
      Hard: { total: 0, solved: 0 }
    };

    const map = new Map();
    const sectionStats = sections.map((sec) => {
      const sTotal = sec.questions.length;
      let sSolved = 0;
      let sRevisit = 0;

      for (let i = 0; i < sec.questions.length; i++) {
        const q = sec.questions[i];
        total++;
        const st = progress[q.id] || 'unsolved';
        const dKey = diff[q.difficulty] ? q.difficulty : 'Medium';
        diff[dKey].total++;

        if (st === 'solved') {
          solved++;
          sSolved++;
          diff[dKey].solved++;
        } else if (st === 'revisit') {
          revisit++;
          sRevisit++;
        }
      }

      const statObj = {
        id: sec.id,
        title: sec.title,
        subtitle: sec.subtitle,
        isCustom: sec.isCustom,
        total: sTotal,
        solved: sSolved,
        revisit: sRevisit,
        percent: sTotal > 0 ? Math.round((sSolved / sTotal) * 100) : 0
      };
      map.set(sec.id, statObj);
      return statObj;
    });

    return {
      stats: {
        total,
        solved,
        revisit,
        percent: total > 0 ? Math.round((solved / total) * 100) : 0,
        diff,
        sectionStats
      },
      sectionStatsMap: map
    };
  }, [sections, progress]);

  const streakDays = useMemo(() => calculateStreak(activityLog), [activityLog]);

  const currentSection = useMemo(() => {
    return sections.find((s) => s.id === selectedSectionId) || sections[0];
  }, [sections, selectedSectionId]);

  // --- Handlers (Memoized for child React.memo efficiency) ---
  const handleSelectSection = useCallback((secId) => {
    setSelectedSectionId(secId);
    setExpandedQuestionId(null);
  }, []);

  const handleToggleExpand = useCallback((qId) => {
    setExpandedQuestionId((prev) => (prev === qId ? null : qId));
  }, []);

  const recordActivity = useCallback(
    (delta) => {
      const todayKey = getLocalDateKey();
      setActivityLog((prev) => {
        const nextCount = Math.max(0, (prev[todayKey] || 0) + delta);
        if (nextCount === 0) {
          const copy = { ...prev };
          delete copy[todayKey];
          return copy;
        }
        return { ...prev, [todayKey]: nextCount };
      });
    },
    [setActivityLog]
  );

  const cycleQuestionStatus = useCallback(
    (e, qId) => {
      e.stopPropagation();
      setProgress((prev) => {
        const curr = prev[qId] || 'unsolved';
        const next = curr === 'unsolved' ? 'solved' : curr === 'solved' ? 'revisit' : 'unsolved';
        if (curr !== 'solved' && next === 'solved') {
          recordActivity(1);
        }
        return { ...prev, [qId]: next };
      });
    },
    [setProgress, recordActivity]
  );

  const setExactStatus = useCallback(
    (qId, status) => {
      setProgress((prev) => {
        const curr = prev[qId] || 'unsolved';
        if (curr !== 'solved' && status === 'solved') {
          recordActivity(1);
        }
        return { ...prev, [qId]: status };
      });
    },
    [setProgress, recordActivity]
  );

  const updateQuestionNote = useCallback(
    (qId, field, value) => {
      const maxLen = field === 'revisionNote' ? 1000 : 300;
      const safeVal = limitText(value, maxLen);
      setNotes((prev) => ({
        ...prev,
        [qId]: {
          ...(prev[qId] || { javaDs: '', complexity: '', revisionNote: '' }),
          [field]: safeVal
        }
      }));
    },
    [setNotes]
  );

  const handleGenerateAiExplanation = useCallback(
    async (question, forceRegenerate = false) => {
      if (!forceRegenerate && aiCache[question.id]) return;

      setAiLoadingId(question.id);
      setAiErrors((prev) => ({ ...prev, [question.id]: null }));

      try {
        const explanation = await fetchAiHinglishExplanation({
          questionTitle: question.title,
          difficulty: question.difficulty,
          sectionTitle: currentSection?.title || 'DSA',
          aiConfig
        });
        setAiCache((prev) => ({ ...prev, [question.id]: explanation }));
        triggerToast('AI Hinglish explanation ready.');
      } catch (err) {
        if (err.message === 'MISSING_KEY') {
          setAiErrors((prev) => ({
            ...prev,
            [question.id]: 'API Key missing. Please add your Gemini, OpenAI, or Groq API key in Settings.'
          }));
        } else {
          setAiErrors((prev) => ({
            ...prev,
            [question.id]: err.message || 'Failed to fetch AI explanation.'
          }));
        }
      } finally {
        setAiLoadingId(null);
      }
    },
    [aiCache, aiConfig, currentSection, setAiCache, triggerToast]
  );

  const handleStartOrSendInterview = useCallback(
    async (question, userMessage, { experience, language, sectionTitle }) => {
      const prevMessages = interviewChatsRef.current[question.id] || [];
      const nextMessages = userMessage
        ? [...prevMessages, { role: 'user', content: limitText(userMessage, 4000) }]
        : prevMessages;

      if (userMessage) {
        setInterviewChats((prev) => ({ ...prev, [question.id]: nextMessages }));
      }

      setInterviewLoadingId(question.id);
      setInterviewErrors((prev) => ({ ...prev, [question.id]: null }));

      try {
        const reply = await sendMockInterviewTurn({
          messages: nextMessages,
          experience,
          language,
          questionTitle: question.title,
          difficulty: question.difficulty,
          sectionTitle,
          aiConfig
        });

        const baseMessages = userMessage
          ? nextMessages
          : [{ role: 'user', content: 'Start now with the problem.' }];
        setInterviewChats((prev) => ({
          ...prev,
          [question.id]: [...baseMessages, { role: 'assistant', content: reply }]
        }));
      } catch (err) {
        if (err.message === 'MISSING_KEY') {
          setInterviewErrors((prev) => ({
            ...prev,
            [question.id]: 'API Key missing. Please add your Gemini, OpenAI, or Groq API key in Settings.'
          }));
        } else {
          setInterviewErrors((prev) => ({
            ...prev,
            [question.id]: err.message || 'Failed to run mock interview turn.'
          }));
        }
      } finally {
        setInterviewLoadingId(null);
      }
    },
    [aiConfig, setInterviewChats]
  );

  const handleResetInterview = useCallback(
    (qId) => {
      setInterviewChats((prev) => {
        const next = { ...prev };
        delete next[qId];
        return next;
      });
      setInterviewErrors((prev) => ({ ...prev, [qId]: null }));
      triggerToast('Mock interview reset.');
    },
    [setInterviewChats, triggerToast]
  );

  const handleCopyPrompt = useCallback(
    async (promptText) => {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(promptText);
          triggerToast('Interviewer prompt copied to clipboard.');
        } else {
          triggerToast('Clipboard unavailable in this browser context.');
        }
      } catch {
        triggerToast('Could not copy prompt automatically.');
      }
    },
    [triggerToast]
  );

  const handleAiGenerateSection = useCallback(
    async (e, overridePrompt = null) => {
      if (e) e.preventDefault();
      const finalPrompt = (overridePrompt || aiGenPrompt).trim();
      if (!finalPrompt) return;

      setIsGeneratingSection(true);
      setAiGenError(null);

      try {
        const generated = await generateAiSectionData({
          topicPrompt: finalPrompt,
          questionCount: Number(aiGenCount) || 10,
          targetLpa: profile.targetLpa,
          designation: profile.designation,
          aiConfig
        });

        const newSecId = `ai-sec-${Date.now()}`;
        const formattedQuestions = generated.questions.map((q, idx) => {
          const encodedQ = encodeURIComponent(`${q.title} Java interview`);
          return {
            id: `${newSecId}-q-${idx + 1}`,
            num: idx + 1,
            title: q.title,
            difficulty: q.difficulty,
            pattern: q.pattern || '',
            lcSlug: q.lcSlug || undefined,
            customLcUrl:
              q.customLcUrl || `https://www.geeksforgeeks.org/explore?page=1&search=${encodeURIComponent(q.title)}`,
            customYtUrl: q.customYtUrl || `https://www.youtube.com/results?search_query=${encodedQ}`
          };
        });

        const newSection = {
          id: newSecId,
          title: generated.title || limitText(finalPrompt, 150),
          subtitle: generated.subtitle || 'AI Generated Module',
          objective: generated.objective || `Master ${limitText(finalPrompt, 200)} for ${profile.targetLpa} interviews.`,
          patterns:
            generated.patterns.length > 0
              ? generated.patterns
              : ['Core Architecture', 'Best Practices', 'Interview Scenarios'],
          javaFocus: generated.javaFocus || 'Java 17, Spring Boot & Production Best Practices.',
          isCustom: true,
          isAiGenerated: true,
          questions: formattedQuestions
        };

        setSections((prev) => [...prev, newSection]);
        setSelectedSectionId(newSecId);
        setAiGenPrompt('');
        setShowAiSectionModal(false);
        setActiveTab('roadmap');
        triggerToast(`Created "${newSection.title}" with ${formattedQuestions.length} topics.`);
      } catch (err) {
        if (err.message === 'MISSING_KEY') {
          setAiGenError('API Key missing. Please add your Gemini, OpenAI, or Groq API key in Settings first.');
        } else {
          setAiGenError(err.message || 'Failed to generate section with AI.');
        }
      } finally {
        setIsGeneratingSection(false);
      }
    },
    [aiGenPrompt, aiGenCount, profile.targetLpa, profile.designation, aiConfig, setSections, triggerToast]
  );

  const handleAiExpandExistingSection = useCallback(
    async (section) => {
      setIsExpandingSectionId(section.id);
      setAiGenError(null);

      try {
        const existingTitles = section.questions.map((q) => q.title).join(', ');
        const expandPrompt = `${section.title} (${section.objective}). Avoid repeating these already covered topics: [${existingTitles}]. Provide 5 new, deeper interview questions.`;

        const generated = await generateAiSectionData({
          topicPrompt: expandPrompt,
          questionCount: 5,
          targetLpa: profile.targetLpa,
          designation: profile.designation,
          aiConfig
        });

        setSections((prev) =>
          prev.map((sec) => {
            if (sec.id !== section.id) return sec;
            const startNum = sec.questions.length;
            const addedQs = generated.questions.map((q, idx) => ({
              id: `${sec.id}-ai-${Date.now()}-${idx}`,
              num: startNum + idx + 1,
              title: q.title,
              difficulty: q.difficulty,
              pattern: q.pattern || '',
              lcSlug: q.lcSlug || undefined,
              customLcUrl:
                q.customLcUrl || `https://www.geeksforgeeks.org/explore?page=1&search=${encodeURIComponent(q.title)}`,
              customYtUrl:
                q.customYtUrl || `https://www.youtube.com/results?search_query=${encodeURIComponent(`${q.title} Java`)}`
            }));
            return { ...sec, questions: [...sec.questions, ...addedQs] };
          })
        );

        triggerToast(`Added 5 new topics to "${section.title}".`);
      } catch (err) {
        if (err.message === 'MISSING_KEY') {
          triggerToast('Please configure your AI API Key in Settings first.');
          setActiveTab('settings');
        } else {
          triggerToast(err.message || 'Could not expand section.');
        }
      } finally {
        setIsExpandingSectionId(null);
      }
    },
    [profile.targetLpa, profile.designation, aiConfig, setSections, triggerToast]
  );

  const handleDeleteCustomSection = useCallback(
    (secId) => {
      setSections((prev) => prev.filter((s) => s.id !== secId));
      setSelectedSectionId((prev) => (prev === secId ? 'month-1' : prev));
      triggerToast('Custom section removed.');
    },
    [setSections, triggerToast]
  );

  const handleAddCustomSection = useCallback(
    ({ title }) => {
      const cleanTitle = limitText(title.trim(), 150);
      if (!cleanTitle) return null;
      const newId = `custom-${Date.now()}`;
      const newSec = {
        id: newId,
        title: cleanTitle,
        subtitle: 'Custom Backend / Core Module',
        objective: 'Master key interview concepts and hands-on Java backend patterns.',
        patterns: ['Core Concepts', 'Interview Q&A', 'System Design'],
        javaFocus: 'Java 17, JVM Internals, Spring Boot, Concurrency & Clean Architecture.',
        isCustom: true,
        questions: []
      };
      setSections((prev) => [...prev, newSec]);
      setSelectedSectionId(newId);
      triggerToast(`Section "${newSec.title}" added.`);
      return newId;
    },
    [setSections, triggerToast]
  );

  const handleAddCustomQuestion = useCallback(
    ({ sectionId, title, difficulty, customLcUrl, customYtUrl }) => {
      const cleanTitle = limitText(title.trim(), 180);
      if (!cleanTitle) return false;

      const safeLc = customLcUrl?.trim() ? sanitizeUrl(customLcUrl, '') : '';
      if (customLcUrl?.trim() && !safeLc) {
        triggerToast('Practice URL must start with https:// or http://');
        return false;
      }

      const safeYt = customYtUrl?.trim() ? sanitizeUrl(customYtUrl, '') : '';
      if (customYtUrl?.trim() && !safeYt) {
        triggerToast('YouTube URL must start with https:// or http://');
        return false;
      }

      setSections((prev) =>
        prev.map((sec) => {
          if (sec.id !== sectionId) return sec;
          const newQ = {
            id: `${sec.id}-q-${Date.now()}`,
            num: sec.questions.length + 1,
            title: cleanTitle,
            difficulty: ['Easy', 'Medium', 'Hard'].includes(difficulty) ? difficulty : 'Medium',
            customLcUrl: safeLc || undefined,
            customYtUrl: safeYt || undefined
          };
          return { ...sec, questions: [...sec.questions, newQ] };
        })
      );
      triggerToast('Topic added to section.');
      return true;
    },
    [setSections, triggerToast]
  );

  const handleDeleteQuestion = useCallback(
    (secId, qId) => {
      setSections((prev) =>
        prev.map((sec) => {
          if (sec.id !== secId) return sec;
          const updated = sec.questions
            .filter((q) => q.id !== qId)
            .map((q, idx) => ({ ...q, num: idx + 1 }));
          return { ...sec, questions: updated };
        })
      );
      triggerToast('Topic removed.');
    },
    [setSections, triggerToast]
  );

  const handleExportExcel = useCallback(() => {
    exportToExcel({ profile, sections, progress, notes, stats });
    triggerToast('Excel spreadsheet exported.');
  }, [profile, sections, progress, notes, stats, triggerToast]);

  const handleExportJson = useCallback(() => {
    exportToJson({ profile, sections, progress, notes, theme });
    triggerToast('JSON backup downloaded.');
  }, [profile, sections, progress, notes, theme, triggerToast]);

  const handleImportJson = useCallback(
    async (e) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      try {
        const sanitized = await parseBackupFile(file);
        if (sanitized.profile) setProfile(sanitized.profile);
        if (sanitized.sections) setSections(sanitized.sections);
        if (sanitized.progress) setProgress(sanitized.progress);
        if (sanitized.notes) setNotes(sanitized.notes);
        if (sanitized.theme) setTheme(sanitized.theme);
        triggerToast('Backup restored safely.');
      } catch (err) {
        triggerToast(err.message || 'Invalid JSON backup file.');
      }
    },
    [setProfile, setSections, setProgress, setNotes, setTheme, triggerToast]
  );

  const handleToggleBaseTheme = useCallback(
    (forcedBase) => {
      setTheme((t) => ({
        ...t,
        base: typeof forcedBase === 'string' ? forcedBase : t.base === 'dark' ? 'light' : 'dark'
      }));
    },
    [setTheme]
  );

  const handleChangeAccent = useCallback(
    (hex) => {
      setTheme((t) => ({ ...t, accent: sanitizeHexColor(hex, '#f97316') }));
    },
    [setTheme]
  );

  const handleChangeDensity = useCallback(
    (density) => {
      setTheme((t) => ({ ...t, density: density === 'compact' ? 'compact' : 'cozy' }));
    },
    [setTheme]
  );

  const handleToggleDensity = useCallback(() => {
    setTheme((t) => ({ ...t, density: t.density === 'compact' ? 'cozy' : 'compact' }));
  }, [setTheme]);

  const handleToggleReduceMotion = useCallback(() => {
    setTheme((t) => ({ ...t, reduceMotion: !t.reduceMotion }));
  }, [setTheme]);

  const handleClearApiKey = useCallback(() => {
    setAiConfig((prev) => ({ ...prev, apiKey: '' }));
    sessionStorage.removeItem(AI_SESSION_KEY_STORAGE);
    triggerToast('API key cleared from memory and storage.');
  }, [triggerToast]);

  const handleSelectSectionAndNavigate = useCallback((secId) => {
    setSelectedSectionId(secId);
    setExpandedQuestionId(null);
    setActiveTab('roadmap');
  }, []);

  const handleOpenAiSectionModal = useCallback(() => {
    setAiGenError(null);
    setShowAiSectionModal(true);
  }, []);

  const handleGoToSettings = useCallback(() => {
    setShowAiSectionModal(false);
    setActiveTab('settings');
  }, []);

  // --- Memoized Theme Styles ---
  const isDark = theme.base === 'dark';
  const accent = sanitizeHexColor(theme.accent, '#f97316');
  const density = theme.density === 'compact' ? 'compact' : 'cozy';

  const styles = useMemo(
    () => ({
      bgMain: isDark ? 'bg-[#0b0b0f] text-zinc-100' : 'bg-[#f7f7f9] text-slate-900',
      bgCard: isDark
        ? 'bg-[#141418] border-white/[0.07]'
        : 'bg-white border-black/[0.06] shadow-[0_1px_2px_rgba(15,23,42,0.03)]',
      bgSubtle: isDark
        ? 'bg-zinc-900/70 border-white/[0.06]'
        : 'bg-[#f7f7f9] border-black/[0.06]',
      textMuted: isDark ? 'text-zinc-400' : 'text-slate-500',
      inputStyle: isDark
        ? 'bg-zinc-950 border-zinc-800 text-zinc-100 placeholder-zinc-500 focus:border-zinc-600'
        : 'bg-[#f7f7f9] border-black/[0.08] text-slate-900 placeholder-slate-400 focus:bg-white focus:border-black/20'
    }),
    [isDark]
  );

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${styles.bgMain} ${
        theme.reduceMotion ? 'reduce-motion' : ''
      } font-sans selection:opacity-90`}
      style={{ '--accent': accent }}
    >
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-2xl border text-sm font-medium transition-opacity duration-200"
          style={{
            backgroundColor: isDark ? '#18181b' : '#ffffff',
            borderColor: accent,
            color: isDark ? '#f4f4f5' : '#0f172a'
          }}
        >
          <Sparkles className="w-4 h-4 shrink-0" style={{ color: accent }} />
          <span>{toastMessage}</span>
        </div>
      )}

      <Header
        profile={profile}
        theme={{ base: theme.base, accent, density, reduceMotion: theme.reduceMotion }}
        onToggleReduceMotion={handleToggleReduceMotion}
        onToggleDensity={handleToggleDensity}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onOpenMethodModal={() => setShowMethodModal(true)}
        onExportExcel={handleExportExcel}
        styles={styles}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'roadmap' && (
          <RoadmapView
            profile={profile}
            stats={stats}
            streakDays={streakDays}
            activityLog={activityLog}
            sections={sections}
            sectionStatsMap={sectionStatsMap}
            currentSection={currentSection}
            selectedSectionId={selectedSectionId}
            onSelectSection={handleSelectSection}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            difficultyFilter={difficultyFilter}
            onDifficultyFilterChange={setDifficultyFilter}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            progress={progress}
            notes={notes}
            aiCache={aiCache}
            aiLoadingId={aiLoadingId}
            aiErrors={aiErrors}
            interviewChats={interviewChats}
            interviewLoadingId={interviewLoadingId}
            interviewErrors={interviewErrors}
            aiConfig={aiConfig}
            expandedQuestionId={expandedQuestionId}
            onToggleExpand={handleToggleExpand}
            onCycleStatus={cycleQuestionStatus}
            onSetExactStatus={setExactStatus}
            onUpdateNote={updateQuestionNote}
            onDeleteQuestion={handleDeleteQuestion}
            onGenerateAiExplanation={handleGenerateAiExplanation}
            onStartOrSendInterview={handleStartOrSendInterview}
            onResetInterview={handleResetInterview}
            onCopyPrompt={handleCopyPrompt}
            onOpenAiSectionModal={handleOpenAiSectionModal}
            onAiExpandExistingSection={handleAiExpandExistingSection}
            isExpandingSectionId={isExpandingSectionId}
            onGoToSettings={handleGoToSettings}
            density={density}
            isDark={isDark}
            accent={accent}
            styles={styles}
          />
        )}

        <Suspense
          fallback={
            <div className={`rounded-3xl border p-12 flex items-center justify-center gap-2 ${styles.bgCard}`}>
              <Loader2 className="w-5 h-5 animate-spin" style={{ color: accent }} />
              <span className="text-sm font-medium">Loading view...</span>
            </div>
          }
        >
          {activeTab === 'dashboard' && (
            <DashboardView
              stats={stats}
              isDark={isDark}
              accent={accent}
              styles={styles}
              onSelectSectionAndNavigate={handleSelectSectionAndNavigate}
              onExportExcel={handleExportExcel}
              onExportJson={handleExportJson}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              profile={profile}
              setProfile={setProfile}
              aiConfig={aiConfig}
              onUpdateAiConfig={setAiConfig}
              onClearApiKey={handleClearApiKey}
              theme={theme}
              onToggleBaseTheme={handleToggleBaseTheme}
              onChangeAccent={handleChangeAccent}
              onChangeDensity={handleChangeDensity}
              onToggleReduceMotion={handleToggleReduceMotion}
              sections={sections}
              aiGenPrompt={aiGenPrompt}
              setAiGenPrompt={setAiGenPrompt}
              aiGenCount={aiGenCount}
              setAiGenCount={setAiGenCount}
              isGeneratingSection={isGeneratingSection}
              isExpandingSectionId={isExpandingSectionId}
              aiGenError={aiGenError}
              onAiGenerateSection={handleAiGenerateSection}
              onAiExpandExistingSection={handleAiExpandExistingSection}
              onDeleteCustomSection={handleDeleteCustomSection}
              onAddCustomSection={handleAddCustomSection}
              onAddCustomQuestion={handleAddCustomQuestion}
              onExportExcel={handleExportExcel}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
              onBackToRoadmap={() => setActiveTab('roadmap')}
              onNotify={triggerToast}
              isDark={isDark}
              accent={accent}
              styles={styles}
            />
          )}
        </Suspense>
      </main>

      <AiSectionModal
        isOpen={showAiSectionModal}
        isGenerating={isGeneratingSection}
        aiGenPrompt={aiGenPrompt}
        setAiGenPrompt={setAiGenPrompt}
        aiGenCount={aiGenCount}
        setAiGenCount={setAiGenCount}
        aiGenError={aiGenError}
        hasApiKey={Boolean(aiConfig.apiKey)}
        onClose={() => setShowAiSectionModal(false)}
        onSubmit={handleAiGenerateSection}
        onGoToSettings={handleGoToSettings}
        accent={accent}
        styles={styles}
      />

      <FiveStepMethodModal
        isOpen={showMethodModal}
        onClose={() => setShowMethodModal(false)}
        accent={accent}
        styles={styles}
      />
    </div>
  );
}
