import type { FormEvent } from 'react';

type Props = {
  value: string;
  error: string | null;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

export default function SearchForm({ value, error, onChange, onSubmit }: Props) {
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit();
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor="q">Search term</label>
      <div className="row">
        <input
          id="q"
          type="search"
          autoComplete="off"
          placeholder="for example: react"
          value={value}
          onChange={e => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'q-error' : undefined}
        />
        <button type="submit" className="primary">Search</button>
      </div>
      {error && <p id="q-error" className="field-error">{error}</p>}
    </form>
  );
}
