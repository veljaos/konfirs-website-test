import { z } from 'zod';
import { emailSchema } from '@/lib/forms/schemas';

/**
 * What every authentication form accepts, checked on the server whatever the
 * browser did. The messages are keys into `messages/*.json` under `auth`.
 */

const trimmed = z.string().trim();

/**
 * A checkbox, as a browser sends it: `on` when ticked and nothing at all
 * when not. `.optional()` has to come before the transform — a union that
 * merely lists `undefined` is still a required field in zod 4, which is how
 * an unticked newsletter box refused every registration until it was found.
 */
const checkbox = z
  .union([z.literal('on'), z.literal('true'), z.boolean(), z.literal('')])
  .optional()
  .transform((value) => value === 'on' || value === 'true' || value === true);

/**
 * Twelve characters, as the brief says, and nothing else: no rule about
 * capitals or punctuation, because those rules push people towards
 * `Lozinka1!` and away from four words they can remember. Length is the
 * thing that pays.
 */
export const PASSWORD_MIN = 12;
export const PASSWORD_MAX = 200;

export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN, { message: 'passwordTooShort' })
  .max(PASSWORD_MAX, { message: 'passwordTooLong' });

/** Six digits, spaces allowed because an authenticator shows "123 456". */
export const codeSchema = trimmed
  .transform((value) => value.replace(/\s+/g, ''))
  .pipe(z.string().regex(/^\d{6}$/, { message: 'codeInvalid' }));

export const recoverySchema = trimmed
  .min(1, { message: 'recoveryInvalid' })
  .max(32, { message: 'recoveryInvalid' });

export const registerSchema = z
  .object({
    name: trimmed.min(2, { message: 'fieldInvalid' }).max(120),
    email: emailSchema,
    password: passwordSchema,
    passwordConfirm: z.string(),
    company: trimmed.max(200).optional(),
    customerType: z.enum(['company', 'individual']).default('company'),
    consent: z.union([z.literal('on'), z.literal('true'), z.boolean()]),
    newsletter: checkbox,
    locale: z.string().max(8).optional(),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: 'passwordMismatch',
    path: ['passwordConfirm'],
  });

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { message: 'fieldInvalid' }).max(PASSWORD_MAX),
  next: trimmed.max(500).optional(),
});

export const codeFormSchema = z.object({
  code: codeSchema,
  trustDevice: checkbox,
});

export const recoveryFormSchema = z.object({ code: recoverySchema });

export const forgotSchema = z.object({ email: emailSchema });

export const resetSchema = z
  .object({
    token: trimmed.min(10).max(256),
    password: passwordSchema,
    passwordConfirm: z.string(),
    /** A current code from the authenticator, or one recovery code. */
    secondFactor: trimmed.min(1, { message: 'fieldInvalid' }).max(32),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: 'passwordMismatch',
    path: ['passwordConfirm'],
  });

export const changePasswordSchema = z
  .object({
    current: z.string().min(1, { message: 'fieldInvalid' }).max(PASSWORD_MAX),
    password: passwordSchema,
    passwordConfirm: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: 'passwordMismatch',
    path: ['passwordConfirm'],
  });
