import moo from 'moo';

// Single Moo lexer shared by the grammar and any tooling that needs
// token-level info (e.g. error reporting / future syntax highlighting).
export const lexer = moo.compile({
  ws:      { match: /[ \t]+/, lineBreaks: false },
  nl:      { match: /\n/, lineBreaks: true },
  number:  /(?:[0-9]+\.[0-9]+|\.[0-9]+|[0-9]+)/,
  ne:      '!=',
  eq:      '=',
  plus:    '+',
  minus:   '-',
  times:   '*',
  divide:  '/',
  lparen:  '(',
  rparen:  ')',
});

// Nearley calls lexer.next() repeatedly; we want to skip whitespace tokens
// without losing offset info for error reporting. Wrap the lexer.
const originalNext = lexer.next.bind(lexer);
lexer.next = function next() {
  let tok = originalNext();
  while (tok && (tok.type === 'ws' || tok.type === 'nl')) {
    tok = originalNext();
  }
  return tok;
};
