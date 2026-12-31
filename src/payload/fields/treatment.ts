import type { SelectField } from 'payload';

/**
 * Whether the law sees a training as digital content or as a service.
 *
 * It decides which sentence a private buyer ticks and what goes back when
 * they withdraw, so a lawyer answers it, and it is a field.
 */
export const treatmentField: SelectField = {
  name: 'treatment',
  label: 'Po zakonu je',
  type: 'select',
  required: true,
  defaultValue: 'service',
  options: [
    { label: 'Usluga', value: 'service' },
    { label: 'Digitalni sadržaj', value: 'content' },
  ],
  admin: {
    description:
      'Od ovoga zavisi rečenica koju fizičko lice označava i koliko se vraća kada odustane. Usluga: plaća se samo održani deo. Digitalni sadržaj: kada ga kupac otvori, pravo prestaje. Obuka sa predavačem, testom ili sertifikatom počinje kao usluga, dok pravnik ne kaže drugačije. Važi za nove kupovine.',
  },
};
