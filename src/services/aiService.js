import {
  limitText,
  sanitizeApiError,
  sanitizeModelName,
  sanitizeProvider,
  sanitizeSlug,
  sanitizeUrl
} from '../utils/security';

const REQUEST_TIMEOUT_MS = 35000;

function resolveModel(provider, rawModel) {
  if (provider === 'gemini') {
    const clean = sanitizeModelName(rawModel, 'gemini-3.8-flash');
    return clean.startsWith('gemini-2.') ? 'gemini-3.8-flash' : clean;
  }
  if (provider === 'openai') {
    return sanitizeModelName(rawModel, 'gpt-4o-mini');
  }
  if (provider === 'groq') {
    return sanitizeModelName(rawModel, 'llama-3.3-70b-versatile');
  }
  return 'gemini-3.8-flash';
}

async function fetchWithTimeout(url, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal, referrerPolicy: 'no-referrer' });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out after 35 seconds. Please try again.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function callProviderChat({ provider, apiKey, model, prompt, systemPrompt, jsonMode = false, maxTokens = 700, temperature = 0.6 }) {
  const safeProvider = sanitizeProvider(provider);
  const trimmedKey = typeof apiKey === 'string' ? apiKey.trim() : '';
  if (!trimmedKey) {
    throw new Error('MISSING_KEY');
  }

  const safeModel = resolveModel(safeProvider, model);

  if (safeProvider === 'gemini') {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(safeModel)}:generateContent`;
    const body = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature,
        maxOutputTokens: maxTokens,
        ...(jsonMode ? { responseMimeType: 'application/json' } : {})
      }
    };

    const res = await fetchWithTimeout(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': trimmedKey
      },
      body: JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(sanitizeApiError(data?.error?.message || `Gemini API Error (${res.status})`));
    }
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty response received from Gemini.');
    return text;
  }

  const endpoint =
    safeProvider === 'openai'
      ? 'https://api.openai.com/v1/chat/completions'
      : 'https://api.groq.com/openai/v1/chat/completions';

  const messages = systemPrompt
    ? [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ]
    : [{ role: 'user', content: prompt }];

  const res = await fetchWithTimeout(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${trimmedKey}`
    },
    body: JSON.stringify({
      model: safeModel,
      messages,
      temperature,
      max_tokens: maxTokens,
      ...(jsonMode ? { response_format: { type: 'json_object' } } : {})
    })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(sanitizeApiError(data?.error?.message || `${safeProvider.toUpperCase()} API Error (${res.status})`));
  }
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error(`Empty response received from ${safeProvider.toUpperCase()}.`);
  return content;
}

async function callProviderMessages({ provider, apiKey, model, systemPrompt, messages, maxTokens = 850, temperature = 0.5 }) {
  const safeProvider = sanitizeProvider(provider);
  const trimmedKey = typeof apiKey === 'string' ? apiKey.trim() : '';
  if (!trimmedKey) {
    throw new Error('MISSING_KEY');
  }

  const safeModel = resolveModel(safeProvider, model);
  const boundedMessages = (Array.isArray(messages) ? messages : [])
    .slice(-24)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({
      role: m.role,
      content: limitText(m.content, 4000)
    }));

  if (safeProvider === 'gemini') {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(safeModel)}:generateContent`;
    const body = {
      ...(systemPrompt ? { systemInstruction: { parts: [{ text: systemPrompt }] } } : {}),
      contents: boundedMessages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      })),
      generationConfig: {
        temperature,
        maxOutputTokens: maxTokens
      }
    };

    const res = await fetchWithTimeout(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': trimmedKey
      },
      body: JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(sanitizeApiError(data?.error?.message || `Gemini API Error (${res.status})`));
    }
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty response received from Gemini.');
    return text;
  }

  const endpoint =
    safeProvider === 'openai'
      ? 'https://api.openai.com/v1/chat/completions'
      : 'https://api.groq.com/openai/v1/chat/completions';

  const payloadMessages = systemPrompt
    ? [{ role: 'system', content: systemPrompt }, ...boundedMessages]
    : boundedMessages;

  const res = await fetchWithTimeout(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${trimmedKey}`
    },
    body: JSON.stringify({
      model: safeModel,
      messages: payloadMessages,
      temperature,
      max_tokens: maxTokens
    })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(sanitizeApiError(data?.error?.message || `${safeProvider.toUpperCase()} API Error (${res.status})`));
  }
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error(`Empty response received from ${safeProvider.toUpperCase()}.`);
  return content;
}

/**
 * Generates the exact reusable DSA Interviewer prompt (also copyable for ChatGPT/Gemini/Claude).
 */
export function buildDsaInterviewerPrompt({ experience, language, questionTitle, difficulty, sectionTitle }) {
  const safeExp = limitText(experience || '1-2 years experience', 60);
  const safeLang = limitText(language || 'Java', 40);
  const safeTitle = limitText(questionTitle || '', 180);
  const safeDiff = limitText(difficulty || 'Medium', 20);
  const safeSection = limitText(sectionTitle || '', 150);

  const focusLine = safeTitle
    ? `Focus Topic: "${safeTitle}" (Difficulty: ${safeDiff}${safeSection ? `, Module: ${safeSection}` : ''}). Present this problem (or a closely related interview variant if conceptual) without revealing the answer.`
    : `Give me ONE coding problem at my level (easy to medium).`;

  return `Act as a strict but fair DSA / Backend interviewer at a top product-based tech company.
About me: ${safeExp}, coding in ${safeLang}.
${focusLine}

Rules:
1. Give me ONE problem at my level: state the problem clearly, input, output, and one example (or scenario/requirements if architectural/Java concept). Tell me to aim for about 25 minutes.
2. Never give me the solution or the final code. If I am stuck, give one hint at a time, smallest hint first, only when I ask.
3. When I share my approach or code: ask me its time and space complexity (or trade-offs/internal working), ask me to dry-run one example, and point out one edge case I missed.
4. Ask one follow-up a real interviewer would ask (make it faster, scale it, or change a constraint).
5. When I say "end", score me 1 to 4 on: problem solving, code quality, communication, testing. Then give 2 things to fix and the next problem to practise.
Do not use emojis. Start now with the problem.`;
}

/**
 * Multi-turn Mock Interviewer turn using the user's BYOK AI key.
 */
export async function sendMockInterviewTurn({
  messages,
  experience,
  language,
  questionTitle,
  difficulty,
  sectionTitle,
  aiConfig
}) {
  const systemPrompt = buildDsaInterviewerPrompt({
    experience,
    language,
    questionTitle,
    difficulty,
    sectionTitle
  });

  const turnMessages =
    Array.isArray(messages) && messages.length > 0
      ? messages
      : [{ role: 'user', content: 'Start now with the problem.' }];

  return callProviderMessages({
    provider: aiConfig.provider,
    apiKey: aiConfig.apiKey,
    model: aiConfig.model,
    systemPrompt,
    messages: turnMessages,
    maxTokens: 900,
    temperature: 0.5
  });
}

/**
 * Dynamic BYOK AI Hinglish Question Explainer (No Code, Walkthrough Example Only).
 */
export async function fetchAiHinglishExplanation({ questionTitle, difficulty, sectionTitle, aiConfig }) {
  const safeTitle = limitText(questionTitle, 180);
  const safeDiff = limitText(difficulty, 20);
  const safeSection = limitText(sectionTitle, 150);

  const prompt = `You are a friendly senior Java Backend Engineer mentoring a junior developer in Hinglish (natural mix of Hindi and English written in Latin script).

Task: Explain the DSA interview problem "${safeTitle}" (Difficulty: ${safeDiff}, Topic: ${safeSection}).

STRICT RULES YOU MUST FOLLOW:
1. Language: Clear, conversational, encouraging Hinglish (e.g., "Bhai, is question mein humein ek array diya gaya hai...").
2. Content:
   - **Problem Kya Keh Raha Hai (Plain Hinglish):** Explain what the problem asks in 2-3 simple lines without jargon.
   - **Step-by-Step Walkthrough Example:** Create a small concrete input example, trace it step-by-step, and show the exact output and why that output comes.
   - **Edge Cases & Java Tip:** Mention 1-2 tricky edge cases and which Java 17 data structure (like HashMap, ArrayDeque, PriorityQueue) fits naturally.
3. **NO CODE & NO FULL SOLUTION:** Do NOT write Java/Python/C++ code and do NOT reveal the complete optimal algorithm. Only help the student deeply understand the question and dry-run example so they can think of the solution themselves!
4. Keep formatting clean with short bullet points and bold headings. Do not use emojis.`;

  return callProviderChat({
    provider: aiConfig.provider,
    apiKey: aiConfig.apiKey,
    model: aiConfig.model,
    prompt,
    maxTokens: 700,
    temperature: 0.6
  });
}

/**
 * Dynamic BYOK AI Auto-Section & Question Generator Service.
 */
export async function generateAiSectionData({ topicPrompt, questionCount, targetLpa, designation, aiConfig }) {
  const safeTopic = limitText(topicPrompt, 600);
  const safeCount = Math.min(25, Math.max(1, Number(questionCount) || 10));
  const safeLpa = limitText(targetLpa, 50);
  const safeDesig = limitText(designation, 80);

  const prompt = `You are a Principal Java Backend Architect preparing a candidate for a ${safeLpa} ${safeDesig} role.
Generate a structured interview preparation module on the topic: "${safeTopic}" with exactly ${safeCount} high-yield interview questions/topics.

CRITICAL OUTPUT RULES:
- Respond ONLY with valid raw JSON (no markdown code fences, no backticks, no extra text, no emojis).
- Follow this exact JSON schema:
{
  "title": "Concise Section Title (e.g., Core Java & Multithreading Mastery)",
  "subtitle": "Short 2-4 word tag (e.g., Backend Core Module)",
  "objective": "One clear sentence explaining the interview goal of this module.",
  "patterns": ["Concept 1", "Concept 2", "Concept 3", "Concept 4", "Concept 5"],
  "javaFocus": "Specific Java 17 / Spring / Backend APIs & tools to master here.",
  "questions": [
    {
      "title": "Clear, specific interview question or coding topic",
      "difficulty": "Easy" | "Medium" | "Hard",
      "pattern": "Core concept or pattern tag",
      "lcSlug": "optional-leetcode-slug-if-dsa-else-empty-string",
      "customLcUrl": "https://www.geeksforgeeks.org/... or official doc/practice search URL",
      "customYtUrl": "https://www.youtube.com/results?search_query=..."
    }
  ]
}
Ensure a realistic mix of Easy, Medium, and Hard interview questions tailored for ${safeLpa} Java backend interviews.`;

  const rawText = await callProviderChat({
    provider: aiConfig.provider,
    apiKey: aiConfig.apiKey,
    model: aiConfig.model,
    prompt,
    systemPrompt: 'You output strictly valid JSON objects without markdown formatting.',
    jsonMode: true,
    maxTokens: 2500,
    temperature: 0.5
  });

  const cleanedJson = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  let parsed;
  try {
    parsed = JSON.parse(cleanedJson);
  } catch {
    throw new Error('AI returned an unexpected format. Please try generating again.');
  }

  if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
    throw new Error('AI did not return any questions. Please try a clearer topic prompt.');
  }

  return {
    title: limitText(parsed.title, 150),
    subtitle: limitText(parsed.subtitle, 80),
    objective: limitText(parsed.objective, 400),
    patterns: Array.isArray(parsed.patterns)
      ? parsed.patterns.slice(0, 12).map((p) => limitText(String(p), 60)).filter(Boolean)
      : [],
    javaFocus: limitText(parsed.javaFocus, 300),
    questions: parsed.questions.slice(0, 25).map((q, idx) => ({
      title: limitText(q?.title, 180) || `Topic ${idx + 1}`,
      difficulty: ['Easy', 'Medium', 'Hard'].includes(q?.difficulty) ? q.difficulty : 'Medium',
      pattern: limitText(q?.pattern, 80),
      lcSlug: sanitizeSlug(q?.lcSlug),
      customLcUrl: sanitizeUrl(q?.customLcUrl),
      customYtUrl: sanitizeUrl(q?.customYtUrl)
    }))
  };
}
