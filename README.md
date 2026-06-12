# Equation Parser

A small React + Vite demo that parses mathematical expressions using
[**Nearley**](https://nearley.js.org/) and [**Moo**](https://github.com/no-context/moo),
displays the parsed AST, and evaluates statements to `true` / `false`.

## Features

- Arithmetic: `+`, `-`, `*`, `/` (with standard precedence and left-associativity)
- Comparisons: `=`, `!=` (evaluated after arithmetic)
- Parentheses `(` `)` for explicit grouping
- Whitespace-insensitive
- Unary `-` / `+`
- Decimal numbers
- Friendly error messages with `line:column` and a caret pointing at the problem

## Getting started

```bash
npm install
npm run dev      # start the demo app (Vite dev server)
npm test         # run the Vitest suite
npm run build    # production build
```

The grammar is auto-compiled from `src/parser/grammar.ne` to `grammar.js`
before `dev`, `build`, and `test` (via the `predev` / `prebuild` / `pretest`
npm hooks). You can also build it manually:

```bash
npm run build:grammar
```

## Project layout

```
src/
  App.jsx              React UI
  main.jsx             React entry
  styles.css
  parser/
    lexer.js           Moo lexer (skips whitespace)
    grammar.ne         Nearley grammar (compiled to grammar.js)
    evaluator.js       AST evaluator
    index.js           parse() — returns { ok, ast, value, isStatement } or { ok:false, error }
    parser.test.js     Vitest suite
```

## Output shape

`parse(input)` always returns a plain object — it never throws:

```js
// Valid statement
{ ok: true, ast: { ... }, value: true,  isStatement: true }

// Valid bare arithmetic
{ ok: true, ast: { ... }, value: 10,   isStatement: false }

// Invalid input
{
  ok: false,
  error: {
    message: 'Syntax error ...',
    offset: 5,
    line: 1,
    col: 6,
    snippet: '1 + (2 = 3\n     ^',
  },
}
```

## Examples

| Input | Result |
| --- | --- |
| `1 + 2 = 3` | `true` |
| `2 * 3 + 4 = 10` | `true` |
| `2 * (3 + 4) = 10` | `false` |
| `6 = 10 / 2 + 1` | `true` |
| `12 + 3 != 4 / 2 + 5` | `true` |
| `2 + 3 * 2 = 10` | `false` |
| `2 * 3 + 4 != 10` | `false` |
| `1 + (2 = 3` | Invalid query — caret at column 7 |

## Test cases

The Vitest suite (`src/parser/parser.test.js`) covers all the examples from
the task plus additional robustness tests:

- whitespace / tabs
- left-associativity of `-` and `/`
- nested parentheses
- unary minus
- decimal numbers
- bare arithmetic evaluation (no comparison)
- unknown symbols (`&`)
- trailing operators
- unbalanced parentheses
- AST shape assertion
