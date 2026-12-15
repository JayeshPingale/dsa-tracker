import { sanitizeSlug, sanitizeUrl } from './security';

const linkCache = new Map();

/**
 * Generates sanitized multi-platform practice & YouTube explanation URLs.
 * Results are cached per question signature to avoid repeated URL encoding on renders.
 */
export function getQuestionLinks(question) {
  const cacheKey = `${question.id}|${question.title}|${question.lcSlug || ''}|${question.customLcUrl || ''}|${question.customGfgUrl || ''}|${question.customYtUrl || ''}`;
  const cached = linkCache.get(cacheKey);
  if (cached) return cached;

  const encodedTitle = encodeURIComponent(question.title);
  const safeSlug = sanitizeSlug(question.lcSlug);
  const defaultLcUrl = safeSlug
    ? `https://leetcode.com/problems/${safeSlug}/`
    : `https://leetcode.com/problemset/?search=${encodedTitle}`;

  const links = {
    leetcode: sanitizeUrl(question.customLcUrl, defaultLcUrl),
    gfg: sanitizeUrl(
      question.customGfgUrl,
      `https://www.geeksforgeeks.org/explore?page=1&sortBy=submissions&search=${encodedTitle}`
    ),
    neetcode: `https://neetcode.io/practice?search=${encodedTitle}`,
    striver: `https://www.google.com/search?q=site%3Atakeuforward.org+${encodedTitle}`,
    code360: `https://www.naukri.com/code360/problems?search=${encodedTitle}`,
    ytStriver: sanitizeUrl(
      question.customYtUrl,
      `https://www.youtube.com/results?search_query=${encodedTitle}+Striver+Java`
    ),
    ytNeetcode: `https://www.youtube.com/results?search_query=${encodedTitle}+NeetCode+explanation`,
    ytJavaHindi: `https://www.youtube.com/results?search_query=${encodedTitle}+Java+explanation+Hindi`
  };

  if (linkCache.size > 500) {
    linkCache.clear();
  }
  linkCache.set(cacheKey, links);
  return links;
}
