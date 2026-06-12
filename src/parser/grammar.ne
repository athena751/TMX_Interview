@preprocessor esmodule

@{%
  import { lexer } from './lexer.js';

  const num = (tok) => ({
    type: 'Number',
    value: parseFloat(tok.value),
    text: tok.value,
    offset: tok.offset,
  });

  const bin = (op) => ([left, , right]) => ({
    type: 'BinaryOp',
    op,
    left,
    right,
  });

  const cmp = (op) => ([left, , right]) => ({
    type: 'Comparison',
    op,
    left,
    right,
  });
%}

@lexer lexer

# A program is either a comparison statement or a bare arithmetic expression.
Program     -> Comparison              {% id %}
             | AddExpr                 {% id %}

# Comparison sits above arithmetic so `+`/`-`/`*`/`/` bind tighter than `=`/`!=`.
Comparison  -> AddExpr %eq AddExpr     {% cmp('=')  %}
             | AddExpr %ne AddExpr     {% cmp('!=') %}

# Left-associative addition / subtraction.
AddExpr     -> AddExpr %plus  MulExpr  {% bin('+') %}
             | AddExpr %minus MulExpr  {% bin('-') %}
             | MulExpr                 {% id %}

# Left-associative multiplication / division (higher precedence).
MulExpr     -> MulExpr %times  Unary   {% bin('*') %}
             | MulExpr %divide Unary   {% bin('/') %}
             | Unary                   {% id %}

# Unary minus / plus for things like `-3` or `-(1+2)`.
Unary       -> %minus Unary            {% ([, expr]) => ({ type: 'UnaryOp', op: '-', operand: expr }) %}
             | %plus  Unary            {% ([, expr]) => expr %}
             | Primary                 {% id %}

Primary     -> %number                 {% ([tok]) => num(tok) %}
             | %lparen AddExpr %rparen {% ([, expr]) => expr %}
