import nearley from 'nearley';
import grammar from './grammar.js';
import { evaluate, isStatement } from './evaluator.js';

/**
 * Parse + evaluate a mathematical expression / statement.
 * Returns a plain object — never throws — so the UI layer can just render it.
 *
 *   { ok: true,  ast, value, isStatement }
 *   { ok: false, error: { message, offset, line, col, snippet } }
 */
export function parse(input) {
  const parser = new nearley.Parser(nearley.Grammar.fromCompiled(grammar));
  try {
    parser.feed(input);
  } catch (err) {
    return { ok: false, error: buildLexParseError(err, input) };
  }

  const { results } = parser;
  if (!results || results.length === 0) {
    return {
      ok: false,
      error: {
        message: 'Unexpected end of input',
        offset: input.length,
        line: 1,
        col: input.length + 1,
        snippet: pointTo(input, input.length),
      },
    };
  }

  // Nearley can return >1 parse tree for ambiguous grammars. Our grammar is
  // unambiguous, but guard anyway and pick the first.
  const ast = results[0];

  let value;
  try {
    value = evaluate(ast);
  } catch (err) {
    return {
      ok: false,
      error: { message: `Evaluation error: ${err.message}` },
    };
  }

  return { ok: true, ast, value, isStatement: isStatement(ast) };
}

function buildLexParseError(err, input) {
  // Nearley/Moo errors expose offset/line/col on the thrown error.
  const offset = typeof err.offset === 'number' ? err.offset : null;
  const line = typeof err.line === 'number' ? err.line : 1;
  const col = typeof err.col === 'number' ? err.col : (offset ?? 0) + 1;

  // Extract the offending token text from the moo / nearley message when
  // possible so users see a short, focused message instead of a wall of text.
  const short = shortMessage(err.message ?? String(err));

  return {
    message: short,
    offset,
    line,
    col,
    snippet: offset != null ? pointTo(input, offset) : null,
  };
}

function shortMessage(message) {
  const firstLine = message.split('\n').find((l) => l.trim().length) ?? message;
  return firstLine.trim();
}

function pointTo(input, offset) {
  const safeOffset = Math.max(0, Math.min(offset, input.length));
  return `${input}\n${' '.repeat(safeOffset)}^`;
}
