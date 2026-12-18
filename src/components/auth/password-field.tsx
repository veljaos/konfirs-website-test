'use client';

import * as React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';

/**
 * A password field with an eye.
 *
 * Nearly every sign-in that goes wrong goes wrong on a typed password
 * nobody can see, and the answer everybody already knows is the eye. It is
 * a real button, 48 px to a thumb, and it says whether it is pressed, so a
 * screen reader can tell whether the password is on the screen.
 */
export function PasswordField({
  show,
  hide,
  className,
  ...props
}: React.ComponentProps<typeof Input> & { show: string; hide: string }) {
  const [visible, setVisible] = React.useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <div className="relative">
      <Input
        {...props}
        type={visible ? 'text' : 'password'}
        autoComplete="current-password"
        className={cn('pe-12', className)}
      />
      <button
        type="button"
        onClick={() => setVisible((was) => !was)}
        aria-pressed={visible}
        className="text-ink-body hover:text-ink absolute end-0 top-0 flex h-full w-12 items-center justify-center"
      >
        <Icon aria-hidden strokeWidth={1.5} className="size-5" />
        <span className="sr-only">{visible ? hide : show}</span>
      </button>
    </div>
  );
}
