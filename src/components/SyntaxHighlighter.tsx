import React from 'react';

interface Token {
  type: 'plain' | 'keyword' | 'builtin' | 'string' | 'comment' | 'decorator' | 'number' | 'func' | 'flag';
  value: string;
}

const PYTHON_KEYWORDS = new Set([
  'import', 'from', 'as', 'def', 'async', 'await', 'class', 'return', 'if',
  'elif', 'else', 'for', 'in', 'while', 'try', 'except', 'with', 'pass',
  'not', 'and', 'or', 'is', 'None', 'True', 'False', 'lambda', 'raise', 'yield',
]);

const PYTHON_BUILTINS = new Set([
  'str', 'int', 'float', 'bool', 'list', 'dict', 'set', 'tuple', 'print',
  'isinstance', 'type', 'Any', 'Literal', 'BaseModel', 'dataclass',
]);

function tokenizePythonLine(line: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < line.length) {
    // Comment
    if (line[i] === '#') {
      tokens.push({ type: 'comment', value: line.slice(i) });
      break;
    }

    // Decorator
    if (line[i] === '@' && (i === 0 || /\s/.test(line[i - 1]))) {
      const match = line.slice(i).match(/^@[A-Za-z_][A-Za-z0-9_.]*/);
      if (match) {
        tokens.push({ type: 'decorator', value: match[0] });
        i += match[0].length;
        continue;
      }
    }

    // Prefixed or standard string
    if (
      line[i] === '"' ||
      line[i] === "'" ||
      ((line[i] === 'f' || line[i] === 'r' || line[i] === 'b') &&
        (line[i + 1] === '"' || line[i + 1] === "'"))
    ) {
      let start = i;
      if (line[i] === 'f' || line[i] === 'r' || line[i] === 'b') {
        i += 1;
      }
      const quote = line[i];
      const triple = line.slice(i, i + 3) === quote.repeat(3);
      i += triple ? 3 : 1;
      while (i < line.length) {
        if (line[i] === '\\') {
          i += 2;
          continue;
        }
        if (triple && line.slice(i, i + 3) === quote.repeat(3)) {
          i += 3;
          break;
        }
        if (!triple && line[i] === quote) {
          i += 1;
          break;
        }
        i += 1;
      }
      tokens.push({ type: 'string', value: line.slice(start, i) });
      continue;
    }

    // Number
    if (/\d/.test(line[i]) && (i === 0 || !/[A-Za-z_]/.test(line[i - 1]))) {
      const match = line.slice(i).match(/^\d+(\.\d+)?/);
      if (match) {
        tokens.push({ type: 'number', value: match[0] });
        i += match[0].length;
        continue;
      }
    }

    // Identifier
    if (/[A-Za-z_]/.test(line[i])) {
      const match = line.slice(i).match(/^[A-Za-z_][A-Za-z0-9_]*/);
      if (match) {
        const word = match[0];
        const nextChar = line[i + word.length];
        if (PYTHON_KEYWORDS.has(word)) {
          tokens.push({ type: 'keyword', value: word });
        } else if (PYTHON_BUILTINS.has(word) || /^[A-Z][A-Za-z0-9_]*$/.test(word)) {
          tokens.push({ type: 'builtin', value: word });
        } else if (nextChar === '(') {
          tokens.push({ type: 'func', value: word });
        } else {
          tokens.push({ type: 'plain', value: word });
        }
        i += word.length;
        continue;
      }
    }

    // Plain character
    tokens.push({ type: 'plain', value: line[i] });
    i += 1;
  }

  return tokens;
}

function tokenizeBashLine(line: string): Token[] {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#')) {
    return [{ type: 'comment', value: line }];
  }
  const tokens: Token[] = [];
  const parts = line.split(/(\s+|"[^"]*"|'[^']*')/g);
  let seenCmd = false;
  for (const part of parts) {
    if (!part) continue;
    if (/^\s+$/.test(part)) {
      tokens.push({ type: 'plain', value: part });
    } else if (part.startsWith('"') || part.startsWith("'")) {
      tokens.push({ type: 'string', value: part });
    } else if (!seenCmd) {
      seenCmd = true;
      tokens.push({ type: 'keyword', value: part });
    } else if (part.startsWith('-')) {
      tokens.push({ type: 'flag', value: part });
    } else if (part.includes('=')) {
      const [left, ...rest] = part.split('=');
      tokens.push({ type: 'builtin', value: left });
      tokens.push({ type: 'plain', value: '=' });
      tokens.push({ type: 'string', value: rest.join('=') });
    } else {
      tokens.push({ type: 'plain', value: part });
    }
  }
  return tokens;
}

function tokenClassName(type: Token['type']): string {
  switch (type) {
    case 'keyword':
      return 'text-teal-700 dark:text-teal-300 font-medium';
    case 'decorator':
      return 'text-amber-700 dark:text-amber-300';
    case 'builtin':
      return 'text-sky-700 dark:text-sky-300';
    case 'func':
      return 'text-indigo-700 dark:text-indigo-300';
    case 'string':
      return 'text-emerald-700 dark:text-emerald-300';
    case 'number':
      return 'text-amber-700 dark:text-amber-300';
    case 'flag':
      return 'text-sky-700 dark:text-sky-300';
    case 'comment':
      return 'text-slate-400 dark:text-slate-500 italic';
    default:
      return 'text-slate-800 dark:text-slate-200';
  }
}

interface SyntaxHighlighterProps {
  code: string;
  language: 'python' | 'bash' | 'json';
  showLineNumbers?: boolean;
  highlightLines?: number[];
}

export const SyntaxHighlighter: React.FC<SyntaxHighlighterProps> = ({
  code,
  language,
  showLineNumbers = true,
  highlightLines = [],
}) => {
  const lines = code.split('\n');
  const highlightSet = new Set(highlightLines);

  return (
    <pre className="docs-scroll overflow-x-auto py-4 text-[13px] leading-[1.68] font-mono">
      <code>
        {lines.map((line, index) => {
          const lineNumber = index + 1;
          const isHighlighted = highlightSet.has(lineNumber);
          const tokens =
            language === 'bash' ? tokenizeBashLine(line) : tokenizePythonLine(line);

          return (
            <div
              key={lineNumber}
              className={`flex px-4 transition-colors ${
                isHighlighted
                  ? 'bg-teal-500/[0.08] dark:bg-teal-400/[0.10]'
                  : 'hover:bg-slate-900/[0.025] dark:hover:bg-white/[0.02]'
              }`}
            >
              {showLineNumbers && (
                <span
                  aria-hidden="true"
                  className={`mr-5 inline-block w-6 shrink-0 select-none text-right tabular-nums text-[12px] ${
                    isHighlighted
                      ? 'text-teal-700 dark:text-teal-300 font-medium'
                      : 'text-slate-400 dark:text-slate-600'
                  }`}
                >
                  {lineNumber}
                </span>
              )}
              <span className="whitespace-pre">
                {tokens.length === 0 ? (
                  ' '
                ) : (
                  tokens.map((tok, idx) => (
                    <span key={idx} className={tokenClassName(tok.type)}>
                      {tok.value}
                    </span>
                  ))
                )}
              </span>
            </div>
          );
        })}
      </code>
    </pre>
  );
};
