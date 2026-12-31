import type { Payload } from 'payload';
import { upsert } from './helpers';
import forms from './guided-forms.json';

/** The four forms that are filled in step by step. Create-only, as every seed. */
export async function seedGuidedForms(payload: Payload): Promise<void> {
  for (const form of forms) {
    await upsert(payload, 'guidedForms', { kind: { equals: form.kind } }, form);
  }
}
