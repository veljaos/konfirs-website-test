'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

/**
 * The × that empties a field.
 *
 * Every browser draws its own for `type="search"`: Chrome's is a grey blob
 * that ignores the design system, Safari's is blue, and all of them are
 * about 14 px across, which is a quarter of the 48 px a thumb needs. The
 * native one is turned off in the stylesheet and this is drawn instead, in
 * the muted ink like every other quiet control on the site.
 *
 * It appears only once there is something to clear, and it does not submit:
 * clearing a field is not a search.
 */
export function ClearField({
  target,
  label,
  widePlaceholder,
}: {
  target: string;
  label: string;
  /**
   * The placeholder to use once there is room for it. The field is
   * rendered with the short one, so a phone never shows a sentence cut in
   * half, and this puts the long one back from `sm` up. It happens here
   * because this is the one component of the field that runs in the
   * browser, and a second one for a placeholder is a second one for
   * nothing.
   */
  widePlaceholder?: string;
}) {
  const [filled, setFilled] = useState(false);

  useEffect(() => {
    const field = document.getElementById(target);
    if (!(field instanceof HTMLInputElement)) return;
    const read = () => {
      setFilled(field.value.length > 0);
    };
    read();
    field.addEventListener('input', read);
    return () => {
      field.removeEventListener('input', read);
    };
  }, [target]);

  useEffect(() => {
    const field = document.getElementById(target);
    if (!widePlaceholder || !(field instanceof HTMLInputElement)) return;
    const short = field.placeholder;
    const wide = window.matchMedia('(min-width: 40rem)');
    const apply = () => {
      field.placeholder = wide.matches ? widePlaceholder : short;
    };
    apply();
    wide.addEventListener('change', apply);
    return () => {
      wide.removeEventListener('change', apply);
      field.placeholder = short;
    };
  }, [target, widePlaceholder]);

  if (!filled) return null;

  return (
    <button
      type="button"
      aria-label={label ? `${label}: obrišite` : 'Obrišite'}
      onClick={() => {
        const field = document.getElementById(target);
        if (field instanceof HTMLInputElement) {
          field.value = '';
          field.focus();
          setFilled(false);
        }
      }}
      className="text-ink-muted hover:text-ink flex size-11 shrink-0 items-center justify-center rounded-full transition-colors sm:size-9"
    >
      <X aria-hidden strokeWidth={1.75} className="size-5" />
    </button>
  );
}
