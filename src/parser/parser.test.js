import { describe, it, expect } from 'vitest';
import { parse } from './index.js';

const okValue = (input) => {
  const r = parse(input);
  if (!r.ok) throw new Error(`Expected parse to succeed for "${input}": ${r.error.message}`);
  return r.value;
};

describe('parser — provided examples', () => {
  it.each([
    ['1 + 2 = 3', true],
    ['2 * 3 + 4 = 10', true],
    ['2 * (3 + 4) = 10', false],
    ['6 = 10 / 2 + 1', true],
    ['12 + 3 != 4 / 2 + 5', true],
    ['2 + 3 * 2 = 10', false],
    ['2 * 3 + 4 != 10', false],
  ])('%s -> %s', (input, expected) => {
    expect(okValue(input)).toBe(expected);
  });

  it('1 + (2 = 3  is invalid and reports an error location', () => {
    const r = parse('1 + (2 = 3');
    expect(r.ok).toBe(false);
    expect(r.error.message).toMatch(/./);
    expect(typeof r.error.col).toBe('number');
  });
});

describe('parser — additional robustness cases', () => {
  it('handles arbitrary whitespace including tabs', () => {
    expect(okValue('  1\t+\t2   =    3 ')).toBe(true);
  });

  it('respects left-associativity of subtraction', () => {
    // 10 - 3 - 2 should be (10 - 3) - 2 = 5, not 10 - (3 - 2) = 9
    expect(okValue('10 - 3 - 2 = 5')).toBe(true);
    expect(okValue('10 - 3 - 2 = 9')).toBe(false);
  });

  it('respects left-associativity of division', () => {
    // 100 / 10 / 2 should be (100/10)/2 = 5, not 100/(10/2) = 20
    expect(okValue('100 / 10 / 2 = 5')).toBe(true);
  });

  it('supports nested parentheses', () => {
    expect(okValue('((1 + 2) * (3 + 4)) = 21')).toBe(true);
  });

  it('supports unary minus', () => {
    expect(okValue('-3 + 5 = 2')).toBe(true);
    expect(okValue('-(2 + 3) = -5')).toBe(true);
  });

  it('supports decimal numbers', () => {
    expect(okValue('1.5 + 2.5 = 4')).toBe(true);
    expect(okValue('0.1 + 0.2 != 0.3')).toBe(true); // floating-point reality check
  });

  it('evaluates bare arithmetic expressions to a number', () => {
    const r = parse('2 * 3 + 4');
    expect(r.ok).toBe(true);
    expect(r.isStatement).toBe(false);
    expect(r.value).toBe(10);
  });

  it('reports an error for an unknown symbol', () => {
    const r = parse('1 + 2 & 3');
    expect(r.ok).toBe(false);
    expect(typeof r.error.col).toBe('number');
  });

  it('reports an error for a trailing operator', () => {
    const r = parse('1 + ');
    expect(r.ok).toBe(false);
  });

  it('reports an error for unbalanced closing parenthesis', () => {
    const r = parse('1 + 2)');
    expect(r.ok).toBe(false);
  });

  it('produces an AST matching the structure of the input', () => {
    const r = parse('1 + 2 = 3');
    expect(r.ok).toBe(true);
    expect(r.ast).toMatchObject({
      type: 'Comparison',
      op: '=',
      left: {
        type: 'BinaryOp',
        op: '+',
        left: { type: 'Number', value: 1 },
        right: { type: 'Number', value: 2 },
      },
      right: { type: 'Number', value: 3 },
    });
  });
});
