import { createHash } from 'node:crypto';

/**
 * Safe Exam Browser: the configuration we hand out, and the proof we ask for.
 *
 * A browser cannot close other programs, so a test that has to be sat in a
 * locked environment needs a program that can. Safe Exam Browser is open
 * source and runs on Windows, macOS and iPad; there is no Linux build, and
 * the test page says so rather than letting somebody find out.
 *
 * Two keys are involved and they are not the same thing:
 *
 *  - The **Config Key** is a hash of the configuration itself. We generate
 *    the configuration, so we compute this key: it proves the client is
 *    running the exact settings we published.
 *  - The **Browser Exam Key** is a hash of the SEB program plus its
 *    configuration, and only the program can produce it. It is read off
 *    SEB's own configuration tool and pasted into the admin, which is also
 *    how Moodle does it. Where it is set, we check it too.
 *
 * SEB sends each as a hash of the full request URL plus the key, on every
 * request. So the check runs on every request of an attempt, not once at the
 * start: a normal browser, or a modified SEB, is refused throughout.
 */

export interface SebSettings {
  startURL: string;
  quitURL?: string;
  sendBrowserExamKey: boolean;
  allowQuit: boolean;
  hashedQuitPassword?: string;
  [key: string]: unknown;
}

/** The settings we publish for one test. */
export function sebSettings(options: {
  startUrl: string;
  quitUrl: string;
  quitPassword?: string | null;
}): SebSettings {
  return {
    startURL: options.startUrl,
    quitURL: options.quitUrl,
    sendBrowserExamKey: true,
    allowQuit: true,
    ...(options.quitPassword
      ? { hashedQuitPassword: createHash('sha256').update(options.quitPassword).digest('hex') }
      : {}),
    // The locked-down part: no other programs, no second screen, no
    // right-click, no reload, and nothing of the exam copied out.
    allowPreferencesWindow: false,
    allowSpellCheck: false,
    allowReconfiguration: false,
    allowDisplayMirroring: false,
    allowedDisplaysMaxNumber: 1,
    allowedDisplaysMaxNumberEnforced: true,
    enableAppSwitcherCheck: true,
    forceAppFolderInstall: true,
    enableBrowserWindowToolbar: false,
    enableRightMouse: false,
    enableReload: false,
    showReloadButton: false,
    enablePrintScreen: false,
    enableCopy: false,
    enableCut: false,
    enablePaste: false,
    allowAudioCapture: true,
    allowVideoCapture: true,
    URLFilterEnable: false,
    browserWindowAllowReset: false,
    showTime: true,
    showInputLanguage: true,
  };
}

/**
 * The canonical JSON a Config Key is taken from.
 *
 * SEB's rule, and it has to be followed exactly or the key will not match:
 * the dictionary is serialised with no whitespace, its keys sorted
 * case-insensitively, `originatorVersion` left out, and nested dictionaries
 * treated the same way.
 */
export function canonicalJson(value: unknown): string {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') return JSON.stringify(value);
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([key]) => key !== 'originatorVersion')
      .sort(([a], [b]) =>
        a.toLowerCase() < b.toLowerCase() ? -1 : a.toLowerCase() > b.toLowerCase() ? 1 : 0,
      );
    return `{${entries.map(([key, inner]) => `"${key}":${canonicalJson(inner)}`).join(',')}}`;
  }
  return 'null';
}

/** The Config Key of a configuration: SHA-256 of its canonical JSON. */
export function configKeyOf(settings: SebSettings): string {
  return createHash('sha256').update(canonicalJson(settings)).digest('hex');
}

/** What SEB sends: SHA-256 of the full URL followed by the key. */
export function requestHash(url: string, key: string): string {
  return createHash('sha256').update(`${url}${key}`).digest('hex');
}

export type SebVerdict =
  { ok: true } | { ok: false; reason: 'no-headers' | 'config-key' | 'browser-exam-key' };

/**
 * Check an attempt's request.
 *
 * A request with neither header is a normal browser and is refused. A wrong
 * Config Key means a changed configuration. A Browser Exam Key is checked
 * only where one has been pasted in, and any one of the pasted keys matching
 * is enough, because an exam may be sat on more than one platform and each
 * SEB build has its own.
 */
export function verifySeb(options: {
  /** The full URL exactly as the client requested it. */
  url: string;
  configKeyHash?: string | null;
  requestHash?: string | null;
  configKey: string;
  browserExamKeys?: readonly string[];
}): SebVerdict {
  const given = (options.configKeyHash ?? '').trim().toLowerCase();
  const sent = (options.requestHash ?? '').trim().toLowerCase();
  if (!given && !sent) return { ok: false, reason: 'no-headers' };

  if (given && given !== requestHash(options.url, options.configKey)) {
    return { ok: false, reason: 'config-key' };
  }

  const keys = (options.browserExamKeys ?? []).map((key) => key.trim()).filter(Boolean);
  if (keys.length) {
    if (!sent) return { ok: false, reason: 'browser-exam-key' };
    const matches = keys.some((key) => sent === requestHash(options.url, key));
    if (!matches) return { ok: false, reason: 'browser-exam-key' };
  } else if (!given) {
    // Nothing to check the request hash against, and no Config Key hash
    // either: that is not a verified client.
    return { ok: false, reason: 'config-key' };
  }

  return { ok: true };
}

const PLIST_HEADER = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">`;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function plistValue(value: unknown, indent: string): string {
  if (typeof value === 'boolean') return `${indent}<${value ? 'true' : 'false'}/>`;
  if (typeof value === 'number') {
    return Number.isInteger(value)
      ? `${indent}<integer>${value}</integer>`
      : `${indent}<real>${value}</real>`;
  }
  if (Array.isArray(value)) {
    const inner = value.map((item) => plistValue(item, `${indent}  `)).join('\n');
    return `${indent}<array>\n${inner}\n${indent}</array>`;
  }
  if (value && typeof value === 'object') {
    return plistDict(value as Record<string, unknown>, indent);
  }
  return `${indent}<string>${escapeXml(String(value ?? ''))}</string>`;
}

function plistDict(dict: Record<string, unknown>, indent: string): string {
  const lines = Object.entries(dict)
    .sort(([a], [b]) => (a.toLowerCase() < b.toLowerCase() ? -1 : 1))
    .flatMap(([key, value]) => [
      `${indent}  <key>${escapeXml(key)}</key>`,
      plistValue(value, `${indent}  `),
    ]);
  return `${indent}<dict>\n${lines.join('\n')}\n${indent}</dict>`;
}

/**
 * The `.seb` file itself.
 *
 * SEB reads an unencrypted configuration as a plain XML property list, which
 * is what this writes. It is served with SEB's own content type so that
 * clicking the link starts the program rather than showing a file.
 */
export function sebPlist(settings: SebSettings): string {
  return `${PLIST_HEADER}\n${plistDict(settings, '')}\n</plist>\n`;
}
