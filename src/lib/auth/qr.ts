import QRCode from 'qrcode';
import { otpauthUri, secretAsText } from './totp';

export interface Enrolment {
  /** The QR as a data URI, so the secret never travels in a URL. */
  qr: string;
  /** The same secret in groups of four, for an app that cannot scan. */
  secretText: string;
}

/** The two ways an authenticator can be given a secret. */
export async function qrFor(secret: string, account: string): Promise<Enrolment> {
  const uri = otpauthUri({ secret, account });
  return {
    qr: await QRCode.toDataURL(uri, { margin: 0, width: 400 }),
    secretText: secretAsText(secret),
  };
}
