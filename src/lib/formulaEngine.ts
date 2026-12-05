import type { Cell, CellValue, Sheet } from "@/lib/workspace";

export type FormulaResult = string | number | boolean | null;

const FORMULA_ERRORS = [
  "#REF!",
  "#DIV/0!",
  "#VALUE!",
  "#N/A",
  "#NAME?",
  "#NULL!",
  "#NUM!",
] as const;

export function isFormulaError(v: unknown): v is string {
  return typeof v === "string" && (FORMULA_ERRORS as readonly string[]).includes(v);
}

export function columnToIndex(col: string): number {
  let n = 0;
  const s = col.toUpperCase().replace(/\$/g, "");
  for (let i = 0; i < s.length; i++) n = n * 26 + (s.charCodeAt(i) - 64);
  return n - 1;
}

export function indexToColumn(index: number): string {
  let n = index + 1;
  let s = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    s = String.fromCharCode(65 + rem) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

export function cellRef(row: number, col: number): string {
  return `${indexToColumn(col)}${row + 1}`;
}

export interface CellAddress {
  col: number;
  row: number;
  sheet?: string;
}

const CELL_RE = /^\$?([A-Za-z]{1,3})\$?(\d+)$/;

export function parseCellRef(ref: string): CellAddress | null {
  let sheet: string | undefined;
  let body = ref.trim();
  if (body.includes("!")) {
    const [s, rest] = body.split("!");
    sheet = (s ?? "").replace(/^'|'$/g, "");
    body = rest ?? "";
  }
  const m = body.match(CELL_RE);
  if (!m) return null;
  return { col: columnToIndex(m[1]!), row: parseInt(m[2]!, 10) - 1, sheet };
}

export interface RangeAddress {
  start: CellAddress;
  end: CellAddress;
  sheet?: string;
}

export function parseRange(ref: string): RangeAddress | null {
  let sheet: string | undefined;
  let body = ref.trim();
  if (body.includes("!")) {
    const [s, rest] = body.split("!");
    sheet = (s ?? "").replace(/^'|'$/g, "");
    body = rest ?? "";
  }
  const parts = body.split(":");
  const start = parseCellRef(parts[0] ?? "");
  const end = parseCellRef(parts[1] ?? parts[0] ?? "");
  if (!start || !end) return null;
  return {
    start: { ...start, sheet: start.sheet ?? sheet },
    end: { ...end, sheet: end.sheet ?? sheet },
    sheet,
  };
}

function cellValue(cell: Cell | undefined): FormulaResult {
  if (!cell) return null;
  if (cell.formula && cell.result !== undefined) return cell.result as FormulaResult;
  return (cell.value ?? null) as FormulaResult;
}

function rawCellValue(cell: Cell | undefined): FormulaResult {
  if (!cell) return null;
  return (cell.raw ?? cell.value ?? null) as FormulaResult;
}

interface Ctx {
  sheet: Sheet;
  resolveSheet?: (name: string) => Sheet | undefined;
  evaluating: Set<string>;
}

function getSheet(ctx: Ctx, name?: string): Sheet {
  if (!name) return ctx.sheet;
  return ctx.resolveSheet?.(name) ?? ctx.sheet;
}

function getCell(ctx: Ctx, addr: CellAddress): Cell | undefined {
  const sh = getSheet(ctx, addr.sheet);
  return sh.rows[addr.row]?.[addr.col];
}

function getRangeValues(ctx: Ctx, range: RangeAddress): FormulaResult[] {
  const sh = getSheet(ctx, range.sheet ?? range.start.sheet);
  const r1 = Math.min(range.start.row, range.end.row);
  const r2 = Math.max(range.start.row, range.end.row);
  const c1 = Math.min(range.start.col, range.end.col);
  const c2 = Math.max(range.start.col, range.end.col);
  const out: FormulaResult[] = [];
  for (let r = r1; r <= r2; r++) {
    for (let c = c1; c <= c2; c++) {
      out.push(cellValue(sh.rows[r]?.[c]));
    }
  }
  return out;
}

function toNumber(v: FormulaResult): number {
  if (typeof v === "number") return v;
  if (typeof v === "boolean") return v ? 1 : 0;
  if (v === null || v === "") return 0;
  const n = Number(String(v).replace(/[,$%\s]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function toString(v: FormulaResult): string {
  if (v === null) return "";
  return String(v);
}

function toBool(v: FormulaResult): boolean {
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return v !== 0;
  if (v === null) return false;
  const s = String(v).toLowerCase();
  return s === "true" || s === "1" || s === "yes";
}

// ---------------- Tokenizer ----------------

type Tok =
  | { kind: "num"; value: number }
  | { kind: "str"; value: string }
  | { kind: "id"; value: string }
  | { kind: "op"; value: string }
  | { kind: "lp" }
  | { kind: "rp" }
  | { kind: "comma" }
  | { kind: "colon" };

function tokenize(input: string): Tok[] {
  const toks: Tok[] = [];
  let i = 0;
  const s = input;
  while (i < s.length) {
    const ch = s[i]!;
    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r") {
      i++;
      continue;
    }
    if (ch === "(") {
      toks.push({ kind: "lp" });
      i++;
      continue;
    }
    if (ch === ")") {
      toks.push({ kind: "rp" });
      i++;
      continue;
    }
    if (ch === ",") {
      toks.push({ kind: "comma" });
      i++;
      continue;
    }
    if (ch === ":") {
      toks.push({ kind: "colon" });
      i++;
      continue;
    }
    if (ch === '"') {
      let j = i + 1;
      let out = "";
      while (j < s.length) {
        if (s[j] === '"' && s[j + 1] === '"') {
          out += '"';
          j += 2;
          continue;
        }
        if (s[j] === '"') break;
        out += s[j];
        j++;
      }
      toks.push({ kind: "str", value: out });
      i = j + 1;
      continue;
    }
    if (ch === "'") {
      let j = i + 1;
      let out = "";
      while (j < s.length && s[j] !== "'") {
        out += s[j];
        j++;
      }
      toks.push({ kind: "id", value: out });
      i = j + 1;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let j = i;
      let num = "";
      while (j < s.length && /[0-9.eE+-]/.test(s[j]!)) {
        if ((s[j] === "+" || s[j] === "-") && !/[eE]/.test(num)) break;
        num += s[j];
        j++;
      }
      const n = Number(num);
      toks.push({ kind: "num", value: Number.isFinite(n) ? n : 0 });
      i = j;
      continue;
    }
    if (/[<>=!]/.test(ch)) {
      let op = ch;
      let j = i + 1;
      if (s[j] === "=" || s[j] === ">") {
        op += s[j];
        j++;
      }
      toks.push({ kind: "op", value: op });
      i = j;
      continue;
    }
    if ("+-*/^%&".includes(ch)) {
      toks.push({ kind: "op", value: ch });
      i++;
      continue;
    }
    // identifier / cell ref / function name / sheet-qualified ref
    if (/[A-Za-z_$]/.test(ch)) {
      let j = i;
      let id = "";
      while (j < s.length && /[A-Za-z0-9_.!$'[\]]/.test(s[j]!)) {
        id += s[j];
        j++;
      }
      toks.push({ kind: "id", value: id });
      i = j;
      continue;
    }
    // unknown char: skip
    i++;
  }
  return toks;
}

// ---------------- Parser ----------------

class Parser {
  toks: Tok[];
  pos = 0;
  ctx: Ctx;
  constructor(toks: Tok[], ctx: Ctx) {
    this.toks = toks;
    this.ctx = ctx;
  }

  peek(): Tok | undefined {
    return this.toks[this.pos];
  }
  next(): Tok | undefined {
    return this.toks[this.pos++];
  }
  expect(kind: Tok["kind"]): void {
    if (this.peek()?.kind === kind) this.pos++;
  }

  parseExpression(): FormulaResult {
    return this.parseComparison();
  }

  parseComparison(): FormulaResult {
    let left = this.parseConcat();
    while (
      this.peek()?.kind === "op" &&
      ["=", "<>", "<", "<=", ">", ">="].includes((this.peek() as { value: string }).value)
    ) {
      const op = (this.next() as { value: string }).value;
      const right = this.parseConcat();
      left = compare(op, left, right);
    }
    return left;
  }

  parseConcat(): FormulaResult {
    let left = this.parseAddSub();
    while (this.peek()?.kind === "op" && (this.peek() as { value: string }).value === "&") {
      this.next();
      const right = this.parseAddSub();
      left = toString(left) + toString(right);
    }
    return left;
  }

  parseAddSub(): FormulaResult {
    let left = this.parseMulDiv();
    while (
      this.peek()?.kind === "op" &&
      ["+", "-"].includes((this.peek() as { value: string }).value)
    ) {
      const op = (this.next() as { value: string }).value;
      const right = this.parseMulDiv();
      left = op === "+" ? toNumber(left) + toNumber(right) : toNumber(left) - toNumber(right);
    }
    return left;
  }

  parseMulDiv(): FormulaResult {
    let left = this.parsePow();
    while (
      this.peek()?.kind === "op" &&
      ["*", "/", "%"].includes((this.peek() as { value: string }).value)
    ) {
      const op = (this.next() as { value: string }).value;
      const right = this.parsePow();
      if (op === "*") left = toNumber(left) * toNumber(right);
      else if (op === "/") {
        const d = toNumber(right);
        if (d === 0) return "#DIV/0!";
        left = toNumber(left) / d;
      } else {
        const d = toNumber(right);
        if (d === 0) return "#DIV/0!";
        left = toNumber(left) % d;
      }
    }
    return left;
  }

  parsePow(): FormulaResult {
    let left = this.parseUnary();
    while (this.peek()?.kind === "op" && (this.peek() as { value: string }).value === "^") {
      this.next();
      const right = this.parseUnary();
      left = Math.pow(toNumber(left), toNumber(right));
    }
    return left;
  }

  parseUnary(): FormulaResult {
    const p = this.peek();
    if (p?.kind === "op" && p.value === "-") {
      this.next();
      return -toNumber(this.parseUnary());
    }
    if (p?.kind === "op" && p.value === "+") {
      this.next();
      return toNumber(this.parseUnary());
    }
    return this.parsePrimary();
  }

  parsePrimary(): FormulaResult {
    const t = this.next();
    if (!t) return "#VALUE!";
    if (t.kind === "num") return t.value;
    if (t.kind === "str") return t.value;
    if (t.kind === "lp") {
      const v = this.parseExpression();
      this.expect("rp");
      return v;
    }
    if (t.kind === "id") {
      const name = t.value;
      // function call?
      if (this.peek()?.kind === "lp") {
        this.next();
        const args = this.parseArgs();
        return callFunction(name, args, this.ctx);
      }
      // boolean
      const upper = name.toUpperCase();
      if (upper === "TRUE") return true;
      if (upper === "FALSE") return false;
      // range?
      if (this.peek()?.kind === "colon") {
        this.next();
        const endTok = this.next();
        const endName = endTok?.kind === "id" ? endTok.value : "";
        const range = parseRange(`${name}:${endName}`);
        if (range) return getRangeValues(this.ctx, range) as unknown as FormulaResult;
      }
      // cell ref?
      const addr = parseCellRef(name);
      if (addr) return cellValue(getCell(this.ctx, addr));
      // unknown name
      return "#NAME?";
    }
    return "#VALUE!";
  }

  parseArgs(): FormulaResult[] {
    const args: FormulaResult[] = [];
    if (this.peek()?.kind === "rp") {
      this.next();
      return args;
    }
    while (true) {
      // range as a single arg? parse expression; colon inside id handled in parsePrimary
      args.push(this.parseExpression());
      if (this.peek()?.kind === "comma") {
        this.next();
        continue;
      }
      break;
    }
    this.expect("rp");
    return args;
  }
}

function compare(op: string, a: FormulaResult, b: FormulaResult): boolean {
  const an = toNumber(a);
  const bn = toNumber(b);
  const as = toString(a);
  const bs = toString(b);
  switch (op) {
    case "=":
      return as === bs || an === bn;
    case "<>":
      return !(as === bs || an === bn);
    case "<":
      return an < bn;
    case "<=":
      return an <= bn;
    case ">":
      return an > bn;
    case ">=":
      return an >= bn;
    default:
      return false;
  }
}

// ---------------- Functions ----------------

function flattenArgs(args: FormulaResult[]): FormulaResult[] {
  const out: FormulaResult[] = [];
  for (const a of args) {
    if (Array.isArray(a)) out.push(...(a as FormulaResult[]));
    else out.push(a);
  }
  return out;
}

function criteriaMatch(criteria: FormulaResult, value: FormulaResult): boolean {
  if (criteria === null || criteria === "") return value === null || value === "";
  const cs = toString(criteria).trim();
  // numeric comparison criteria like ">=100", "<=100", ">100", "<100", "=100", "<>100"
  const m = cs.match(/^(>=|<=|<>|>|<|=)?\s*(.+)$/);
  if (m && /^[<>=]/.test(cs)) {
    const op = m[1] ?? "=";
    const rest = m[2] ?? "";
    const n = toNumber(value);
    const target = toNumber(rest);
    switch (op) {
      case ">=":
        return n >= target;
      case "<=":
        return n <= target;
      case ">":
        return n > target;
      case "<":
        return n < target;
      case "<>":
        return n !== target;
      case "=":
        return n === target;
    }
  }
  // wildcard * ?
  if (cs.includes("*") || cs.includes("?")) {
    const re = new RegExp(
      "^" +
        cs
          .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
          .replace(/\\\*/g, ".*")
          .replace(/\\\?/g, ".") +
        "$",
      "i",
    );
    return re.test(toString(value));
  }
  // case-insensitive equality
  return toString(value).toLowerCase() === cs.toLowerCase();
}

function callFunction(name: string, args: FormulaResult[], ctx: Ctx): FormulaResult {
  const fn = name.toUpperCase();
  const flat = flattenArgs(args);
  switch (fn) {
    case "SUM": {
      return flat.reduce<number>((acc, v) => acc + toNumber(v), 0);
    }
    case "ROUND": {
      const n = toNumber(args[0] ?? null);
      const d = Math.trunc(toNumber(args[1] ?? 0));
      const factor = Math.pow(10, d);
      return Math.round((n + Number.EPSILON) * factor) / factor;
    }
    case "IF": {
      const cond = toBool(args[0] ?? null);
      return cond ? (args[1] ?? null) : (args[2] ?? null);
    }
    case "SUMIFS": {
      // SUMIFS(sum_range, criteria_range1, criteria1, ...)
      const sumRange = (
        Array.isArray(args[0]) ? (args[0] as unknown as FormulaResult[]) : [args[0] ?? null]
      ) as FormulaResult[];
      const pairs: Array<[FormulaResult[], FormulaResult]> = [];
      for (let i = 1; i + 1 < args.length; i += 2) {
        const range = (
          Array.isArray(args[i]) ? (args[i] as unknown as FormulaResult[]) : [args[i] ?? null]
        ) as FormulaResult[];
        pairs.push([range, args[i + 1] ?? null]);
      }
      let total = 0;
      for (let idx = 0; idx < sumRange.length; idx++) {
        let ok = true;
        for (const [range, criteria] of pairs) {
          const val = range[idx] ?? null;
          if (!criteriaMatch(criteria, val)) {
            ok = false;
            break;
          }
        }
        if (ok) total += toNumber(sumRange[idx] ?? null);
      }
      return total;
    }
    case "COUNTIFS": {
      const pairs: Array<[FormulaResult[], FormulaResult]> = [];
      for (let i = 0; i + 1 < args.length; i += 2) {
        const range = (
          Array.isArray(args[i]) ? (args[i] as unknown as FormulaResult[]) : [args[i] ?? null]
        ) as FormulaResult[];
        pairs.push([range, args[i + 1] ?? null]);
      }
      const len = pairs[0]?.[0].length ?? 0;
      let count = 0;
      for (let idx = 0; idx < len; idx++) {
        let ok = true;
        for (const [range, criteria] of pairs) {
          if (!criteriaMatch(criteria, range[idx] ?? null)) {
            ok = false;
            break;
          }
        }
        if (ok) count++;
      }
      return count;
    }
    case "SUMIF": {
      const range = (
        Array.isArray(args[0]) ? (args[0] as unknown as FormulaResult[]) : [args[0] ?? null]
      ) as FormulaResult[];
      const criteria = args[1] ?? null;
      const sumRange = (
        Array.isArray(args[2]) ? (args[2] as unknown as FormulaResult[]) : range
      ) as FormulaResult[];
      let total = 0;
      for (let idx = 0; idx < range.length; idx++)
        if (criteriaMatch(criteria, range[idx] ?? null)) total += toNumber(sumRange[idx] ?? null);
      return total;
    }
    case "COUNTIF": {
      const range = (
        Array.isArray(args[0]) ? (args[0] as unknown as FormulaResult[]) : [args[0] ?? null]
      ) as FormulaResult[];
      const criteria = args[1] ?? null;
      return range.filter((v) => criteriaMatch(criteria, v)).length;
    }
    default:
      return "#NAME?";
  }
}

// ---------------- Public API ----------------

export function evaluateFormula(
  formula: string,
  sheet: Sheet,
  resolveSheet?: (name: string) => Sheet | undefined,
): FormulaResult {
  try {
    let expr = formula.trim();
    if (expr.startsWith("=")) expr = expr.slice(1);
    if (expr === "") return null;
    if ((FORMULA_ERRORS as readonly string[]).includes(expr)) return expr;
    const ctx: Ctx = { sheet, resolveSheet, evaluating: new Set() };
    const parser = new Parser(tokenize(expr), ctx);
    const result = parser.parseExpression();
    if (isFormulaError(result)) return result;
    return result;
  } catch {
    return "#VALUE!";
  }
}

export function recalculateSheet(
  sheet: Sheet,
  resolveSheet?: (name: string) => Sheet | undefined,
): Sheet {
  const next: Sheet = { ...sheet, rows: sheet.rows.map((r) => r.map((c) => ({ ...c }))) };
  // Iterate to a fixed point for simple forward/backward refs; cap to avoid cycles.
  for (let pass = 0; pass < 3; pass++) {
    for (let r = 0; r < next.rows.length; r++) {
      const row = next.rows[r]!;
      for (let c = 0; c < row.length; c++) {
        const cell = row[c]!;
        if (cell.formula) {
          const result = evaluateFormula(cell.formula, next, resolveSheet);
          cell.result = result as Cell["result"];
          cell.value = result as Cell["value"];
          cell.error = isFormulaError(result) ? (result as Cell["error"]) : undefined;
        }
      }
    }
  }
  return next;
}

export function recalculateWorkspace(sheets: Sheet[]): Sheet[] {
  // multiple passes across sheets for cross-sheet refs
  let current = sheets.map((s) => ({ ...s, rows: s.rows.map((r) => r.map((c) => ({ ...c }))) }));
  for (let pass = 0; pass < 3; pass++) {
    current = current.map((s) =>
      recalculateSheet(s, (name) => current.find((x) => x.name === name)),
    );
  }
  return current;
}

export function applyCellEdit(
  sheet: Sheet,
  row: number,
  col: number,
  raw: string,
  resolveSheet?: (name: string) => Sheet | undefined,
): Sheet {
  const next: Sheet = { ...sheet, rows: sheet.rows.map((r) => r.map((c) => ({ ...c }))) };
  const rows = next.rows;
  while (rows.length <= row)
    rows.push(
      Array(sheet.columns.length)
        .fill(null)
        .map(() => ({ value: null })),
    );
  const r = rows[row]!;
  while (r.length <= col) r.push({ value: null });
  const trimmed = raw.trim();
  const cell: Cell = { ...r[col]! };
  if (trimmed.startsWith("=")) {
    cell.formula = trimmed;
    cell.raw = trimmed;
    const result = evaluateFormula(trimmed, next, resolveSheet);
    cell.result = result as Cell["result"];
    cell.value = result as Cell["value"];
    cell.error = isFormulaError(result) ? (result as Cell["error"]) : undefined;
  } else {
    cell.formula = undefined;
    cell.raw = trimmed;
    cell.value = coerce(trimmed);
    cell.result = cell.value;
    cell.error = undefined;
  }
  r[col] = cell;
  return recalculateSheet(next, resolveSheet);
}

function coerce(s: string): CellValue {
  if (s === "") return null;
  if (s.toLowerCase() === "true") return true;
  if (s.toLowerCase() === "false") return false;
  const n = Number(s.replace(/[,$%\s]/g, ""));
  if (s.trim() !== "" && Number.isFinite(n) && !/^0\d/.test(s.trim())) return n;
  return s;
}

export function rawCellDisplay(cell: Cell | undefined): string {
  if (!cell) return "";
  if (cell.formula) return cell.formula;
  const v = cell.raw ?? cell.value;
  if (v === null) return "";
  return String(v);
}

export function cellDisplay(cell: Cell | undefined): string {
  if (!cell) return "";
  const v = cell.formula ? (cell.result ?? cell.value) : cell.value;
  if (v === null || v === undefined) return "";
  if (typeof v === "number") return formatNumber(v);
  return String(v);
}

export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return "";
  return n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

export { rawCellValue };
