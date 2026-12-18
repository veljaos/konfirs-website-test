import { describe, expect, it } from 'vitest';
import { commandFor } from '../commands';

describe('commandFor', () => {
  it('opens the salary calculator with the amount and the direction', () => {
    expect(commandFor('neto 150000', 'sr')).toEqual({
      key: 'salary',
      value: '150000',
      href: '/kalkulatori/neto-bruto?amount=150000&direction=net-to-gross',
    });
    expect(commandFor('bruto 150.000', 'sr')?.href).toBe(
      '/kalkulatori/neto-bruto?amount=150000&direction=gross-to-net',
    );
  });

  it('opens the Rečnik term for the threshold', () => {
    expect(commandFor('pdv prag', 'sr')?.href).toBe('/recnik/pdv-prag');
    expect(commandFor('Prag za PDV', 'sr')?.key).toBe('glossary');
  });

  it('opens the verification page for a document number', () => {
    expect(commandFor('sertifikat KA-S-2027-0042', 'sr')).toEqual({
      key: 'certificate',
      value: 'KA-S-2027-0042',
      href: '/provera/KA-S-2027-0042',
    });
  });

  it('opens the reader own trainings', () => {
    expect(commandFor('moje obuke', 'sr')?.href).toBe('/nalog/obuke');
  });

  it('answers nothing for an ordinary question', () => {
    expect(commandFor('kada ulazim u PDV', 'sr')).toBeNull();
    expect(commandFor('neto', 'sr')).toBeNull();
    expect(commandFor('', 'sr')).toBeNull();
    expect(commandFor('sertifikat', 'sr')).toBeNull();
  });

  it('writes English addresses for an English reader', () => {
    expect(commandFor('my trainings', 'en')?.href).toBe('/en/nalog/obuke');
  });
});
