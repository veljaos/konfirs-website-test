import { describe, expect, it } from 'vitest';
import { inSection } from '../header';

/**
 * Which navigation link is the one the reader is standing on.
 *
 * By prefix, because "Znanje" has to be marked on a blog post as well as on
 * the blog, and never by exact match, because then only a landing page would
 * ever be marked. The home link is the exception: every path starts with a
 * slash, so a prefix rule would mark it everywhere.
 */
describe('the current section', () => {
  it('marks the page itself', () => {
    expect(inSection('/racunovodstvo', '/racunovodstvo')).toBe(true);
  });

  it('marks the section from a page inside it', () => {
    expect(inSection('/blog/kako-citati-bilans', '/blog')).toBe(true);
    expect(inSection('/kursevi/citanje-bilansa/prva-lekcija', '/kursevi')).toBe(true);
  });

  it('is not put off by a script, a filter or a campaign in the address', () => {
    expect(inSection('/racunovodstvo?pismo=cir', '/racunovodstvo')).toBe(true);
    expect(inSection('/blog/tekst?utm_source=bilten', '/blog')).toBe(true);
    expect(inSection('/?pismo=cir', '/')).toBe(true);
    expect(inSection('/pretraga?q=blog', '/blog')).toBe(false);
  });

  it('does not mark a different section', () => {
    expect(inSection('/racunovodstvo', '/blog')).toBe(false);
    // "/pausal" must not match "/pausal-ili-doo": a prefix is a path
    // segment, not a run of characters.
    expect(inSection('/pausal-ili-doo', '/pausal')).toBe(false);
  });

  it('marks the home link on the home page only', () => {
    expect(inSection('/', '/')).toBe(true);
    expect(inSection('/blog', '/')).toBe(false);
  });

  it('ignores the language in front of both', () => {
    expect(inSection('/en/racunovodstvo', '/racunovodstvo')).toBe(true);
    expect(inSection('/sr-Cyrl/blog/nesto', '/blog')).toBe(true);
    expect(inSection('/en', '/')).toBe(true);
  });

  it('ignores an anchor on the link', () => {
    expect(inSection('/racunovodstvo', '/racunovodstvo#cene')).toBe(true);
  });

  it('says nothing about a link to another host', () => {
    expect(inSection('/blog', 'https://liro.konfirs.com')).toBe(false);
  });
});
