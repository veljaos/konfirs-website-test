/**
 * Formatted text as plain paragraphs, and back.
 *
 * A cell in a spreadsheet holds letters and nothing else, so what goes out
 * is paragraphs with an empty line between them. Two marks survive, because
 * without them a heading and a list would come back as ordinary sentences:
 * `## ` in front of a heading, and `- ` or `1. ` in front of a list row.
 *
 * On the way back the paragraphs are matched to the ones that were there. A
 * paragraph nobody changed keeps its own node, links and bold included; a
 * changed one keeps its kind, and a link or a bold word survives in it if
 * the same words are still there. Whatever cannot be carried over is said
 * out loud, before anything is written.
 */

interface Node {
  type: string;
  children?: Node[];
  text?: string;
  format?: number | string;
  tag?: string;
  listType?: string;
  [key: string]: unknown;
}

interface Block {
  text: string;
  node: Node | null;
}

export interface Plain {
  text: string;
  /** Why it cannot come back from a spreadsheet; null when it can. */
  locked: string | null;
}

const rootOf = (value: unknown): Node | null => {
  const root = (value as { root?: Node } | null | undefined)?.root;
  return root && Array.isArray(root.children) ? root : null;
};

/** The words of a node; null when there is something in it that is not words. */
function words(node: Node): string | null {
  if (node.type === 'text') return node.text ?? '';
  if (node.type === 'linebreak') return '\n';
  if (node.type === 'tab') return '\t';
  if (['link', 'autolink', 'paragraph', 'heading', 'quote', 'listitem'].includes(node.type)) {
    let all = '';
    for (const child of node.children ?? []) {
      const part = words(child);
      if (part === null) return null;
      all += part;
    }
    return all;
  }
  return null;
}

const NAMES: Record<string, string> = {
  table: 'tabela',
  block: 'ugrađen blok',
  inlineBlock: 'ugrađen blok',
  upload: 'slika',
  relationship: 'veza ka dokumentu',
  horizontalrule: 'linija',
};

function blockOf(node: Node): Block | string {
  if (node.type === 'list') {
    const rows: string[] = [];
    let number = 1;
    for (const item of node.children ?? []) {
      if (item.children?.some((child) => child.type === 'list')) return 'lista u listi';
      const text = words(item);
      if (text === null) return 'ugrađen sadržaj u listi';
      if (text.includes('\n') || node.listType === 'check') return 'lista koja nije samo tekst';
      rows.push(node.listType === 'number' ? `${String(number)}. ${text}` : `- ${text}`);
      number += 1;
    }
    return { text: rows.join('\n'), node };
  }
  if (!['paragraph', 'heading', 'quote'].includes(node.type)) {
    return NAMES[node.type] ?? node.type;
  }
  const text = words(node);
  if (text === null) return 'ugrađen sadržaj u pasusu';
  if (node.type === 'heading') {
    return { text: `${'#'.repeat(Number(node.tag?.slice(1)) || 2)} ${text}`, node };
  }
  return { text: node.type === 'quote' ? `> ${text}` : text, node };
}

/** Its paragraphs, or the reason it has none that could come back. */
function blocksOf(root: Node): Block[] | string {
  const blocks: Block[] = [];
  for (const node of root.children ?? []) {
    const block = blockOf(node);
    if (typeof block === 'string') return block;
    // An empty paragraph is spacing somebody left behind, not text.
    if (!block.text.trim()) continue;
    if (/\n\s*\n/.test(block.text)) return 'pasus sa praznim redom u sebi';
    blocks.push(block);
  }
  return blocks;
}

export function toPlain(value: unknown): Plain {
  const root = rootOf(value);
  if (!root) return { text: '', locked: null };
  const blocks = blocksOf(root);
  if (typeof blocks !== 'string') {
    return { text: blocks.map((block) => block.text).join('\n\n'), locked: null };
  }
  const readable = (node: Node): string =>
    node.text ?? (node.children ?? []).map(readable).join(node.type === 'root' ? '\n\n' : ' ');
  return { text: readable(root).trim(), locked: blocks };
}

const text = (value: string, format: number | string = 0): Node => ({
  type: 'text',
  version: 1,
  text: value,
  format,
  detail: 0,
  mode: 'normal',
  style: '',
});

/** Letters with their line breaks, as the editor keeps them. */
const inline = (value: string): Node[] =>
  value
    .split('\n')
    .flatMap((line, index) => [
      ...(index ? [{ type: 'linebreak', version: 1 } as Node] : []),
      ...(line ? [text(line)] : []),
    ]);

const element = (type: string, children: Node[], more: Record<string, unknown> = {}): Node => ({
  type,
  version: 1,
  format: '',
  indent: 0,
  direction: null,
  children,
  ...more,
});

/**
 * New words in an old paragraph's place. A link, or a bold or italic word,
 * stays where the same words still stand; the rest is named in `lost`.
 */
function rewrite(value: string, old: Node | undefined, lost: string[]): Node[] {
  const special = (old?.children ?? []).filter(
    (child) =>
      child.type === 'link' ||
      child.type === 'autolink' ||
      (child.type === 'text' && Boolean(child.format)),
  );
  const out: Node[] = [];
  let rest = value;
  for (const child of special) {
    const said = words(child) ?? '';
    if (!said.trim()) continue;
    const at = rest.indexOf(said);
    if (at < 0) {
      lost.push(child.type === 'text' ? `istaknuto „${said}”` : `veza na rečima „${said}”`);
      continue;
    }
    out.push(...inline(rest.slice(0, at)), child);
    rest = rest.slice(at + said.length);
  }
  return [...out, ...inline(rest)];
}

function nodeFrom(value: string, old: Node | null, lost: string[]): Node {
  const lines = value.split('\n');
  const bullet = lines.every((line) => /^- /.test(line));
  const numbered = lines.every((line) => /^\d+\. /.test(line));
  if (bullet || (numbered && (lines.length > 1 || old?.type === 'list'))) {
    const before = old?.type === 'list' ? (old.children ?? []) : [];
    const items = lines.map((line, index) => {
      const said = line.replace(/^(- |\d+\. )/, '');
      const same = before.find((item) => words(item) === said);
      if (same) return { ...same, value: index + 1 };
      const place = lines.length === before.length ? before[index] : undefined;
      return element('listitem', rewrite(said, place, lost), { value: index + 1 });
    });
    return element('list', items, {
      listType: bullet ? 'bullet' : 'number',
      tag: bullet ? 'ul' : 'ol',
      start: 1,
    });
  }
  const heading = /^(#{1,6}) (.*)$/s.exec(value);
  if (heading) {
    return element('heading', rewrite(heading[2] ?? '', old ?? undefined, lost), {
      tag: `h${String(heading[1]?.length ?? 2)}`,
    });
  }
  if (value.startsWith('> ')) {
    return element('quote', rewrite(value.slice(2), old ?? undefined, lost));
  }
  return element('paragraph', rewrite(value, old ?? undefined, lost), {
    textFormat: 0,
    textStyle: '',
  });
}

/**
 * The longest run of lines that stand in both, in the same order: which
 * line of the new text is which line of the old one.
 */
export function unchanged(before: string[], after: string[]): Map<number, number> {
  const size = Array.from({ length: before.length + 1 }, () =>
    new Array<number>(after.length + 1).fill(0),
  );
  for (let i = before.length - 1; i >= 0; i -= 1) {
    for (let j = after.length - 1; j >= 0; j -= 1) {
      size[i]![j] =
        before[i] === after[j]
          ? size[i + 1]![j + 1]! + 1
          : Math.max(size[i + 1]![j]!, size[i]![j + 1]!);
    }
  }
  const pairs = new Map<number, number>();
  for (let i = 0, j = 0; i < before.length && j < after.length;) {
    if (before[i] === after[j]) pairs.set(j++, i++);
    else if (size[i + 1]![j]! >= size[i]![j + 1]!) i += 1;
    else j += 1;
  }
  return pairs;
}

export function fromPlain(value: string, current: unknown): { value: unknown; lost: string[] } {
  const root = rootOf(current);
  const found = root ? blocksOf(root) : [];
  if (typeof found === 'string') throw new Error(`Ne može nazad iz tabele: ${found}`);

  const after = value
    .replace(/\r\n?/g, '\n')
    .split(/\n[ \t]*\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const same = unchanged(
    found.map((block) => block.text),
    after,
  );

  const lost: string[] = [];
  const nodes: Node[] = [];
  let from = 0;
  for (let j = 0; j < after.length;) {
    const kept = same.get(j);
    if (kept !== undefined) {
      nodes.push(found[kept]!.node!);
      from = kept + 1;
      j += 1;
      continue;
    }
    // A stretch of changed paragraphs. As many out as in: each takes the
    // place of the one that stood there. Otherwise they are new, and what
    // the old ones carried is named as lost.
    let end = j;
    while (end < after.length && !same.has(end)) end += 1;
    const until = end < after.length ? same.get(end)! : found.length;
    const paired = until - from === end - j;
    for (let k = j; k < end; k += 1) {
      const old = paired ? found[from + k - j]!.node : null;
      nodes.push(nodeFrom(after[k]!, old, lost));
    }
    if (!paired) {
      const carried = after.slice(j, end).join('\n');
      for (const block of found.slice(from, until)) rewrite(carried, block.node!, lost);
    }
    from = until;
    j = end;
  }

  return {
    value: { root: { ...element('root', nodes), ...(root ? { ...root, children: nodes } : {}) } },
    lost,
  };
}
