'use client';

import * as React from 'react';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface NavLink {
  label: string;
  href: string;
  description?: string;
}

/**
 * The phone menu. The primary action stays at the bottom, within reach of a
 * thumb, and the panel closes on Escape.
 */
export function MobileNav({
  links,
  labels,
  primary,
}: {
  links: NavLink[];
  labels: { menu: string; close: string };
  primary?: { label: string; href: string } | null;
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
        className="tap flex items-center justify-center rounded-[var(--radius-sm)] max-[1399px]:flex min-[1400px]:hidden"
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
          className="fixed inset-x-0 bottom-0 top-[var(--header-height)] z-40 flex flex-col overflow-y-auto border-t border-border bg-bg px-4 py-6 min-[1400px]:hidden"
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
          {primary ? (
            <Button asChild size="hero" block className="mt-6">
              <a href={primary.href}>{primary.label}</a>
            </Button>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
