/**
 * Writing a table out as CSV or XML.
 *
 * Two things in this codebase hand a table to another program: the
 * exchange-rate feed and the code lists. They disagree about everything
 * except the shape of the answer, so the shape lives here and the meaning
 * stays with each of them.
 */

export interface CsvOptions {
  /** One character between columns. */
  separator: string;
  /** What a decimal number is written with. A comma is what Excel on a
   *  Serbian Windows expects, and it is why `separator` is then a semicolon. */
  decimal: '.' | ',';
  header: boolean;
  /** A BOM makes Excel open a UTF-8 file correctly and breaks plain parsers. */
  bom: boolean;
}

/** A value that is a number and nothing else, so the decimal mark may move. */
function looksNumeric(value: string): boolean {
  return /^-?\d+(?:\.\d+)?$/.test(value);
}

export function csvCell(value: string, options: CsvOptions): string {
  const written = options.decimal === ',' && looksNumeric(value) ? value.replace('.', ',') : value;
  return written.includes(options.separator) || written.includes('"') || /[\r\n]/.test(written)
    ? `"${written.replace(/"/g, '""')}"`
    : written;
}

/**
 * CSV with CRLF line endings, as RFC 4180 asks for: the systems that read
 * these files are on Windows and some of them treat a bare newline as part
 * of the field.
 */
export function toCsv(columns: string[], rows: string[][], options: CsvOptions): string {
  const lines: string[] = [];
  if (options.header)
    lines.push(columns.map((cell) => csvCell(cell, options)).join(options.separator));
  for (const row of rows) {
    lines.push(row.map((cell) => csvCell(cell, options)).join(options.separator));
  }
  return `${options.bom ? '﻿' : ''}${lines.join('\r\n')}\r\n`;
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** One attribute, or nothing at all when there is no value to write. */
export function xmlAttribute(name: string, value: string | number | null): string {
  if (value === null || value === '') return '';
  return ` ${name}="${escapeXml(String(value))}"`;
}
