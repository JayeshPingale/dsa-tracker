// Activity heatmap & streak utilities (pure, fast, validated)

const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Returns local calendar date as YYYY-MM-DD.
 */
export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Validates and sanitizes stored activity log map.
 */
export function sanitizeActivityLog(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const clean = {};
  for (const [key, val] of Object.entries(raw)) {
    if (DATE_KEY_REGEX.test(key)) {
      const count = Number(val);
      if (Number.isFinite(count) && count > 0) {
        clean[key] = Math.min(500, Math.floor(count));
      }
    }
  }
  return clean;
}

/**
 * Calculates current active day streak (today or yesterday inclusive).
 */
export function calculateStreak(activityLog) {
  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = getLocalDateKey(yesterday);

  let cursor = null;
  if ((activityLog[todayKey] || 0) > 0) {
    cursor = new Date(today);
  } else if ((activityLog[yesterdayKey] || 0) > 0) {
    cursor = new Date(yesterday);
  } else {
    return 0;
  }

  let streak = 0;
  for (let i = 0; i < 366; i++) {
    const key = getLocalDateKey(cursor);
    if ((activityLog[key] || 0) > 0) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

/**
 * Builds a 16-week (16 columns x 7 rows) activity grid ending on today's week.
 */
export function buildLast16WeeksGrid(activityLog) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Align end of grid to Saturday of the current week, or start 15 weeks before current Sunday
  const dayOfWeek = today.getDay(); // 0 = Sun .. 6 = Sat
  const startOfCurrentWeek = new Date(today);
  startOfCurrentWeek.setDate(today.getDate() - dayOfWeek);

  const gridStart = new Date(startOfCurrentWeek);
  gridStart.setDate(startOfCurrentWeek.getDate() - 15 * 7);

  const weeks = [];
  for (let w = 0; w < 16; w++) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      const cellDate = new Date(gridStart);
      cellDate.setDate(gridStart.getDate() + w * 7 + d);
      const isFuture = cellDate > today;
      const key = getLocalDateKey(cellDate);
      const count = isFuture ? 0 : activityLog[key] || 0;
      days.push({
        key,
        count,
        isFuture
      });
    }
    weeks.push(days);
  }
  return weeks;
}

/**
 * Returns motivational Hinglish subtitle matching current completion percentage.
 */
export function getMotivationLine(percent, solvedCount) {
  if (solvedCount === 0) return 'Shuruaat karo. Aaj ek problem solve karte hain.';
  if (percent <= 15) return 'Shuruaat ho gayi. Ab bas ruk mat.';
  if (percent <= 40) return 'Solid momentum hai. Roz thoda aage badho.';
  if (percent <= 75) return 'Aadha safar paar. Ab patterns aur speed lock karo.';
  if (percent < 100) return 'Final lap. Interview ready hone wale ho.';
  return 'Sab complete. Ab mock interviews confident hoke do.';
}
