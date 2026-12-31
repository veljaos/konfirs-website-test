const NOT_OPENED =
  'Nije provereno: tekst nije pronađen na zvaničnoj strani. Kada ga otvorite, upišite adresu i šta tačno piše, pa označite „Provereno na izvoru”.';

/**
 * Veljko's sources for the two views of the severance base. Only what was
 * opened at its source is marked as checked; the rest waits for him.
 */
export const SEVERANCE_VIEWS = {
  heading: 'U Srbiji postoje dva suprotna stava o osnovici',
  closing:
    'Izbor je na poslodavcu, a ako sud kasnije zauzme drugačiji stav, to može da ga košta razlike.',
  sources: [
    {
      side: 'gross',
      checked: true,
      title: 'Vrhovni kasacioni sud, Rev2 940/2015 od 10.06.2015.',
      text: 'Otpremnina je obračunata na bruto zaradu jer je tako pisalo u granskom kolektivnom ugovoru koji je važio za tog poslodavca. Presuda ne govori o najmanjem iznosu po samom zakonu.',
      url: 'https://www.vrh.sud.rs/sr-lat/rev2-9402015-obra%C4%8Dun-otpremnine',
    },
    {
      side: 'gross',
      checked: false,
      title: 'Ministarstvo za rad, mišljenje 011-00-92/2011-02 od 04.02.2011.',
      note: `${NOT_OPENED} Poziva se na član 105. Zakona o radu, po kom zarada sadrži porez i doprinose; taj član je otvoren i tako glasi.`,
    },
    {
      side: 'gross',
      checked: false,
      title: 'Ministarstvo za rad, mišljenje 011-00-7/30/2015-02 od 04.03.2015.',
      note: NOT_OPENED,
    },
    {
      side: 'net',
      checked: false,
      title: 'Ustavni sud, Už-6583/2012 od 25.03.2015.',
      note: `${NOT_OPENED} Sajt Ustavnog suda nije dozvolio pristup.`,
    },
    {
      side: 'net',
      checked: false,
      title: 'Vrhovni kasacioni sud, Rev2 1798/2016 od 11.04.2017.',
      note: NOT_OPENED,
    },
    {
      side: 'net',
      checked: false,
      title: 'Apelacioni sud u Beogradu, Gž1 2362/2019 od 28.05.2020.',
      note: NOT_OPENED,
    },
    {
      side: 'net',
      checked: false,
      title: 'Apelacioni sud u Novom Sadu, Gž1 82/2014',
      note: NOT_OPENED,
    },
    {
      side: 'net',
      checked: false,
      title: 'Apelacioni sud u Novom Sadu, Gž1 2430/2014',
      note: 'Ovu presudu je preinačio Vrhovni kasacioni sud, baš presudom Rev2 940/2015 koja je navedena za bruto. Ne može da stoji kao primer stava za neto.',
    },
  ],
};
