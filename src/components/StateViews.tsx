import type { Repo } from '../api';

export function IdleView() {
  return <p className="summary">Type a term and press Search to see repositories.</p>;
}

export function LoadingView({ query }: { query: string }) {
  return (
    <>
      <div className="panel loading">
        <span className="icon" />
        <div>
          <h3>Searching for "{query}"</h3>
          <p>Waiting for GitHub to answer. This usually takes a second or two.</p>
        </div>
      </div>
      <ul className="skeleton" aria-hidden="true">
        <li /><li /><li />
      </ul>
    </>
  );
}

type ErrorProps = { title: string; message: string; onRetry: () => void };

export function ErrorView({ title, message, onRetry }: ErrorProps) {
  return (
    <div className="panel error" role="alert">
      <span className="icon" aria-hidden="true">!</span>
      <div>
        <h3>{title}</h3>
        <p>{message}</p>
        <div className="actions">
          <button type="button" className="primary" onClick={onRetry}>Try again</button>
        </div>
      </div>
    </div>
  );
}

export function EmptyView({ query }: { query: string }) {
  return (
    <div className="panel empty">
      <span className="icon" aria-hidden="true">0</span>
      <div>
        <h3>No repositories match "{query}"</h3>
        <p>The search worked, but GitHub has no public repositories for this term.</p>
        <p>Try fewer words, a different spelling, or a more general term.</p>
      </div>
    </div>
  );
}

type ResultsProps = { query: string; total: number; items: Repo[] };

export function ResultsView({ query, total, items }: ResultsProps) {
  const nf = new Intl.NumberFormat();
  return (
    <>
      <p className="summary">
        Showing {items.length} of {nf.format(total)} repositories for "{query}"
      </p>
      <ul className="repos">
        {items.map(r => (
          <li key={r.id} className="repo">
            <h3><a href={r.html_url}>{r.full_name}</a></h3>
            {r.description && <p>{r.description}</p>}
            <div className="meta">
              <span>{nf.format(r.stargazers_count)} stars</span>
              {r.language && <span>{r.language}</span>}
              <span>Updated {new Date(r.updated_at).toLocaleDateString()}</span>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
