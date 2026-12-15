import { useCallback, useEffect, useRef, useState } from 'react';
import { describeError, searchRepos, type Repo, type SearchOptions } from './api';

// One value describes the whole screen, so loading, error and empty can never overlap.
export type SearchState =
  | { status: 'idle' }
  | { status: 'loading'; query: string }
  | { status: 'error'; query: string; title: string; message: string }
  | { status: 'empty'; query: string }
  | { status: 'success'; query: string; total: number; items: Repo[] };

export function useRepoSearch() {
  const [state, setState] = useState<SearchState>({ status: 'idle' });
  const controllerRef = useRef<AbortController | null>(null);

  const search = useCallback(async (query: string, options: SearchOptions = {}) => {
    controllerRef.current?.abort(); // a newer search replaces the one in flight
    const controller = new AbortController();
    controllerRef.current = controller;

    setState({ status: 'loading', query });
    try {
      const data = await searchRepos(query, { ...options, signal: controller.signal });
      if (controller.signal.aborted) return;
      setState(
        data.total_count === 0
          ? { status: 'empty', query } // the request worked and found nothing
          : { status: 'success', query, total: data.total_count, items: data.items }
      );
    } catch (err) {
      if (controller.signal.aborted) return; // replaced by a newer search, so show nothing
      setState({ status: 'error', query, ...describeError(err) });
    }
  }, []);

  useEffect(() => () => controllerRef.current?.abort(), []);

  return { state, search };
}
