export type TokenType =
  | 'plain'
  | 'keyword'
  | 'string'
  | 'comment'
  | 'number'
  | 'tag'
  | 'attr';

export interface CodeToken {
  type: TokenType;
  value: string;
}

const JS_KEYWORDS = new Set([
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while',
  'switch', 'case', 'break', 'continue', 'new', 'this', 'class', 'extends',
  'import', 'export', 'from', 'default', 'async', 'await', 'try', 'catch',
  'throw', 'true', 'false', 'null', 'undefined', 'typeof', 'document', 'window',
]);

export function tokenizeLine(
  line: string,
  language: 'html' | 'css' | 'javascript'
): CodeToken[] {
  if (!line) return [{ type: 'plain', value: ' ' }];

  if (language === 'html') {
    return tokenizeHtmlLine(line);
  }
  if (language === 'css') {
    return tokenizeCssLine(line);
  }
  return tokenizeJsLine(line);
}

function tokenizeHtmlLine(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  const regex = /(<!--[\s\S]*?-->)|(<\/?[a-zA-Z0-9-]+)|(\s[a-zA-Z0-9:-]+(?==))|("[^"]*"|'[^']*')|(\/?>)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'plain', value: line.slice(lastIndex, match.index) });
    }
    if (match[1]) {
      tokens.push({ type: 'comment', value: match[1] });
    } else if (match[2] || match[5]) {
      tokens.push({ type: 'tag', value: match[0] });
    } else if (match[3]) {
      tokens.push({ type: 'attr', value: match[3] });
    } else if (match[4]) {
      tokens.push({ type: 'string', value: match[4] });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push({ type: 'plain', value: line.slice(lastIndex) });
  }
  return tokens;
}

function tokenizeCssLine(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  const regex = /(\/\*[\s\S]*?\*\/)|("[^"]*"|'[^']*')|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|s|ms|deg|fr)?\b)|(@[a-zA-Z-]+|--[a-zA-Z0-9-]+)|([a-zA-Z-]+(?=\s*:))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'plain', value: line.slice(lastIndex, match.index) });
    }
    if (match[1]) {
      tokens.push({ type: 'comment', value: match[1] });
    } else if (match[2]) {
      tokens.push({ type: 'string', value: match[2] });
    } else if (match[3]) {
      tokens.push({ type: 'number', value: match[3] });
    } else if (match[4]) {
      tokens.push({ type: 'keyword', value: match[4] });
    } else if (match[5]) {
      tokens.push({ type: 'attr', value: match[5] });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push({ type: 'plain', value: line.slice(lastIndex) });
  }
  return tokens;
}

function tokenizeJsLine(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  const regex = /(\/\/.*$|\/\*[\s\S]*?\*\/)|(`[^`]*`|"[^"]*"|'[^']*')|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_$][A-Za-z0-9_$]*\b)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'plain', value: line.slice(lastIndex, match.index) });
    }
    if (match[1]) {
      tokens.push({ type: 'comment', value: match[1] });
    } else if (match[2]) {
      tokens.push({ type: 'string', value: match[2] });
    } else if (match[3]) {
      tokens.push({ type: 'number', value: match[3] });
    } else if (match[4]) {
      tokens.push({
        type: JS_KEYWORDS.has(match[4]) ? 'keyword' : 'plain',
        value: match[4],
      });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push({ type: 'plain', value: line.slice(lastIndex) });
  }
  return tokens;
}
