import ExcelJS from 'exceljs';

/**
 * Reading a bank statement.
 *
 * Veljko's main way in is typing a payment by hand, which is one screen and
 * no format at all. This is the other way: the file his bank exports, with
 * its columns mapped once per account and the mapping saved, so that a new
 * bank or a new account is a mapping and not new code.
 *
 * Nothing here knows which bank it is reading. It is given headings and told
 * which heading holds which field.
 */

export interface StatementMapping {
  delimiter?: string | null;
  date?: string | null;
  amount?: string | null;
  payerName?: string | null;
  payerAccount?: string | null;
  model?: string | null;
  reference?: string | null;
  purpose?: string | null;
  decimalComma?: boolean | null;
}

export interface StatementRow {
  receivedOn: string | null;
  amount: number | null;
  payerName: string | null;
  payerAccount: string | null;
  model: string | null;
  reference: string | null;
  purpose: string | null;
}

/** `1.234,56` or `1,234.56`, as the mapping says. */
export function readAmount(value: string, decimalComma = true): number | null {
  const text = value.trim().replace(/\s/g, '');
  if (!text) return null;
  const plain = decimalComma
    ? text.replaceAll('.', '').replace(',', '.')
    : text.replaceAll(',', '');
  const amount = Number(plain);
  return Number.isFinite(amount) ? amount : null;
}

/** `10.12.2026.`, `10/12/2026` or `2026-12-10`, as a calendar day. */
export function readDay(value: string): string | null {
  const text = value.trim();
  if (!text) return null;
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(text);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const local = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/.exec(text);
  if (local) {
    const [, day, month, year] = local;
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }
  return null;
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const out: string[] = [];
  let current = '';
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"') {
      if (quoted && line[index + 1] === '"') {
        current += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
      continue;
    }
    if (character === delimiter && !quoted) {
      out.push(current);
      current = '';
      continue;
    }
    current += character;
  }
  out.push(current);
  return out.map((value) => value.trim());
}

/** The rows of a CSV, by the headings the mapping names. */
export function readCsv(text: string, mapping: StatementMapping): StatementRow[] {
  const delimiter = mapping.delimiter || ';';
  const lines = text.split(/\r?\n/).filter((line) => line.trim() !== '');
  if (!lines.length) return [];
  const headings = splitCsvLine(lines[0] as string, delimiter).map((value) => value.toLowerCase());
  const at = (name?: string | null): number =>
    name ? headings.indexOf(name.trim().toLowerCase()) : -1;

  const columns = {
    date: at(mapping.date),
    amount: at(mapping.amount),
    payerName: at(mapping.payerName),
    payerAccount: at(mapping.payerAccount),
    model: at(mapping.model),
    reference: at(mapping.reference),
    purpose: at(mapping.purpose),
  };

  return lines.slice(1).map((line) => {
    const cells = splitCsvLine(line, delimiter);
    const cell = (index: number): string => (index >= 0 ? (cells[index] ?? '') : '');
    return {
      receivedOn: readDay(cell(columns.date)),
      amount: readAmount(cell(columns.amount), mapping.decimalComma !== false),
      payerName: cell(columns.payerName) || null,
      payerAccount: cell(columns.payerAccount) || null,
      model: cell(columns.model) || null,
      reference: cell(columns.reference) || null,
      purpose: cell(columns.purpose) || null,
    };
  });
}

/** The same, from the first sheet of an XLSX. */
export async function readXlsx(
  bytes: Buffer | Uint8Array,
  mapping: StatementMapping,
): Promise<StatementRow[]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(Buffer.from(bytes) as unknown as ArrayBuffer);
  const sheet = workbook.worksheets[0];
  if (!sheet) return [];

  const rows: string[][] = [];
  sheet.eachRow((row) => {
    const values: string[] = [];
    row.eachCell({ includeEmpty: true }, (cell) => {
      const value = cell.value;
      values.push(
        value === null || value === undefined
          ? ''
          : value instanceof Date
            ? value.toISOString().slice(0, 10)
            : typeof value === 'object' && 'text' in value
              ? String((value as { text: unknown }).text)
              : String(value),
      );
    });
    rows.push(values);
  });

  if (!rows.length) return [];
  const headings = (rows[0] as string[]).map((value) => value.trim().toLowerCase());
  const at = (name?: string | null): number =>
    name ? headings.indexOf(name.trim().toLowerCase()) : -1;
  const columns = {
    date: at(mapping.date),
    amount: at(mapping.amount),
    payerName: at(mapping.payerName),
    payerAccount: at(mapping.payerAccount),
    model: at(mapping.model),
    reference: at(mapping.reference),
    purpose: at(mapping.purpose),
  };

  return rows.slice(1).map((cells) => {
    const cell = (index: number): string => (index >= 0 ? (cells[index] ?? '') : '');
    return {
      receivedOn: readDay(cell(columns.date)),
      amount: readAmount(cell(columns.amount), mapping.decimalComma !== false),
      payerName: cell(columns.payerName) || null,
      payerAccount: cell(columns.payerAccount) || null,
      model: cell(columns.model) || null,
      reference: cell(columns.reference) || null,
      purpose: cell(columns.purpose) || null,
    };
  });
}
