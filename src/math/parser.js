// Kleiner, sicherer Termparser für Schülereingaben.
// Unterstützt: Zahlen mit Komma oder Punkt, Variablen (frei wählbar, z. B. t oder x),
// + − · / ^, Klammern, implizite Multiplikation (2t, 2(t+1), 1/3pi), π/pi, e,
// Funktionen sin, cos, tan, exp, sqrt, ln. Führt niemals Text als Code aus.

const FUNCS = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp,
  sqrt: Math.sqrt, ln: Math.log,
};
const CONSTS = { pi: Math.PI, 'π': Math.PI, e: Math.E };
export const MAX_LEN = 60;

export class ParseError extends Error {}

/** Eingabe vereinheitlichen: Minuszeichen, Malpunkte, Hochzahlen, Leerzeichen. */
export function normalize(input) {
  let s = String(input ?? '').trim();
  s = s.replace(/[−–—]/g, '-')
    .replace(/[·×⋅*]/g, '*')
    .replace(/[÷:]/g, '/')
    .replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4').replace(/⁵/g, '^5')
    .replace(/\s+/g, ' ');
  return s;
}

function tokenize(src, vars) {
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === ' ') { i++; continue; }
    if (/[0-9]/.test(c)) {
      let j = i; let seenSep = false;
      while (j < src.length && (/[0-9]/.test(src[j]) || ((src[j] === ',' || src[j] === '.') && !seenSep && /[0-9]/.test(src[j + 1] ?? '')))) {
        if (src[j] === ',' || src[j] === '.') seenSep = true;
        j++;
      }
      tokens.push({ type: 'num', value: parseFloat(src.slice(i, j).replace(',', '.')) });
      i = j; continue;
    }
    if (c === 'π') { tokens.push({ type: 'num', value: Math.PI, isConst: true }); i++; continue; }
    if (/[a-zA-Z]/.test(c)) {
      let j = i;
      while (j < src.length && /[a-zA-Z]/.test(src[j])) j++;
      let word = src.slice(i, j).toLowerCase();
      // Wort zerlegen: bekannte Funktionen/Konstanten/Variablen von links nach rechts
      while (word.length) {
        const fn = Object.keys(FUNCS).find(f => word.startsWith(f));
        if (fn) { tokens.push({ type: 'fn', name: fn }); word = word.slice(fn.length); continue; }
        if (word.startsWith('pi')) { tokens.push({ type: 'num', value: Math.PI, isConst: true }); word = word.slice(2); continue; }
        const ch = word[0];
        if (vars.includes(ch)) { tokens.push({ type: 'var', name: ch }); word = word.slice(1); continue; }
        if (ch === 'e') { tokens.push({ type: 'num', value: Math.E, isConst: true }); word = word.slice(1); continue; }
        throw new ParseError(`Unbekanntes Zeichen „${ch}“`);
      }
      i = j; continue;
    }
    if ('+-*/^()'.includes(c)) { tokens.push({ type: 'op', value: c }); i++; continue; }
    throw new ParseError(`Unbekanntes Zeichen „${c}“`);
  }
  // implizite Multiplikation einfügen
  const out = [];
  for (const t of tokens) {
    const prev = out[out.length - 1];
    const prevEndsValue = prev && (prev.type === 'num' || prev.type === 'var' || (prev.type === 'op' && prev.value === ')'));
    const curStartsValue = t.type === 'num' || t.type === 'var' || t.type === 'fn' || (t.type === 'op' && t.value === '(');
    if (prev && prev.type === 'num' && t.type === 'num' && !prev.isConst && !t.isConst) throw new ParseError('Zwei Zahlen hintereinander');
    if (prevEndsValue && curStartsValue) out.push({ type: 'op', value: '*' });
    out.push(t);
  }
  return out;
}

// Rekursiver Abstieg: expr = term (± term)* ; term = unary ((*|/) unary)* ;
// unary = -unary | power ; power = atom (^ unary)?
export function parse(input, vars = ['t', 'x']) {
  const src = normalize(input);
  if (!src) throw new ParseError('Leere Eingabe');
  if (src.length > MAX_LEN) throw new ParseError('Eingabe zu lang');
  const tokens = tokenize(src, vars);
  let pos = 0;
  const peek = () => tokens[pos];
  const eat = (v) => { const t = tokens[pos]; if (!t || t.value !== v) throw new ParseError(`„${v}“ erwartet`); pos++; };

  function expr() {
    let node = term();
    while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
      const op = tokens[pos++].value; node = { op, a: node, b: term() };
    }
    return node;
  }
  function term() {
    let node = unary();
    while (peek() && peek().type === 'op' && (peek().value === '*' || peek().value === '/')) {
      const op = tokens[pos++].value; node = { op, a: node, b: unary() };
    }
    return node;
  }
  function unary() {
    if (peek() && peek().type === 'op' && peek().value === '-') { pos++; return { op: 'neg', a: unary() }; }
    if (peek() && peek().type === 'op' && peek().value === '+') { pos++; return unary(); }
    return power();
  }
  function power() {
    const base = atom();
    if (peek() && peek().type === 'op' && peek().value === '^') { pos++; return { op: '^', a: base, b: unary() }; }
    return base;
  }
  function atom() {
    const t = peek();
    if (!t) throw new ParseError('Eingabe endet zu früh');
    if (t.type === 'num') { pos++; return { num: t.value }; }
    if (t.type === 'var') { pos++; return { v: t.name }; }
    if (t.type === 'fn') {
      pos++;
      if (peek() && peek().value === '(') { eat('('); const a = expr(); eat(')'); return { fn: t.name, a }; }
      return { fn: t.name, a: power() }; // z. B. sin x
    }
    if (t.value === '(') { pos++; const a = expr(); eat(')'); return a; }
    throw new ParseError('Unerwartetes Zeichen');
  }

  const tree = expr();
  if (pos !== tokens.length) throw new ParseError('Unerwartetes Ende');
  return tree;
}

export function evaluate(tree, scope = {}) {
  if ('num' in tree) return tree.num;
  if ('v' in tree) {
    if (!(tree.v in scope)) throw new ParseError(`Variable ${tree.v} nicht erlaubt`);
    return scope[tree.v];
  }
  if ('fn' in tree) return FUNCS[tree.fn](evaluate(tree.a, scope));
  const a = evaluate(tree.a, scope);
  switch (tree.op) {
    case 'neg': return -a;
    case '+': return a + evaluate(tree.b, scope);
    case '-': return a - evaluate(tree.b, scope);
    case '*': return a * evaluate(tree.b, scope);
    case '/': return a / evaluate(tree.b, scope);
    case '^': return Math.pow(a, evaluate(tree.b, scope));
  }
  throw new ParseError('Unbekannte Operation');
}

/** Liest eine Zahl (auch π-Ausdrücke wie 5pi/3). Gibt null bei ungültiger Eingabe. */
export function readNumber(input) {
  try {
    const v = evaluate(parse(input, []), {});
    return Number.isFinite(v) ? v : null;
  } catch { return null; }
}

export { CONSTS };
