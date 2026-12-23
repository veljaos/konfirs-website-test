import type { SiteKey } from '@/lib/site';

/**
 * Every picture on the sites, by its code. The codes and the statuses come
 * from `docs/ASSETS.csv`, the manifest of the design package; the sizes are
 * the pixel sizes of the delivered files, measured once, so a frame standing
 * in for a file that has not arrived occupies exactly the space the file
 * will, and nothing moves when it does.
 *
 * `kind` decides how it is drawn:
 *   screen   a 2x PNG of a product screen. Shown at half its pixel size and
 *            never larger. Its rounded corners, border, shadow and phone
 *            frame are in the file, so no CSS adds any of those, and the
 *            transparent padding around it is part of the artwork: align by
 *            the visible card, not by the edge of the file.
 *   drawing  an SVG, inlined in the markup so it can use the page's font and
 *            so the animation can reach the ids inside it.
 *   photo    a photograph.
 *   code     built in code, not a file.
 */
export type AssetKind = 'screen' | 'drawing' | 'photo' | 'code';
export type AssetStatus = 'delivered' | 'placeholder' | 'build-in-code' | 'later';

export interface AssetEntry {
  code: string;
  status: AssetStatus;
  kind: AssetKind;
  site: SiteKey;
  /** Served path, for an asset that has arrived. */
  file?: string;
  /**
   * An older format of the same picture, for a browser that cannot read the
   * first. Served from a `picture` element, so nothing is converted twice.
   */
  fallbackFile?: string;
  /** Pixel width of the file itself, where it is larger than the display size. */
  sourceWidth?: number;
  /**
   * Drawn across the whole column, with nothing around it: no border, no
   * shadow, no caption. For a picture whose own background is the page's.
   */
  bleed?: boolean;
  /** Display size in CSS pixels: half the file for a 2x screen. */
  width: number;
  height: number;
  /** Serbian alt text. An empty string marks a drawing that says nothing. */
  alt: string;
  /** The same in English, for the pages that have an English version. */
  altEn?: string;
  /**
   * Transparent, and drawn for a light page: white sheets whose shadows
   * are lost on a dark one. It is given a light card to lie on.
   */
  onLight?: boolean;
  /** A short loop drawn over `file`, which is its first frame. */
  film?: { webm: string; mp4: string; clip: string };
  /**
   * The versions there are beside the Latin one, for a picture with words in
   * it. They are files of the same name with `_cir` or `_en` in it, see
   * `versioned` below. One that is not listed falls back to the Latin file.
   */
  versions?: readonly ('cir' | 'en')[];
  /** Height on a phone, for a tall picture that would push the text away. */
  shortOnPhone?: boolean;
  /** A drawing of something that is not a real screen yet, and says so. */
  illustration?: boolean;
  /** What a frame should say while the file is missing. */
  note?: string;
  /**
   * Length of the path that draws itself, measured from the file. Without
   * it a line draws unevenly, because the dash has to be guessed.
   */
  drawLength?: number;
}

const entries: AssetEntry[] = [
  {
    // The sheet layer of the home page's composition, drawn by Veljko and a
    // friend: 760 x 600, every figure outlined in Outfit with tabular
    // numerals, so it needs no font. The composition around it is three
    // layers and a drawn line, in components/media/balance-hero.tsx, which
    // reads this file rather than the manifest; the entry stays so that a
    // page which still names HERO-01 draws the sheet instead of a frame.
    code: 'HERO-01',
    status: 'delivered',
    kind: 'drawing',
    site: 'www',
    file: '/media/www/hero-01_www_bruto-bilans.svg',
    versions: ['cir', 'en'],
    width: 520,
    height: 411,
    alt: 'Bruto bilans firme Dunavik Solutions, sa označenim redom za dobavljače u zemlji',
    altEn: 'The trial balance of Dunavik Solutions, with the row for domestic suppliers marked',
  },
  {
    code: 'EKRAN-W01',
    status: 'delivered',
    kind: 'screen',
    site: 'www',
    file: '/media/www/ekran-w01_www_red-fakture_2x.png',
    versions: ['cir', 'en'],
    width: 398,
    height: 385,
    alt: 'Ulazne fakture koje čekaju odobrenje u Liro Business Apps',
    altEn: 'Supplier invoices waiting for approval in Liro Business Apps',
  },
  {
    code: 'EKRAN-W02',
    status: 'delivered',
    kind: 'screen',
    site: 'www',
    file: '/media/www/ekran-w02_www_rokovi-status_2x.png',
    versions: ['cir', 'en'],
    width: 872,
    height: 415,
    alt: 'Provere obračuna zarada u Liro Business Apps, sa statusima',
    altEn: 'Payroll checks in Liro Business Apps, with their statuses',
  },
  {
    code: 'LINIJA-W01',
    status: 'delivered',
    kind: 'drawing',
    site: 'www',
    file: '/media/www/linija-w01_www_prelazak.svg',
    width: 260,
    height: 100,
    drawLength: 138,
    alt: 'Linija od starog knjigovođe do Konfirsa sa kvačicom',
    altEn: 'A line from the old accountant to Konfirs, with a check mark',
  },
  {
    code: 'EKRAN-L02',
    status: 'delivered',
    kind: 'screen',
    site: 'www',
    file: '/media/www/ekran-l02_www_pregled-meseca_2x.png',
    versions: ['cir', 'en'],
    width: 1344,
    height: 788,
    alt: 'Pregled u Liro Business Apps: prihod, potraživanja, novac i PDV',
    altEn: 'The overview in Liro Business Apps: revenue, receivables, cash and VAT',
  },
  {
    // Drawn in the style of the portraits, transparent, and never presented
    // as the Konfirs team: it is decoration beside the text.
    code: 'FOTO-01',
    status: 'delivered',
    kind: 'photo',
    site: 'www',
    file: '/media/www/foto-01_www_dvoje-za-laptopom.webp',
    versions: ['cir', 'en'],
    width: 720,
    height: 405,
    alt: '',
  },
  {
    code: 'FOTO-03',
    status: 'delivered',
    kind: 'photo',
    site: 'www',
    file: '/media/www/foto-03_www_ruke-i-liro_1536.jpg',
    width: 768,
    height: 512,
    alt: 'Ruke na tastaturi, na laptopu i telefonu je Liro Business Apps',
    altEn: 'Hands on a keyboard, with Liro Business Apps on the laptop and the phone',
  },
  {
    code: 'EKRAN-W03',
    status: 'delivered',
    kind: 'screen',
    site: 'www',
    file: '/media/www/ekran-w03_www_faktura-telefon_2x.png',
    versions: ['cir', 'en'],
    width: 482,
    height: 936,
    alt: 'Ulazna faktura na telefonu sa dugmetom Odobri',
    altEn: 'A supplier invoice on a phone, with the Approve button',
  },
  {
    code: 'DOK-W01',
    status: 'delivered',
    kind: 'drawing',
    site: 'www',
    file: '/media/www/dok-w01_www_proknjizeno.svg',
    width: 300,
    height: 100,
    alt: 'Proknjiženi dokumenti sa kvačicom',
    altEn: 'Posted documents with a check mark',
  },
  {
    code: 'EKRAN-W04',
    status: 'delivered',
    kind: 'screen',
    site: 'www',
    file: '/media/www/ekran-w04_www_pdv-predato_2x.png',
    versions: ['cir', 'en'],
    width: 336,
    height: 147,
    alt: 'PDV koji dospeva 15. oktobra',
    altEn: 'VAT due on 15 October',
  },
  {
    code: 'EKRAN-W05',
    status: 'delivered',
    kind: 'screen',
    site: 'www',
    file: '/media/www/ekran-w05_www_plate-potvrda_2x.png',
    versions: ['cir', 'en'],
    width: 1052,
    height: 340,
    alt: 'Pregled obračuna zarada pre knjiženja',
    altEn: 'A payroll run in review before posting',
  },
  {
    code: 'DOK-W02',
    status: 'delivered',
    kind: 'drawing',
    site: 'www',
    file: '/media/www/dok-w02_www_osnivanje-7-dana.svg',
    width: 520,
    height: 360,
    alt: 'Rešenje o registraciji firme posle sedam dana',
    altEn: 'The registration decision of a company after seven days',
  },
  {
    code: 'DOK-W03',
    status: 'delivered',
    kind: 'photo',
    site: 'www',
    file: '/media/www/dok-w03_www_pisano-misljenje.png',
    versions: ['cir', 'en'],
    width: 480,
    height: 340,
    alt: 'Pisano mišljenje sa zaključkom na vrhu',
    altEn: 'A written opinion with the conclusion at the top',
  },
  {
    code: 'SLIKA-P01',
    status: 'build-in-code',
    kind: 'code',
    site: 'www',
    width: 0,
    height: 0,
    alt: 'Konfirs kancelarija otvorena 24/7',
    altEn: 'The Konfirs office, open around the clock',
  },
  {
    code: 'EKRAN-L03',
    status: 'delivered',
    kind: 'screen',
    site: 'liro',
    file: '/media/liro/ekran-l03_liro_izlazne-fakture_2x.png',
    versions: ['cir', 'en'],
    width: 1344,
    height: 692,
    alt: 'Lista izlaznih faktura u Liro Business Apps sa statusima',
    altEn: 'Sales invoices in Liro Business Apps with their statuses',
  },
  {
    code: 'EKRAN-L04',
    status: 'delivered',
    kind: 'screen',
    site: 'liro',
    file: '/media/liro/ekran-l04_liro_odobravanje-telefon_2x.png',
    versions: ['cir', 'en'],
    width: 482,
    height: 936,
    alt: 'Ulazne fakture koje čekaju odobrenje, na telefonu',
    altEn: 'Supplier invoices waiting for approval, on a phone',
  },
  {
    code: 'HERO-L01',
    status: 'build-in-code',
    kind: 'code',
    site: 'liro',
    width: 0,
    height: 0,
    alt: '',
  },
  {
    code: 'EKRAN-L05',
    status: 'delivered',
    kind: 'screen',
    site: 'liro',
    file: '/media/liro/ekran-l05_liro_odobri-fakturu_poster.png',
    // A loop of 6.4 seconds; `file` is its first frame. The shape is the
    // outline of the phone in that frame, measured from its own pixels.
    film: {
      webm: '/media/liro/ekran-l05_liro_odobri-fakturu.webm',
      mp4: '/media/liro/ekran-l05_liro_odobri-fakturu.mp4',
      clip: 'inset(3.74% 7.26% round 12% / 6.2%)',
    },
    versions: ['cir', 'en'],
    width: 320,
    height: 621,
    alt: 'Odobravanje ulazne fakture na telefonu',
    altEn: 'Approving a supplier invoice on a phone',
  },
  {
    code: 'EKRAN-L06',
    status: 'delivered',
    kind: 'screen',
    site: 'liro',
    file: '/media/liro/ekran-l06_liro_izvod-banke_2x.png',
    versions: ['cir', 'en'],
    width: 1344,
    height: 864,
    alt: 'Izvod banke sa uparivanjem uplata',
    altEn: 'A bank statement with payments being matched',
  },
  {
    code: 'EKRAN-L07',
    status: 'delivered',
    kind: 'screen',
    site: 'liro',
    file: '/media/liro/ekran-l07_liro_obracun-zarada_2x.png',
    versions: ['cir', 'en'],
    width: 1344,
    height: 864,
    alt: 'Obračun zarada u pregledu, sa proverama',
    altEn: 'A payroll run in review, with its checks',
  },
  {
    code: 'EKRAN-L08',
    status: 'delivered',
    kind: 'screen',
    site: 'liro',
    file: '/media/liro/ekran-l08_liro_dokument-potpis_2x.png',
    versions: ['cir', 'en'],
    width: 1344,
    height: 864,
    alt: 'Postavljanje mesta za potpis na dokumentu',
    altEn: 'Placing the signature fields on a document',
  },
  {
    code: 'EKRAN-L11',
    status: 'delivered',
    kind: 'screen',
    site: 'liro',
    file: '/media/liro/ekran-l11_liro_bridge_2x.png',
    versions: ['cir', 'en'],
    width: 880,
    height: 580,
    alt: 'Liro Bridge sa karticom u čitaču, spreman za potpis',
    altEn: 'Liro Bridge with the card in the reader, ready to sign',
  },
  {
    code: 'EKRAN-L12',
    status: 'delivered',
    kind: 'screen',
    site: 'liro',
    file: '/media/liro/ekran-l12_liro_folio-dokumenti_2x.png',
    onLight: true,
    // The documents on it are Serbian ones, so English shows the Latin file.
    versions: ['cir'],
    width: 1144,
    height: 748,
    alt: 'Faktura, ugovor o radu, obračun zarade i fiskalni račun iz Liro Folio',
    altEn: 'An invoice, an employment contract, a payslip and a fiscal receipt from Liro Folio',
  },
  {
    code: 'EKRAN-L09',
    status: 'delivered',
    kind: 'screen',
    site: 'liro',
    file: '/media/liro/ekran-l09_liro_kasa_2x.png',
    versions: ['cir', 'en'],
    width: 1344,
    height: 864,
    alt: 'Kasa u Liro Business Apps, sa korpom i naplatom',
    altEn: 'The till in Liro Business Apps, with a basket and payment',
  },
  {
    code: 'EKRAN-L10',
    status: 'delivered',
    kind: 'screen',
    site: 'liro',
    file: '/media/liro/ekran-l10_liro_pregled_2x.png',
    versions: ['cir', 'en'],
    width: 1344,
    height: 864,
    alt: 'Pregled meseca: prihod, potraživanja, novac i PDV',
    altEn: 'The month at a glance: revenue, receivables, cash and VAT',
  },
  {
    code: 'LINIJA-L01',
    status: 'delivered',
    kind: 'drawing',
    site: 'liro',
    file: '/media/liro/linija-l01_liro_firma-i-knjigovodja.svg',
    width: 640,
    height: 220,
    drawLength: 334,
    alt: 'Liro Business Apps povezuje firmu i knjigovođu u oba smera',
    altEn: 'Liro Business Apps connects the company and the accountant both ways',
  },
  {
    code: 'BROJ-I01',
    status: 'build-in-code',
    kind: 'code',
    site: 'insights',
    width: 736,
    height: 640,
    alt: 'Primer mesečnog izveštaja',
    altEn: 'An example of the monthly report',
  },
  {
    code: 'EKRAN-I02',
    status: 'delivered',
    kind: 'screen',
    site: 'insights',
    file: '/media/insights/ekran-i02_insights_analiza-troskova_2x.png',
    versions: ['cir', 'en'],
    width: 1344,
    height: 624,
    alt: 'Analiza troškova po dobavljaču u Liro Business Apps',
    altEn: 'Costs by supplier in Liro Business Apps',
  },
  {
    // Our own drawing, not a Metabase screen, and it says so under it. When
    // the real dashboard arrives, it replaces this file and the flag goes.
    code: 'EKRAN-I03',
    status: 'delivered',
    kind: 'screen',
    site: 'insights',
    file: '/media/insights/ekran-i03_insights_interaktivni-pregled_2x.png',
    versions: ['cir', 'en'],
    illustration: true,
    width: 1080,
    height: 680,
    alt: 'Ilustracija interaktivnog pregleda sa filterima',
    altEn: 'Illustration of an interactive view with filters',
  },
  {
    // The one picture on the platform that is drawn edge to edge. Its own
    // background is the Intelligence page colour, #141413, so a border, a
    // shadow or a caption would only show where the file ends.
    code: 'BROJ-N01',
    status: 'delivered',
    kind: 'photo',
    site: 'intelligence',
    file: '/media/intelligence/broj-n01_intelligence_putanje-odluke_2400.webp',
    fallbackFile: '/media/intelligence/broj-n01_intelligence_putanje-odluke_2400.jpg',
    sourceWidth: 2400,
    bleed: true,
    // Drawn in the hero's right column, beside the text, so the display
    // width is the column's, not the page's. The ratio is the file's own
    // 2400x1600, which is 3:2.
    width: 640,
    height: 427,
    alt: 'Od mnogo mogućih ishoda, jedan izračunat kao najbolji',
    altEn: 'Of many possible outcomes, one worked out to be the best',
  },
  {
    code: 'BROJ-N02',
    status: 'delivered',
    kind: 'drawing',
    site: 'intelligence',
    file: '/media/intelligence/broj-n02_intelligence_raspodela-ishoda.svg',
    width: 520,
    height: 392,
    alt: 'Raspodela ishoda sa pragom odluke',
    altEn: 'The spread of outcomes, with the threshold of the decision',
  },
  {
    code: 'DOK-N02',
    status: 'delivered',
    kind: 'drawing',
    site: 'intelligence',
    file: '/media/intelligence/dok-n02_intelligence_mesecni-pregled.svg',
    width: 520,
    height: 440,
    alt: 'Mesečni pregled za vlasnika',
    altEn: 'A monthly overview for the owner',
  },
  {
    code: 'DOK-N01',
    status: 'delivered',
    kind: 'drawing',
    site: 'intelligence',
    file: '/media/intelligence/dok-n01_intelligence_odgovor.svg',
    width: 520,
    height: 392,
    alt: 'Pisani odgovor na poslovno pitanje sa zaključkom na vrhu',
    altEn: 'A written answer to a business question, with the conclusion at the top',
  },
  {
    code: 'EKRAN-A01',
    status: 'later',
    kind: 'screen',
    site: 'akademija',
    width: 1200,
    height: 620,
    alt: 'Lekcija Konfirs akademije',
    altEn: 'A lesson in Konfirs Akademija',
    note: 'Ekran lekcije',
  },
  {
    code: 'SLIKA-O01',
    status: 'delivered',
    kind: 'photo',
    site: 'www',
    file: '/media/www/slika-o01_www_konfirs-jelka.webp',
    shortOnPhone: true,
    width: 324,
    height: 560,
    alt: '',
  },
  {
    code: 'SLIKA-O02',
    status: 'delivered',
    kind: 'photo',
    site: 'www',
    file: '/media/www/slika-o02_www_prva-kancelarija.webp',
    width: 480,
    height: 520,
    alt: 'Zgrada u kojoj je bila prva kancelarija Konfirsa',
    altEn: 'The building of the first Konfirs office',
  },
  {
    code: 'SLIKA-O03',
    status: 'delivered',
    kind: 'photo',
    site: 'www',
    file: '/media/www/slika-o03_www_prvi-dan.webp',
    width: 480,
    height: 643,
    alt: 'Veljko Stanojević za radnim stolom, prvog dana',
    altEn: 'Veljko Stanojević at his desk on the first day',
  },
  {
    code: 'SLIKA-O04',
    status: 'delivered',
    kind: 'photo',
    site: 'www',
    file: '/media/www/slika-o04_www_ljiljana-u-staroj-kancelariji.webp',
    width: 480,
    height: 630,
    alt: 'Ljiljana Odžić radi u staroj kancelariji',
    altEn: 'Ljiljana Odžić at work in the old office',
  },
  {
    code: 'SLIKA-O05',
    status: 'delivered',
    kind: 'photo',
    site: 'www',
    file: '/media/www/slika-o05_www_ljiljana-i-smilja-u-novoj-kancelariji.webp',
    width: 480,
    height: 537,
    alt: 'Ljiljana Odžić i Smilja Orlović rade u novoj kancelariji',
    altEn: 'Ljiljana Odžić and Smilja Orlović at work in the new office',
  },
  {
    code: 'TIM-01',
    status: 'delivered',
    kind: 'photo',
    site: 'www',
    file: '/media/www/tim-veljko-stanojevic_www_portret.webp',
    fallbackFile: '/media/www/tim-veljko-stanojevic_www_portret.jpg',
    width: 600,
    height: 800,
    alt: 'Veljko Stanojević, poslovni konsultant',
    altEn: 'Veljko Stanojević, business consultant',
  },
  {
    code: 'TIM-02',
    status: 'delivered',
    kind: 'photo',
    site: 'www',
    file: '/media/www/tim-ljiljana-odzic_www_portret.webp',
    fallbackFile: '/media/www/tim-ljiljana-odzic_www_portret.jpg',
    width: 600,
    height: 800,
    alt: 'Ljiljana Odžić, glavni računovođa',
    altEn: 'Ljiljana Odžić, head accountant',
  },
  {
    code: 'TIM-03',
    status: 'delivered',
    kind: 'photo',
    site: 'www',
    file: '/media/www/tim-smilja-orlovic_www_portret.webp',
    fallbackFile: '/media/www/tim-smilja-orlovic_www_portret.jpg',
    width: 600,
    height: 800,
    alt: 'Smilja Orlović, knjigovođa',
    altEn: 'Smilja Orlović, bookkeeper',
  },
];

export const ASSETS: Record<string, AssetEntry> = Object.fromEntries(
  entries.map((entry) => [entry.code, entry]),
);

export const ASSET_CODES = entries.map((entry) => entry.code);

/** The three versions of the site, as a picture knows them. */
export type PictureVersion = 'lat' | 'cir' | 'en';

export function pictureVersion(locale: string, script: string): PictureVersion {
  if (locale === 'en') return 'en';
  return script === 'cir' ? 'cir' : 'lat';
}

/**
 * The same file in another version. The mark stands before `_poster`, before
 * `_2x`, or before the extension: `x_2x.png` is `x_cir_2x.png` in Cyrillic.
 */
export function versioned(file: string, version: PictureVersion): string {
  if (version === 'lat') return file;
  return file.replace(/(_poster|_2x)?(\.[a-z0-9]+)$/, `_${version}$1$2`);
}

/** An entry with the files of one version, or the Latin ones where it has none. */
export function inVersion(entry: AssetEntry, version: PictureVersion): AssetEntry {
  if (version === 'lat' || !entry.versions?.includes(version)) return entry;
  return {
    ...entry,
    ...(entry.file ? { file: versioned(entry.file, version) } : {}),
    ...(entry.fallbackFile ? { fallbackFile: versioned(entry.fallbackFile, version) } : {}),
    ...(entry.film
      ? {
          film: {
            ...entry.film,
            webm: versioned(entry.film.webm, version),
            mp4: versioned(entry.film.mp4, version),
          },
        }
      : {}),
  };
}

export function asset(code: string): AssetEntry {
  const entry = ASSETS[code];
  if (!entry) throw new Error(`No asset with the code ${code}. See src/lib/assets/manifest.ts.`);
  return entry;
}
