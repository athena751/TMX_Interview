import { useMemo, useState } from 'react';
import { parse } from './parser/index.js';

const EXAMPLES = [
  '1 + 2 = 3',
  '2 * 3 + 4 = 10',
  '2 * (3 + 4) = 10',
  '6 = 10 / 2 + 1',
  '12 + 3 != 4 / 2 + 5',
  '2 + 3 * 2 = 10',
  '2 * 3 + 4 != 10',
  '1 + (2 = 3',
];

export default function App() {
  const [input, setInput] = useState('2 * 3 + 4 = 10');

  const result = useMemo(() => {
    if (!input.trim()) return null;
    return parse(input);
  }, [input]);

  return (
    <div className="app">
      <h1>Equation Parser</h1>
      <p className="subtitle">
        Nearley + Moo. Supports <code>+ - * /</code>, comparisons <code>= !=</code>,
        parentheses, and standard precedence.
      </p>

      <div className="input-row">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Try: 2 * 3 + 4 = 10"
          spellCheck={false}
          autoFocus
        />
      </div>

      <div className="examples">
        {EXAMPLES.map((ex) => (
          <button key={ex} onClick={() => setInput(ex)}>{ex}</button>
        ))}
      </div>

      {result && <ResultView result={result} />}
    </div>
  );
}

function ResultView({ result }) {
  if (!result.ok) {
    return (
      <div className="result-panel error">
        <h2>Invalid query</h2>
        <pre>{result.error.snippet ?? result.error.message}</pre>
        <div className="error-meta">
          {result.error.message}
          {typeof result.error.col === 'number' && (
            <> &middot; line {result.error.line}, column {result.error.col}</>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="result-panel">
        <h2>Result</h2>
        {result.isStatement ? (
          <span className={`value-pill ${result.value ? 'true' : 'false'}`}>
            {String(result.value)}
          </span>
        ) : (
          <span className="value-pill num">{result.value}</span>
        )}
      </div>

      <div className="result-panel">
        <h2>Abstract Syntax Tree</h2>
        <pre>{JSON.stringify(result.ast, null, 2)}</pre>
      </div>
    </>
  );
}
