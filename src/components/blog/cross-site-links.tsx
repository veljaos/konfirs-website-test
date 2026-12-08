import { ArrowUpRight } from 'lucide-react';
import { siteConfig, isSiteKey } from '@/lib/site';

export interface CrossSiteLink {
  site: string;
  url: string;
  label: string;
}

/**
 * The same subject on another Konfirs host. Written as an explicit list by
 * the editor rather than guessed from tags: a link that says which host it
 * goes to and why is worth three that a reader has to try.
 */
export function CrossSiteLinks({ links, heading }: { links: CrossSiteLink[]; heading: string }) {
  if (!links.length) return null;

  return (
    <section aria-labelledby="i-na-drugim">
      <h2 id="i-na-drugim" className="text-lg">
        {heading}
      </h2>
      <ul className="mt-4 space-y-2">
        {links.map((link) => (
          <li key={`${link.site}-${link.url}`}>
            <a
              href={link.url}
              className="group inline-flex items-start gap-2 text-sm hover:text-accent-text"
            >
              <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-accent-text" aria-hidden />
              <span>
                {link.label}
                <span className="ms-2 text-xs text-ink-body">
                  {isSiteKey(link.site) ? siteConfig(link.site).name : link.site}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
