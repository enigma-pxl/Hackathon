"use client";

import { useEffect, useState } from "react";

type State<S> = { value: S | null; error: boolean; fetchedAt: number | null };

/**
 * Fetches JSON from `url` now and every `intervalMs`. On a failed refresh the
 * last good value is kept and `error` is set. `reduce` can merge the new
 * response with the previous value (e.g. to see which prices moved).
 */
export function usePolling<T, S = T>(
  url: string,
  intervalMs: number,
  reduce: (prev: S | null, next: T) => S = (_prev, next) => next as unknown as S,
) {
  const [state, setState] = useState<State<S>>({ value: null, error: false, fetchedAt: null });

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(String(res.status));
        const next = (await res.json()) as T;
        if (alive) {
          setState((prev) => ({ value: reduce(prev.value, next), error: false, fetchedAt: Date.now() }));
        }
      } catch {
        if (alive) setState((prev) => ({ ...prev, error: true }));
      }
    }
    load();
    const id = setInterval(load, intervalMs);
    return () => {
      alive = false;
      clearInterval(id);
    };
    // `reduce` is expected to be a stable, module-level function.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, intervalMs]);

  return state;
}
