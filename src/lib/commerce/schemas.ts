import { z } from 'zod';
import { pibSchema } from '@/lib/forms/schemas';

/**
 * What an order asks for. A pro forma is a document with a buyer printed on
 * it, so the buyer's own details are asked for once, here, rather than
 * guessed from the account.
 *
 * There is no telephone field, and the matični broj is optional because a
 * buyer who is not a company does not have one.
 */
const trimmed = z.string().trim();

export const orderSchema = z
  .object({
    plan: trimmed.min(1).max(120),
    buyerKind: z.enum(['company', 'person']).default('company'),
    /** Unticked, a box sends nothing at all. */
    consent: z.literal('on').optional(),
    buyerName: trimmed.min(2, { message: 'fieldInvalid' }).max(120),
    buyerAddress: trimmed.min(2, { message: 'fieldInvalid' }).max(120),
    buyerCity: trimmed.min(2, { message: 'fieldInvalid' }).max(60),
    buyerPib: pibSchema.optional(),
    buyerMb: trimmed
      .max(12)
      .optional()
      .refine((value) => !value || /^\d{8}$/.test(value), { message: 'mbInvalid' }),
  })
  .refine((order) => order.buyerKind === 'person' || Boolean(order.buyerPib), {
    path: ['buyerPib'],
    message: 'pibForCompany',
  });

export type OrderInput = z.infer<typeof orderSchema>;
