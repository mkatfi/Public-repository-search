type Props = { onDemo: (kind: 'loading' | 'error' | 'empty') => void };

export default function DemoControls({ onDemo }: Props) {
  return (
    <details className="demo">
      <summary>See the loading, error and empty states</summary>
      <p>Each button runs a real search and forces one state, so you can see it without editing any code.</p>
      <div className="demo-buttons">
        <button type="button" onClick={() => onDemo('loading')}>Show loading</button>
        <button type="button" onClick={() => onDemo('error')}>Show error</button>
        <button type="button" onClick={() => onDemo('empty')}>Show empty result</button>
      </div>
    </details>
  );
}
