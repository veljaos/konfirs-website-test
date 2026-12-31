import { factorList, form, heroBand } from '../blocks';
import type { PageSeed } from './types';

/** The form on /predaja-kancelarije. Its questions are in guided-forms.json. */
export const HANDOVER_FORM = form({
  heading: 'Upitnik o kancelariji',
  intro: 'Nekoliko pitanja, oko tri minuta. Imena klijenata ne tražimo.',
  formKind: 'predaja',
  anchor: 'upit',
  whatHappensNext:
    'Čitamo šta ste poslali i pišemo Vam šta možemo da preuzmemo. Uslove dobijate pisano, na zahtev.',
});

/** /saradnja: another firm that would work with Konfirs. */
export const COOPERATION_PAGE: PageSeed = {
  site: 'www',
  slug: 'saradnja',
  title: 'Saradnja',
  seo: {
    description:
      'Predlog za zajednički rad sa Konfirsom: preporuka klijenata, zajednička ponuda, obuke i tehnička integracija. Pisano i sa jasnim uslovima.',
  },
  blocks: [
    heroBand({
      label: 'Za firme',
      heading: 'Radimo zajedno, uz jasan i pisan dogovor.',
      lead: 'Ako Vaša firma ima nešto što bi pomoglo našim klijentima, ili mi možemo da pomognemo Vašim, napišite nam. Odgovaramo i kada saradnja nije za nas.',
      primaryCta: { label: 'Predložite saradnju', href: '#predlog' },
    }),
    factorList({
      heading: 'Šta može da bude saradnja',
      items: [
        {
          title: 'Preporuka klijenata',
          text: 'Klijent odlučuje sam. Ne prosleđujemo ničije podatke bez njegovog pristanka.',
        },
        {
          title: 'Zajednička ponuda',
          text: 'Jedan posao, dva izvođača i jasno napisano ko šta radi.',
        },
        {
          title: 'Tehnička integracija',
          text: 'Povezivanje Vašeg programa sa Liro Business Apps.',
        },
      ],
    }),
    form({
      heading: 'Predlog saradnje',
      intro: 'Nekoliko pitanja, oko tri minuta. Uslove šaljemo pisano, na zahtev.',
      formKind: 'saradnja',
      anchor: 'predlog',
      whatHappensNext: 'Čitamo predlog i odgovaramo pisano, radnim danom u roku od 24 sata.',
    }),
  ],
};
