'use client';

import * as React from 'react';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface NavLink {
  label: string;
  href: string;
  description?: string;
  /** Other paths this item is the section of: see siteSettings. */
  covers?: string[];
}

/**
 * The phone menu. The primary action stays at the bottom, within reach of a
 * thumb, and the panel closes on Escape.
 */
export function MobileNav({
  links,
  labels,
  primary,
  signIn,
}: {
  links: NavLink[];
  labels: { menu: string; close: string };
  primary?: {
    label: string;
    href: string;
    external?: boolean;
    event?: string;
  } | null;
  signIn?: { label: string; href: string } | null;
}) {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="tap flex items-center justify-center rounded-[var(--radius-sm)] xl:hidden"
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X aria-hidden /> : <Menu aria-hidden />}
        <span className="sr-only">{open ? labels.close : labels.menu}</span>
      </button>

      {open ? (
        <div
          id="mobile-nav"
          className="border-border bg-bg fixed inset-x-0 top-[var(--header-height)] bottom-0 z-40 flex flex-col overflow-y-auto border-t px-4 py-6 xl:hidden"
        >
          <nav className="flex-1">
            <ul className="flex flex-col">
              {links.map((link) => (
                <li key={`${link.href}-${link.label}`} className="border-b border-border">
                  <a
                    href={link.href}
                    className="tap flex flex-col justify-center py-3 text-lg"
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                    {link.description ? (
                      <span className="text-sm text-ink-body">{link.description}</span>
                    ) : null}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-6 flex flex-col gap-3">
            {primary ? (
              <Button asChild size="hero" block className="rounded-pill">
                <a
                  href={primary.href}
                  {...(primary.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  {...(primary.event ? { 'data-umami-event': primary.event } : {})}
                >
                  {primary.label}
                </a>
              </Button>
            ) : null}
            {signIn ? (
              <Button asChild size="hero" block variant="secondary">
                <a href={signIn.href}>{signIn.label}</a>
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
