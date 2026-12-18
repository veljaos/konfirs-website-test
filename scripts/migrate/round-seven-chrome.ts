import type { Payload } from 'payload';

/**
 * One-time: the header and footer decisions of round seven, applied to a
 * database that was seeded before them.
 *
 * The seed only creates, so a changed value in the seed changes nothing
 * where it has already run. Three things here.
 *
 * The Akademija's header carried "Obuke" as a filled green button on every
 * page, so on every page it competed with that page's own primary action.
 * The catalogue is navigation; it becomes a link.
 *
 * The Akademija's footer had an "Akademija" column with one link in it and
 * a "Konfirs" column repeating what "Konfirs grupa" already had.
 *
 * And the waiting list said "kada bude nove obuke", which is not Serbian.
 *
 * Safe to run twice: everything here is checked before it is written.
 */
export async function roundSevenChrome(payload: Payload): Promise<void> {
  const settings = (await payload.findGlobal({
    slug: 'siteSettings',
    depth: 0,
    overrideAccess: true,
  })) as { sites?: Record<string, unknown>[] } | null;

  const sites = settings?.sites;
  if (!Array.isArray(sites)) {
    console.log('  nema podešavanja sajtova');
    return;
  }

  let changed = 0;
  for (const site of sites) {
    // "Znanje" is the section a blog post belongs to, so it is marked in the
    // header while somebody is reading one. Which paths an item covers is
    // written in the admin; this fills in the one the seed knows about.
    const navItems = Array.isArray(site.nav) ? (site.nav as Record<string, unknown>[]) : [];
    const znanje = navItems.find((link) => String(link.href ?? '') === '/znanje');
    if (znanje && !znanje.covers) {
      znanje.covers = '/blog,/baza-znanja,/recnik,/dokumenti,/kalkulatori';
      changed += 1;
      console.log('  www: „Znanje“ pokriva i blog');
    }

    if (site.site !== 'akademija') continue;

    const cta = site.primaryCta as { label?: unknown } | null | undefined;
    if (cta && typeof cta.label === 'string') {
      // Empty rather than null: see the note in scripts/seed/settings.ts.
      site.primaryCta = {};
      changed += 1;
      console.log('  Akademija: dugme iz zaglavlja je uklonjeno');
    }

    const nav = Array.isArray(site.nav) ? (site.nav as { label?: unknown }[]) : [];
    if (!nav.some((link) => String(link.label ?? '') === 'Obuke')) {
      site.nav = [
        { label: 'Obuke', href: '/kursevi' },
        { label: 'Provera dokumenta', href: '/provera' },
        ...nav,
      ];
      changed += 1;
      console.log('  Akademija: „Obuke“ je sada link u navigaciji');
    }

    const columns = Array.isArray(site.footerColumns)
      ? (site.footerColumns as { heading?: unknown; links?: unknown }[])
      : [];
    const academy = columns.find((column) => String(column.heading ?? '') === 'Akademija');
    if (academy && Array.isArray(academy.links) && academy.links.length < 3) {
      academy.links = [
        { label: 'Obuke', href: '/kursevi' },
        { label: 'Provera dokumenta', href: '/provera' },
        { label: 'Česta pitanja', href: '/#pitanja' },
        { label: 'Moje obuke', href: '/nalog/obuke' },
        { label: 'Javite mi kada bude novih obuka', href: '/#prijava' },
      ];
      changed += 1;
      console.log('  Akademija: kolona u podnožju je popunjena');
    }

    // The footer draws one column of the five hosts itself, from
    // lib/site.ts, under the heading "Konfirs grupa". A column an editor
    // wrote with the same links made the footer say it twice, side by side.
    const duplicate = columns.findIndex((column) => {
      const heading = String(column.heading ?? '');
      return heading === 'Konfirs' || heading === 'Konfirs grupa';
    });
    if (duplicate >= 0) {
      columns.splice(duplicate, 1);
      site.footerColumns = columns;
      changed += 1;
      console.log('  Akademija: kolona koja ponavlja spisak sajtova je uklonjena');
    }
  }

  if (changed) {
    await payload.updateGlobal({
      slug: 'siteSettings',
      data: { sites } as never,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
  } else {
    console.log('  zaglavlje i podnožje su već ovakvi');
  }
}
