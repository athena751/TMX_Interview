export function evaluate(node) {
  switch (node.type) {
    case 'Number':
      return node.value;
    case 'UnaryOp':
      return -evaluate(node.operand);
    case 'BinaryOp': {
      const l = evaluate(node.left);
      const r = evaluate(node.right);
      switch (node.op) {
        case '+': return l + r;
        case '-': return l - r;
        case '*': return l * r;
        case '/':
          if (r === 0) throw new Error('Division by zero');
          return l / r;
        default:
          throw new Error(`Unknown binary operator: ${node.op}`);
      }
    }
    case 'Comparison': {
      const l = evaluate(node.left);
      const r = evaluate(node.right);
      switch (node.op) {
        case '=':  return l === r;
        case '!=': return l !== r;
        default:
          throw new Error(`Unknown comparison operator: ${node.op}`);
      }
    }
    default:
      throw new Error(`Unknown AST node type: ${node.type}`);
  }
}

export function isStatement(node) {
  return node && node.type === 'Comparison';
}
