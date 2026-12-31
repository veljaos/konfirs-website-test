import { createHash, randomBytes } from 'node:crypto';
import type { DocumentLanguage } from '../documents/worker';

/**
 * Open Badges 3.0: a certificate a machine can check.
 *
 * It is a W3C Verifiable Credential, so what the learner downloads can be
 * handed to LinkedIn, to another school, or to an employer's own checker,
 * and verified without asking us anything. The PDF is for people; this is
 * for everything else.
 *
 * The recipient's name is in the clear, because it is on the certificate
 * anyway. Their e-mail address is not: it is hashed with a salt of its own,
 * so a holder can prove the badge is theirs while a list of badges is not a
 * list of addresses.
 */

export const OB_CONTEXT = 'https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json';
export const VC_CONTEXT = 'https://www.w3.org/ns/credentials/v2';

export interface BadgeInput {
  /** `https://akademija.konfirs.com` */
  origin: string;
  number: string;
  holderName: string;
  holderEmail: string;
  courseTitle: string;
  courseSlug: string;
  courseDescription: string;
  /** What the training teaches, one sentence each. */
  objectives?: string[];
  /** The day the training was finished, as a calendar day. */
  completedOn: string;
  /** Where in the status list this badge's bit lives. */
  statusIndex: number;
  statusList?: string;
  badgeImage?: string | null;
  issuerName?: string;
  issuerEmail?: string;
  lang?: DocumentLanguage;
}

/** `sha256$<hex>` of the address and a salt, as the specification has it. */
export function hashedIdentity(
  email: string,
  salt = randomBytes(16).toString('hex'),
): { identityHash: string; salt: string } {
  return {
    identityHash: `sha256$${createHash('sha256')
      .update(`${email.trim().toLowerCase()}${salt}`)
      .digest('hex')}`,
    salt,
  };
}

export function issuerDid(origin: string): string {
  const host = new URL(origin).host;
  return `did:web:${host}`;
}

/** The credential, before it is signed. */
export function buildCredential(input: BadgeInput, salt?: string): Record<string, unknown> {
  const did = issuerDid(input.origin);
  const identity = hashedIdentity(input.holderEmail, salt);
  const list = input.statusList ?? '1';

  return {
    '@context': [VC_CONTEXT, OB_CONTEXT],
    id: `${input.origin}/provera/${input.number}`,
    type: ['VerifiableCredential', 'OpenBadgeCredential'],
    name: input.courseTitle,
    issuer: {
      id: did,
      type: ['Profile'],
      name: input.issuerName ?? 'Konfirs Akademija',
      url: input.origin,
      email: input.issuerEmail ?? 'office@konfirs.com',
    },
    validFrom: `${input.completedOn}T00:00:00Z`,
    credentialSubject: {
      type: ['AchievementSubject'],
      identifier: [
        {
          type: 'IdentityObject',
          identityType: 'name',
          hashed: false,
          identityHash: input.holderName,
        },
        {
          type: 'IdentityObject',
          identityType: 'emailAddress',
          hashed: true,
          identityHash: identity.identityHash,
          salt: identity.salt,
        },
      ],
      achievement: {
        id: `${input.origin}/obuke/${input.courseSlug}`,
        type: ['Achievement'],
        achievementType: 'Course',
        name: input.courseTitle,
        description: input.courseDescription,
        criteria: {
          narrative: [
            'Polaznik je završio obuku Konfirs Akademije.',
            ...(input.objectives?.length
              ? ['Posle obuke ume da:', ...input.objectives.map((one) => `- ${one}`)]
              : []),
          ].join('\n'),
        },
        ...(input.badgeImage ? { image: { id: input.badgeImage, type: 'Image' } } : {}),
      },
    },
    credentialStatus: {
      id: `${input.origin}/status/${list}#${String(input.statusIndex)}`,
      type: 'BitstringStatusListEntry',
      statusPurpose: 'revocation',
      statusListIndex: String(input.statusIndex),
      statusListCredential: `${input.origin}/status/${list}`,
    },
  };
}

/** The DID document the issuer is resolved through. */
export function didDocument(origin: string, publicKeyMultibase: string): Record<string, unknown> {
  const did = issuerDid(origin);
  const method = `${did}#key-1`;
  return {
    '@context': ['https://www.w3.org/ns/did/v1', 'https://w3id.org/security/multikey/v1'],
    id: did,
    verificationMethod: [
      {
        id: method,
        type: 'Multikey',
        controller: did,
        publicKeyMultibase,
      },
    ],
    assertionMethod: [method],
    authentication: [method],
  };
}
