import type { CollectionConfig, Field } from 'payload';
import { LEAD_KIND_META, LEAD_KINDS } from '@/lib/forms/kinds';
import { QUESTION_KINDS, type QuestionKind } from '@/lib/forms/guided';
import { GUIDED_ICONS } from '@/lib/forms/guided-icons';
import { slugify } from '@/lib/slug';
import { adminOnly, anyone, editorOrAdmin } from '../access';

const KIND_LABELS: Record<QuestionKind, string> = {
  one: 'Jedan od ponuđenih odgovora',
  many: 'Više ponuđenih odgovora',
  counts: 'Broj uz svaki ponuđeni odgovor',
  text: 'Kratak tekst',
  long: 'Duži tekst',
  files: 'Dokumenti',
};

/** The mark of a question or a choice: written once, from its first words. */
const keyField = (from: string): Field => ({
  name: 'key',
  label: 'Oznaka',
  type: 'text',
  admin: {
    description:
      'Upisuje se sama. Po njoj se drugo pitanje veže za ovo, pa je kasnije ne menjajte.',
  },
  hooks: {
    beforeValidate: [
      ({ value, siblingData }) => {
        if (typeof value === 'string' && value.trim()) return slugify(value);
        const source = (siblingData as Record<string, unknown>)[from];
        return typeof source === 'string' ? slugify(source).slice(0, 40) : value;
      },
    ],
  },
});

const withChoices = (_: unknown, row: { kind?: string }) =>
  ['one', 'many', 'counts'].includes(row?.kind ?? '');

type Row = Record<string, unknown>;

/** What would leave a visitor in front of a form that does not work. */
function problems(steps: unknown): string | true {
  const questions = (Array.isArray(steps) ? (steps as Row[]) : []).flatMap((step) =>
    Array.isArray(step.questions) ? (step.questions as Row[]) : [],
  );
  const seen = new Map<string, Row>();
  for (const one of questions) {
    const key = String(one.key ?? '');
    if (key && seen.has(key)) return `Dva pitanja imaju istu oznaku: ${key}.`;
    const choices = Array.isArray(one.choices) ? (one.choices as Row[]) : [];
    if (withChoices(null, one as { kind?: string }) && choices.length === 0) {
      return `Pitanje „${String(one.text)}” nema nijedan ponuđen odgovor.`;
    }
    const marks = choices.map((choice) => String(choice.key ?? ''));
    if (new Set(marks).size !== marks.length) {
      return `U pitanju „${String(one.text)}” dva odgovora imaju istu oznaku.`;
    }
    if (one.dependsOn) {
      const parent = seen.get(String(one.dependsOn));
      if (!parent) {
        return `Pitanje „${String(one.text)}” zavisi od pitanja „${String(one.dependsOn)}”, a ono ne stoji pre njega.`;
      }
      const offered = ((parent.choices as Row[] | undefined) ?? []).map((choice) => choice.key);
      if (!offered.includes(one.dependsValue)) {
        return `Pitanje „${String(one.text)}” čeka odgovor „${String(one.dependsValue ?? '')}”, a pitanje „${String(parent.text)}” ga nema.`;
      }
    }
    seen.set(key, one);
  }
  return true;
}

/**
 * A form that is filled in step by step, written whole in the admin.
 *
 * One for each kind of inquiry. A page shows it through the ordinary
 * "Obrazac" section of the same kind.
 */
export const GuidedForms: CollectionConfig = {
  slug: 'guidedForms',
  labels: { singular: 'Vođeni obrazac', plural: 'Vođeni obrasci' },
  admin: {
    group: 'Ljudi',
    useAsTitle: 'name',
    defaultColumns: ['name', 'kind', 'active', 'updatedAt'],
    description:
      'Obrasci koji se popunjavaju korak po korak. Pitanja, odgovori i redosled se menjaju ovde i odmah važe na sajtu. Na strani ga prikazuje sekcija „Obrazac” iste vrste.',
  },
  access: { read: anyone, create: editorOrAdmin, update: editorOrAdmin, delete: adminOnly },
  versions: { maxPerDoc: 25 },
  fields: [
    { name: 'name', label: 'Naziv', type: 'text', required: true },
    {
      name: 'kind',
      label: 'Vrsta upita',
      type: 'select',
      required: true,
      unique: true,
      options: LEAD_KINDS.filter(
        (kind) =>
          LEAD_KIND_META[kind].shape === 'short' && !['kalkulator', 'newsletter'].includes(kind),
      ).map((kind) => ({
        label: LEAD_KIND_META[kind].label,
        value: kind,
      })),
    },
    {
      name: 'active',
      label: 'Uključen',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'Kad je isključen, na strani stoji kratak obrazac: ime, imejl i poruka.',
      },
    },
    {
      name: 'note',
      label: 'Napomena na vrhu',
      type: 'textarea',
      localized: true,
      admin: { description: 'Na primer: da se imena klijenata ne pišu.' },
    },
    {
      name: 'steps',
      label: 'Koraci',
      type: 'array',
      minRows: 1,
      labels: { singular: 'Korak', plural: 'Koraci' },
      validate: (value) => problems(value),
      admin: {
        initCollapsed: true,
        components: { RowLabel: '@/payload/components/row-label#TextRow' },
        description:
          'U jednom koraku stoji jedno pitanje ili nekoliko koja idu zajedno. Ime, firma i imejl se traže sami, na kraju.',
      },
      fields: [
        { name: 'title', label: 'Naslov koraka', type: 'text', required: true, localized: true },
        { name: 'hint', label: 'Jedna rečenica ispod', type: 'text', localized: true },
        {
          name: 'questions',
          label: 'Pitanja',
          type: 'array',
          minRows: 1,
          labels: { singular: 'Pitanje', plural: 'Pitanja' },
          admin: { components: { RowLabel: '@/payload/components/row-label#AskedRow' } },
          fields: [
            { name: 'text', label: 'Pitanje', type: 'text', required: true, localized: true },
            { name: 'hint', label: 'Pojašnjenje', type: 'text', localized: true },
            {
              type: 'row',
              fields: [
                {
                  name: 'kind',
                  label: 'Kako se odgovara',
                  type: 'select',
                  required: true,
                  defaultValue: 'one',
                  options: QUESTION_KINDS.map((kind) => ({
                    label: KIND_LABELS[kind],
                    value: kind,
                  })),
                },
                { name: 'required', label: 'Obavezno', type: 'checkbox', defaultValue: false },
              ],
            },
            {
              name: 'choices',
              label: 'Ponuđeni odgovori',
              type: 'array',
              labels: { singular: 'Odgovor', plural: 'Odgovori' },
              admin: {
                condition: withChoices,
                components: { RowLabel: '@/payload/components/row-label#ChoiceRow' },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'label',
                      label: 'Odgovor',
                      type: 'text',
                      required: true,
                      localized: true,
                    },
                    {
                      name: 'icon',
                      label: 'Crtež',
                      type: 'select',
                      options: Object.entries(GUIDED_ICONS).map(([value, label]) => ({
                        label,
                        value,
                      })),
                    },
                  ],
                },
                { name: 'description', label: 'Red ispod', type: 'text', localized: true },
                keyField('label'),
              ],
            },
            {
              type: 'collapsible',
              label: 'Kada se pita',
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'dependsOn',
                      label: 'Samo uz pitanje',
                      type: 'text',
                      admin: {
                        description:
                          'Oznaka ranijeg pitanja, ona iz uglaste zagrade. Prazno: pita se uvek.',
                      },
                    },
                    {
                      name: 'dependsValue',
                      label: 'Kada je odgovor',
                      type: 'text',
                      admin: { description: 'Oznaka odgovora na to pitanje.' },
                    },
                  ],
                },
                keyField('text'),
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'companyLabel',
      label: 'Kako se zove polje za firmu',
      type: 'text',
      localized: true,
      admin: { description: 'Na primer „Naziv kancelarije”. Prazno: „Naziv firme”.' },
    },
    {
      type: 'collapsible',
      label: 'Posle slanja',
      fields: [
        { name: 'doneTitle', label: 'Naslov potvrde', type: 'text', localized: true },
        {
          name: 'doneSteps',
          label: 'Šta se dešava posle',
          type: 'array',
          labels: { singular: 'Red', plural: 'Redovi' },
          admin: { components: { RowLabel: '@/payload/components/row-label#TextRow' } },
          fields: [
            { name: 'text', label: 'Rečenica', type: 'text', required: true, localized: true },
          ],
        },
        {
          name: 'mailSubject',
          label: 'Naslov imejla koji stiže nama',
          type: 'text',
          admin: { description: 'Iza njega stoji ime pošiljaoca. Prazno: naziv vrste upita.' },
        },
      ],
    },
  ],
};
