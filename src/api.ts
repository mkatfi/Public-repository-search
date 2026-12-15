export type Repo = {
  id: number;
  full_name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  language: string | null;
  updated_at: string;
};

export type SearchResult = { total_count: number; items: Repo[] };

export type SearchOptions = {
  delay?: boolean; // wait a few seconds first, so the loading state stays visible
  fail?: boolean;  // send the request to a host that cannot resolve, so it really fails
};

const API = 'https://api.github.com';
const BROKEN_API = 'https://api.github.invalid';
export const DEMO_DELAY_MS = 4000;
export const NO_MATCH_TERM = 'qzxjvkwpz2027';

class HttpError extends Error {
  constructor(public status: number, public rateRemaining: string | null) {
    super('HTTP ' + status);
  }
}

function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const id = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => {
      clearTimeout(id);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

export async function searchRepos(
  query: string,
  { signal, delay = false, fail = false }: SearchOptions & { signal: AbortSignal }
): Promise<SearchResult> {
  if (delay) await sleep(DEMO_DELAY_MS, signal);
  const base = fail ? BROKEN_API : API;
  const url = `${base}/search/repositories?per_page=10&q=${encodeURIComponent(query)}`;
  const res = await fetch(url, { signal, headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new HttpError(res.status, res.headers.get('x-ratelimit-remaining'));
  return res.json();
}

// Turn a failure into a message that says what failed and what to do.
export function describeError(err: unknown): { title: string; message: string } {
  if (err instanceof HttpError) {
    if (err.status === 429 || (err.status === 403 && err.rateRemaining === '0')) {
      return {
        title: 'Search limit reached',
        message: 'GitHub allows only a few searches per minute without signing in. Wait about a minute, then search again.',
      };
    }
    if (err.status === 422) {
      return {
        title: 'GitHub could not read that search',
        message: 'The search term has characters or a format GitHub does not accept. Remove special characters and search again.',
      };
    }
    if (err.status >= 500) {
      return {
        title: 'GitHub is having problems',
        message: `The search request reached GitHub, but GitHub returned a server error (${err.status}). Try again in a few minutes.`,
      };
    }
    return {
      title: 'The search request was rejected',
      message: `GitHub answered with error ${err.status}. Try again, and if it keeps happening, try a different search term.`,
    };
  }
  return {
    title: 'Could not reach GitHub',
    message: 'The request did not get a response. Check your internet connection, then try again.',
  };
}
