import { getTranslations } from 'next-intl/server';
import { CopyLink } from '@/components/ui/copy-link';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';

/**
 * How to pull the list into another system.
 *
 * The samples are written out in full rather than described, because the
 * person reading this has one afternoon to make an import work and will
 * paste rather than translate. They are code, so they stay in English and
 * are not transliterated; only the words around them are translated.
 *
 * The addresses are built from the host the reader is on, so the same page
 * on a staging host hands out staging addresses and nobody copies a
 * production URL into a test system by accident.
 */

const PARAMETERS = [
  { name: 'datum', example: 'datum=2026-12-01' },
  { name: 'od', example: 'od=2026-11-01' },
  { name: 'do', example: 'do=2026-11-30' },
  { name: 'valuta', example: 'valuta=EUR,USD' },
  { name: 'lista', example: 'lista=1' },
  { name: 'razdvojnik', example: 'razdvojnik=;' },
  { name: 'decimala', example: 'decimala=,' },
  { name: 'zaglavlje', example: 'zaglavlje=0' },
  { name: 'bom', example: 'bom=1' },
  { name: 'citko', example: 'citko=1' },
] as const;

export async function FeedDocs({ origin }: { origin: string }) {
  const t = await getTranslations('rates');

  const samples: { title: string; code: string }[] = [
    {
      title: t('exampleCurl'),
      code: [
        `curl ${origin}/srednji-kurs.json`,
        `curl "${origin}/srednji-kurs.json?datum=2026-12-01&valuta=EUR"`,
        `curl "${origin}/srednji-kurs.csv?od=2026-11-01&do=2026-11-30&valuta=EUR"`,
      ].join('\n'),
    },
    {
      title: t('examplePowerShell'),
      code: [
        `$list = Invoke-RestMethod "${origin}/srednji-kurs.json?valuta=EUR"`,
        '$list.rates[0].middle',
      ].join('\n'),
    },
    {
      title: t('exampleExcel'),
      code: [
        'let',
        '    Source = Csv.Document(',
        `        Web.Contents("${origin}/srednji-kurs.csv",`,
        '            [Query = [valuta = "EUR,USD", decimala = ","]]),',
        '        [Delimiter = ";", Encoding = 65001, QuoteStyle = QuoteStyle.Csv]),',
        '    Promoted = Table.PromoteHeaders(Source),',
        '    Typed = Table.TransformColumnTypes(Promoted,',
        '        {{"date", type date}, {"middle", type number}})',
        'in',
        '    Typed',
      ].join('\n'),
    },
    {
      title: t('exampleBc'),
      code: [
        'procedure MiddleRate(CurrencyCode: Code[10]; AtDate: Date): Decimal',
        'var',
        '    Client: HttpClient;',
        '    Response: HttpResponseMessage;',
        '    Body: Text;',
        '    Payload: JsonObject;',
        '    Rates: JsonToken;',
        '    Rate: JsonToken;',
        '    Middle: JsonToken;',
        'begin',
        `    Client.Get(StrSubstNo('${origin}/srednji-kurs.json?datum=%1&valuta=%2',`,
        "        Format(AtDate, 0, '<Year4>-<Month,2>-<Day,2>'), CurrencyCode), Response);",
        '    Response.Content().ReadAs(Body);',
        '    Payload.ReadFrom(Body);',
        "    Payload.Get('rates', Rates);",
        '    Rates.AsArray().Get(0, Rate);',
        "    Rate.AsObject().Get('middle', Middle);",
        '    exit(Middle.AsValue().AsDecimal());',
        'end;',
      ].join('\n'),
    },
    {
      title: t('exampleSap'),
      code: [
        'cl_http_client=>create_by_url(',
        `  EXPORTING url    = '${origin}/srednji-kurs.csv?valuta=EUR&decimala=.'`,
        '  IMPORTING client = DATA(lo_client) ).',
        '',
        "lo_client->request->set_method( 'GET' ).",
        'lo_client->send( ).',
        'lo_client->receive( ).',
        '',
        'DATA(lv_csv) = lo_client->response->get_cdata( ).',
        '" Columns: date,currency,unit,buying,middle,selling',
        '" TCURR: UKURS from middle, FFACT from unit, GDATU from date.',
      ].join('\n'),
    },
  ];

  const rules = [t('ruleWeekend'), t('ruleUnit'), t('ruleCache'), t('ruleErrors'), t('ruleSource')];

  return (
    <div className="flex flex-col gap-10">
      <div className="measure">
        <h2 className="font-heading text-h3">{t('feedHeading')}</h2>
        <p className="mt-3 text-ink-body">{t('feedLead')}</p>
      </div>

      <div className="flex flex-col gap-3">
        {(['json', 'xml', 'csv'] as const).map((format) => (
          <CopyLink
            key={format}
            value={`${origin}/srednji-kurs.${format}`}
            label={t('feedCopy')}
            copiedLabel={t('feedCopied')}
            openLabel={t('feedOpen')}
          />
        ))}
      </div>

      <div>
        <h3 className="font-heading text-h4">{t('paramsHeading')}</h3>
        <div className="mt-4">
          <Table caption={t('paramsHeading')} className="min-w-[42rem]">
            <THead>
              <TR>
                <TH>{t('paramName')}</TH>
                <TH>{t('paramMeaning')}</TH>
                <TH>{t('paramExample')}</TH>
              </TR>
            </THead>
            <TBody>
              {PARAMETERS.map((parameter) => (
                <TR key={parameter.name}>
                  <TD>
                    <code className="font-mono text-sm">{parameter.name}</code>
                  </TD>
                  <TD className="text-ink-body">{t(`params.${parameter.name}`)}</TD>
                  <TD>
                    <code className="font-mono text-sm whitespace-nowrap">{parameter.example}</code>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </div>
      </div>

      <div>
        <h3 className="font-heading text-h4">{t('rulesHeading')}</h3>
        <ul className="measure mt-4 flex flex-col gap-3 text-ink-body">
          {rules.map((rule) => (
            <li key={rule} className="border-accent border-s-2 ps-4">
              {rule}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="font-heading text-h4">{t('examplesHeading')}</h3>
        <div className="mt-4 flex flex-col gap-6">
          {samples.map((sample) => (
            <figure key={sample.title}>
              <figcaption className="text-small text-ink-muted mb-2">{sample.title}</figcaption>
              {/* Keyboard reachable: a box that scrolls sideways is unusable
                  with a keyboard alone unless it can take focus. */}
              <pre
                tabIndex={0}
                dir="ltr"
                lang="en"
                translate="no"
                className="border-border bg-surface-sunken overflow-x-auto rounded-[var(--radius-lg)] border p-4 font-mono text-xs leading-relaxed"
              >
                <code>{sample.code}</code>
              </pre>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}
