/**
 * The National Bank of Serbia's exchange rate service.
 *
 * It is SOAP 1.1 over HTTPS, and every call carries an authentication
 * header with a user name, a password and a licence id. Veljko holds the
 * licence; the three values are read from the environment and never from
 * the repository.
 *
 *   endpoint  https://webservices.nbs.rs/CommunicationOfficeService1_0/ExchangeRateXmlService.asmx
 *   WSDL      the same address with ?WSDL
 *
 * The envelope is written by hand rather than through a SOAP library. The
 * service has three operations we use, each with at most two scalar
 * arguments, and the answer is a string of XML; a code generator would add
 * a dependency and a build step for about forty lines of string.
 */

export const NBS_ENDPOINT =
  'https://webservices.nbs.rs/CommunicationOfficeService1_0/ExchangeRateXmlService.asmx';

const NS = 'http://communicationoffice.nbs.rs';

/** The published list types. 1 is the one every price and invoice uses. */
export const RATE_LIST_TYPES = {
  /** Zvanični srednji kurs: the official list. */
  official: 1,
  /** Za efektivni strani novac: cash at the counter. */
  cash: 2,
  /** Za devize: foreign exchange. */
  foreign: 3,
} as const;

export interface NbsCredentials {
  username: string;
  password: string;
  licenceId: string;
}

/**
 * The three values from the environment, or null when any is missing.
 * Null is not an error: until the licence arrives the job logs that it is
 * waiting and the pages say no rate is available yet.
 */
export function nbsCredentials(): NbsCredentials | null {
  const username = process.env.NBS_USERNAME?.trim();
  const password = process.env.NBS_PASSWORD?.trim();
  const licenceId = process.env.NBS_LICENCE_ID?.trim();
  if (!username || !password || !licenceId) return null;
  return { username, password, licenceId };
}

/** What the service answers with when it refuses: its own ErrorInfo. */
export class NbsError extends Error {
  constructor(
    message: string,
    readonly kind: string,
    readonly code: string,
  ) {
    super(message);
    this.name = 'NbsError';
  }
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function envelope(credentials: NbsCredentials, operation: string, body: string): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Header>
    <AuthenticationHeader xmlns="${NS}">
      <UserName>${escapeXml(credentials.username)}</UserName>
      <Password>${escapeXml(credentials.password)}</Password>
      <LicenceID>${escapeXml(credentials.licenceId)}</LicenceID>
    </AuthenticationHeader>
  </soap:Header>
  <soap:Body>
    <${operation} xmlns="${NS}">${body}</${operation}>
  </soap:Body>
</soap:Envelope>`;
}

function unescapeXml(value: string): string {
  return value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function tagContent(xml: string, localName: string): string | null {
  const match = new RegExp(
    `<(?:\\w+:)?${localName}[^>]*>([\\s\\S]*?)</(?:\\w+:)?${localName}>`,
  ).exec(xml);
  return match ? (match[1] ?? null) : null;
}

/**
 * One call. The answer of every operation we use is a string holding the
 * XML of the list, so this returns that inner XML, already unescaped.
 */
export async function callNbs(
  credentials: NbsCredentials,
  operation: string,
  body = '',
  { signal }: { signal?: AbortSignal } = {},
): Promise<string> {
  const response = await fetch(NBS_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/xml; charset=utf-8',
      SOAPAction: `"${NS}/${operation}"`,
    },
    body: envelope(credentials, operation, body),
    signal,
  });

  const text = await response.text();

  /*
   * A refusal comes back as HTTP 500 with a SOAP fault whose detail is the
   * bank's own ErrorInfo. Its ErrorType says what went wrong, which is the
   * one thing a log of a failed job needs.
   */
  const fault = tagContent(text, 'Fault');
  if (fault) {
    const info = tagContent(fault, 'ErrorInfo') ?? fault;
    throw new NbsError(
      tagContent(info, 'ErrorMessage')?.trim() ??
        tagContent(fault, 'faultstring')?.trim() ??
        'NBS refused the call',
      tagContent(info, 'ErrorType')?.trim() ?? 'Fault',
      tagContent(info, 'ErrorCode')?.trim() ?? String(response.status),
    );
  }

  if (!response.ok) {
    throw new NbsError(`NBS answered ${response.status}`, 'Http', String(response.status));
  }

  const result = tagContent(text, `${operation}Result`);
  if (result === null) {
    throw new NbsError('NBS answered without a result', 'Empty', '0');
  }
  return unescapeXml(result).trim();
}

/** The list in force today, for one list type. */
export function getCurrentExchangeRate(
  credentials: NbsCredentials,
  listType: number = RATE_LIST_TYPES.official,
  options?: { signal?: AbortSignal },
): Promise<string> {
  return callNbs(
    credentials,
    'GetCurrentExchangeRate',
    `<exchangeRateListTypeID>${listType}</exchangeRateListTypeID>`,
    options,
  );
}

/** The list of one day, as `dd.MM.yyyy`, which is the form the service takes. */
export function getExchangeRateByDate(
  credentials: NbsCredentials,
  date: string,
  listType: number = RATE_LIST_TYPES.official,
  options?: { signal?: AbortSignal },
): Promise<string> {
  return callNbs(
    credentials,
    'GetExchangeRateByDate',
    `<date>${escapeXml(date)}</date><exchangeRateListTypeID>${listType}</exchangeRateListTypeID>`,
    options,
  );
}

/** The dinar against the euro alone, which is the rate most pages want. */
export function getCurrentExchangeRateRsdEur(
  credentials: NbsCredentials,
  options?: { signal?: AbortSignal },
): Promise<string> {
  return callNbs(credentials, 'GetCurrentExchangeRateRsdEur', '', options);
}
