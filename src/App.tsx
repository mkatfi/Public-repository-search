import { useState } from 'react';
import { NO_MATCH_TERM } from './api';
import { useRepoSearch, type SearchState } from './useRepoSearch';
import SearchForm from './components/SearchForm';
import DemoControls from './components/DemoControls';
import { EmptyView, ErrorView, IdleView, LoadingView, ResultsView } from './components/StateViews';

// Text announced by screen readers on every state change
function statusText(s: SearchState): string {
  switch (s.status) {
    case 'loading': return `Searching GitHub for ${s.query}.`;
    case 'error': return `Search failed. ${s.title}.`;
    case 'empty': return `Search finished. No repositories matched ${s.query}.`;
    case 'success': return `Showing ${s.items.length} of ${s.total} repositories for ${s.query}.`;
    default: return '';
  }
}

export default function App() {
  const { state, search } = useRepoSearch();
  const [term, setTerm] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);

  function handleSubmit() {
    const q = term.trim();
    if (!q) {
      setFieldError('Enter a search term, for example "react".'); // a form mistake, not a search state
      return;
    }
    setFieldError(null);
    search(q);
  }

  function handleDemo(kind: 'loading' | 'error' | 'empty') {
    setFieldError(null);
    if (kind === 'empty') {
      setTerm(NO_MATCH_TERM);
      search(NO_MATCH_TERM);
    } else {
      setTerm('react');
      search('react', kind === 'loading' ? { delay: true } : { fail: true });
    }
  }

  return (
    <main>
      <h1>Repository search</h1>
      <p className="lede">Search public repositories on GitHub.</p>

      <SearchForm
        value={term}
        error={fieldError}
        onChange={v => { setTerm(v); setFieldError(null); }}
        onSubmit={handleSubmit}
      />
      <DemoControls onDemo={handleDemo} />

      <p className="vh" role="status">{statusText(state)}</p>

      <section aria-labelledby="view-title">
        <h2 id="view-title" className="vh">Results</h2>
        <div aria-busy={state.status === 'loading'}>
          {state.status === 'idle' && <IdleView />}
          {state.status === 'loading' && <LoadingView query={state.query} />}
          {state.status === 'error' && (
            // Retry sends a normal request, not the forced failure from the demo
            <ErrorView title={state.title} message={state.message} onRetry={() => search(state.query)} />
          )}
          {state.status === 'empty' && <EmptyView query={state.query} />}
          {state.status === 'success' && <ResultsView query={state.query} total={state.total} items={state.items} />}
        </div>
      </section>
    </main>
  );
}
