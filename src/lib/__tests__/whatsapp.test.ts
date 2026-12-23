import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { confirmationEmail } from '../email/templates';
import { isWhatsAppLink, whatsAppLink } from '../whatsapp';

const LINK = 'https://wa.me/message/PRIMER';
const mail = (whatsapp?: string | null) =>
  confirmationEmail({ kind: 'contact', name: 'Ana', rows: [], fileNames: [], whatsapp });

describe('the WhatsApp link', () => {
  it('is a wa.me address over https and nothing else', () => {
    expect(isWhatsAppLink(LINK)).toBe(true);
    for (const wrong of ['', null, 'wa.me/x', 'http://wa.me/x', 'https://wa.me.zlo.rs/x']) {
      expect(isWhatsAppLink(wrong)).toBe(false);
    }
    expect(whatsAppLink('javascript:alert(1)')).toBeNull();
    expect(whatsAppLink('https://wa.me/x"><script>')).toBeNull();
  });

  it('is not mentioned in a confirmation while there is none', () => {
    for (const none of [undefined, null]) {
      const { html, text } = mail(none);
      expect(html + text).not.toContain('WhatsApp');
    }
  });

  it('is one line in the confirmation when there is one', () => {
    const { html, text } = mail(LINK);
    expect(html).toContain(`href="${LINK}"`);
    expect(html.match(/WhatsApp/g)).toHaveLength(1);
    expect(text).toContain('Ako Vam je lakše, pišite nam na WhatsApp.');
  });

  it('is never written down in the repository with a number in it', () => {
    const root = path.resolve(__dirname, '../../..');
    let found = '';
    try {
      found = execFileSync('git', ['grep', '-nIE', 'wa\\.me/[+]?[0-9]', '--', '.'], {
        cwd: root,
        encoding: 'utf8',
      });
    } catch {
      // git grep answers 1 when it finds nothing.
    }
    expect(found).toBe('');
  });
});
