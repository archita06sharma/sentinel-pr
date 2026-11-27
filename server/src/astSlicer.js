import { parse } from '@babel/parser';
import traverse from '@babel/traverse';

function getMethodName(node) {
  if (node.key.type === 'Identifier' && !node.computed) {
    return node.key.name;
  }

  if (
    node.key.type === 'StringLiteral' ||
    node.key.type === 'NumericLiteral'
  ) {
    return String(node.key.value);
  }

  if (node.key.type === 'PrivateName') {
    return `#${node.key.id.name}`;
  }

  return null;
}

function getCalleeName(node) {
  if (node.type === 'Identifier') {
    return node.name;
  }

  if (node.type === 'ThisExpression') {
    return 'this';
  }

  if (node.type === 'Super') {
    return 'super';
  }

  if (
    node.type === 'MemberExpression' ||
    node.type === 'OptionalMemberExpression'
  ) {
    const objectName = getCalleeName(node.object);
    let propertyName;

    if (!node.computed && node.property.type === 'Identifier') {
      propertyName = node.property.name;
    } else if (
      node.computed &&
      (node.property.type === 'StringLiteral' ||
        node.property.type === 'NumericLiteral')
    ) {
      propertyName = String(node.property.value);
    }

    return objectName && propertyName
      ? `${objectName}.${propertyName}`
      : null;
  }

  return null;
}

export function extractDefinitions(code) {
  const ast = parse(code, { sourceType: 'unambiguous' });
  const definitions = [];

  traverse(ast, {
    FunctionDeclaration(path) {
      if (path.node.id) {
        definitions.push(path.node.id.name);
      } else if (path.parentPath.isExportDefaultDeclaration()) {
        definitions.push('default');
      }
    },

    VariableDeclarator(path) {
      const { id, init } = path.node;

      if (
        id.type === 'Identifier' &&
        init &&
        (init.type === 'FunctionExpression' ||
          init.type === 'ArrowFunctionExpression')
      ) {
        definitions.push(id.name);
      }
    },

    ClassMethod(path) {
      const name = getMethodName(path.node);
      if (name) definitions.push(name);
    },

    ClassPrivateMethod(path) {
      const name = getMethodName(path.node);
      if (name) definitions.push(name);
    },

    ObjectMethod(path) {
      const name = getMethodName(path.node);
      if (name) definitions.push(name);
    },

    ExportDefaultDeclaration(path) {
      const declaration = path.node.declaration;

      if (
        declaration.type === 'FunctionExpression' ||
        declaration.type === 'ArrowFunctionExpression'
      ) {
        definitions.push('default');
      }
    },
  });

  return definitions;
}

export function extractCalls(code) {
  const ast = parse(code, { sourceType: 'unambiguous' });
  const calls = [];

  function recordCall(path) {
    const name = getCalleeName(path.node.callee);
    if (name) calls.push(name);
  }

  traverse(ast, {
    CallExpression: recordCall,
    OptionalCallExpression: recordCall,
  });

  return calls;
}