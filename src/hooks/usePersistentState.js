import { useState, useEffect, useRef } from 'react';
import { safeJsonParse } from '../utils/security';

/**
 * Reads initial state safely from localStorage and persists updates
 * with an optional debounce so typing never stalls the main thread.
 */
export function usePersistentState(storageKey, defaultValue, { debounceMs = 0, sanitize } = {}) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return typeof defaultValue === 'function' ? defaultValue() : defaultValue;
      const parsed = safeJsonParse(raw, null);
      if (parsed === null) return typeof defaultValue === 'function' ? defaultValue() : defaultValue;
      return sanitize ? sanitize(parsed) : parsed;
    } catch {
      return typeof defaultValue === 'function' ? defaultValue() : defaultValue;
    }
  });

  const isFirstMount = useRef(true);

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }

    const save = () => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(state));
      } catch {
        // Ignore storage quota errors gracefully
      }
    };

    if (debounceMs <= 0) {
      save();
      return;
    }

    const timer = setTimeout(save, debounceMs);
    return () => clearTimeout(timer);
  }, [storageKey, state, debounceMs]);

  return [state, setState];
}
