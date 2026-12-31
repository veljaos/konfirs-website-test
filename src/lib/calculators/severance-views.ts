/**
 * There are two opposite views of whether a severance is counted on the
 * gross or the net salary, and the calculator shows both with their
 * sources. A source nobody has opened is not named, and one side on its own
 * is not "two views": then nothing is shown at all.
 */
export interface SeveranceSource {
  title: string;
  text: string;
  url: string;
}

export interface SeveranceViews {
  heading: string;
  closing: string;
  gross: SeveranceSource[];
  net: SeveranceSource[];
}

type Row = Record<string, unknown>;
const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

export function readViews(value: unknown): SeveranceViews | null {
  if (!value || typeof value !== 'object') return null;
  const group = value as Row;
  const rows = (Array.isArray(group.sources) ? (group.sources as Row[]) : []).filter(
    (one) => one.checked === true && text(one.title),
  );
  const of = (side: string): SeveranceSource[] =>
    rows
      .filter((one) => one.side === side)
      .map((one) => ({
        title: text(one.title),
        text: text(one.text),
        url: /^https?:\/\//.test(text(one.url)) ? text(one.url) : '',
      }));
  const [gross, net] = [of('gross'), of('net')];
  if (!text(group.heading) || !gross.length || !net.length) return null;
  return { heading: text(group.heading), closing: text(group.closing), gross, net };
}
