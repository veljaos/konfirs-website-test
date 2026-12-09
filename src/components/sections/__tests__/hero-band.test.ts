import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

/**
 * The hero's two buttons, rendered.
 *
 * This test exists because of a bug that every type check and every lint
 * pass was happy with: the hero wrapped a link component of its own in
 * `Button asChild`, and Radix's Slot hands the classes to the child element,
 * so a component that does not pass its props on silently dropped them. Both
 * buttons rendered as plain text links on every host, and nothing failed.
 *
 * So the check is on the markup: the primary action has to come out with the
 * accent background and the hero height, and the secondary with the outline.
 */
vi.mock('next/link', () => ({
  default: ({ children, ...rest }: { children?: unknown } & Record<string, unknown>) =>
    createElement('a', rest, children as never),
}));

const { HeroBand } = await import('../hero-band');

function markup() {
  return renderToStaticMarkup(
    createElement(HeroBand, {
      heading: 'Odluke koje se računaju',
      primary: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
      secondary: { label: 'Koje metode', href: '/metode' },
    }),
  );
}

function anchorFor(label: string): string {
  const html = markup();
  const start = html.lastIndexOf('<a', html.indexOf(label));
  expect(start, `no anchor before "${label}"`).toBeGreaterThan(-1);
  return html.slice(start, html.indexOf('>', start) + 1);
}

describe('the hero band', () => {
  it('draws the primary action as a filled button', () => {
    const anchor = anchorFor('Postavite jedno pitanje');
    expect(anchor).toContain('bg-accent');
    expect(anchor).toContain('text-accent-ink');
    expect(anchor).toContain('min-h-13');
  });

  it('draws the secondary action as an outlined button', () => {
    const anchor = anchorFor('Koje metode');
    expect(anchor).toContain('border-outline');
    expect(anchor).toContain('bg-transparent');
    expect(anchor).toContain('min-h-13');
  });

  it('leaves out an action that has no address', () => {
    const html = renderToStaticMarkup(
      createElement(HeroBand, {
        heading: 'Bez dugmeta',
        primary: { label: 'Nikuda', href: '' },
      }),
    );
    expect(html).not.toContain('Nikuda');
  });
});
