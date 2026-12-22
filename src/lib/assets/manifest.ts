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
    width: 520,
    height: 411,
    alt: 'Bruto bilans firme Dunavik Solutions, sa označenim redom za dobavljače u zemlji',
  },
  {
    code: 'EKRAN-W01',
    status: 'delivered',
    kind: 'screen',
    site: 'www',
    file: '/media/www/ekran-w01_www_red-fakture_2x.png',
    width: 398,
    height: 385,
    alt: 'Ulazne fakture koje čekaju odobrenje u Liro Business Apps',
  },
  {
    code: 'EKRAN-W02',
    status: 'delivered',
    kind: 'screen',
    site: 'www',
    file: '/media/www/ekran-w02_www_rokovi-status_2x.png',
    width: 872,
    height: 415,
    alt: 'Provere obračuna zarada u Liro Business Apps, sa statusima',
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
  },
  {
    code: 'EKRAN-L02',
    status: 'delivered',
    kind: 'screen',
    site: 'www',
    file: '/media/www/ekran-l02_www_pregled-meseca_2x.png',
    width: 1344,
    height: 788,
    alt: 'Pregled u Liro Business Apps: prihod, potraživanja, novac i PDV',
  },
  {
    code: 'FOTO-01',
    status: 'placeholder',
    kind: 'photo',
    site: 'www',
    width: 640,
    height: 480,
    alt: 'Dve osobe za stolom gledaju Liro Business Apps na ekranu',
    note: 'Fotografija: dve osobe za stolom, Liro Business Apps na ekranu',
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
  },
  {
    code: 'FOTO-04',
    status: 'placeholder',
    kind: 'photo',
    site: 'www',
    width: 1200,
    height: 440,
    alt: 'Kancelarija tokom radnog dana',
    note: 'Fotografija: kancelarija tokom radnog dana',
  },
  {
    code: 'EKRAN-W03',
    status: 'delivered',
    kind: 'screen',
    site: 'www',
    file: '/media/www/ekran-w03_www_faktura-telefon_2x.png',
    width: 482,
    height: 936,
    alt: 'Ulazna faktura na telefonu sa dugmetom Odobri',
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
  },
  {
    code: 'EKRAN-W04',
    status: 'delivered',
    kind: 'screen',
    site: 'www',
    file: '/media/www/ekran-w04_www_pdv-predato_2x.png',
    width: 336,
    height: 147,
    alt: 'PDV koji dospeva 15. oktobra',
  },
  {
    code: 'EKRAN-W05',
    status: 'delivered',
    kind: 'screen',
    site: 'www',
    file: '/media/www/ekran-w05_www_plate-potvrda_2x.png',
    width: 1052,
    height: 340,
    alt: 'Pregled obračuna zarada pre knjiženja',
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
  },
  {
    code: 'DOK-W03',
    status: 'delivered',
    kind: 'photo',
    site: 'www',
    file: '/media/www/dok-w03_www_pisano-misljenje.png',
    width: 480,
    height: 340,
    alt: 'Pisano mišljenje sa zaključkom na vrhu',
  },
  {
    code: 'SLIKA-P01',
    status: 'build-in-code',
    kind: 'code',
    site: 'www',
    width: 0,
    height: 0,
    alt: 'Konfirs kancelarija otvorena 24/7',
  },
  {
    code: 'EKRAN-L03',
    status: 'delivered',
    kind: 'screen',
    site: 'liro',
    file: '/media/liro/ekran-l03_liro_izlazne-fakture_2x.png',
    width: 1344,
    height: 692,
    alt: 'Lista izlaznih faktura u Liro Business Apps sa statusima',
  },
  {
    code: 'EKRAN-L04',
    status: 'delivered',
    kind: 'screen',
    site: 'liro',
    file: '/media/liro/ekran-l04_liro_odobravanje-telefon_2x.png',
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
    width: 1344,
    height: 864,
    alt: 'Postavljanje mesta za potpis na dokumentu',
    altEn: 'Placing the signature fields on a document',
  },
  {
    code: 'EKRAN-L11',
    status: 'placeholder',
    kind: 'screen',
    site: 'liro',
    width: 900,
    height: 560,
    alt: 'Liro Bridge potpisuje PDF kvalifikovanim sertifikatom sa kartice',
    note: 'Liro Bridge: kartica prepoznata, dugme Potpiši',
  },
  {
    code: 'EKRAN-L12',
    status: 'delivered',
    kind: 'screen',
    site: 'liro',
    file: '/media/liro/ekran-l12_liro_folio-dokumenti_2x.png',
    onLight: true,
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
    width: 1344,
    height: 624,
    alt: 'Analiza troškova po dobavljaču u Liro Business Apps',
    altEn: 'Costs by supplier in Liro Business Apps',
  },
  {
    code: 'EKRAN-I03',
    status: 'later',
    kind: 'screen',
    site: 'insights',
    width: 1200,
    height: 760,
    alt: 'Primer interaktivnog izveštaja u Metabaseu',
    note: 'Metabase: interaktivni pregled',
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
  },
  {
    code: 'EKRAN-A01',
    status: 'later',
    kind: 'screen',
    site: 'akademija',
    width: 1200,
    height: 620,
    alt: 'Lekcija Konfirs akademije',
    note: 'Ekran lekcije',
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

export function asset(code: string): AssetEntry {
  const entry = ASSETS[code];
  if (!entry) throw new Error(`No asset with the code ${code}. See src/lib/assets/manifest.ts.`);
  return entry;
}
