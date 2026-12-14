/**
 * The Data Integrity packages ship no types.
 *
 * What is declared here is only what this application calls, so a change in
 * their shape shows up as a type error rather than as a runtime surprise.
 */
declare module '@digitalbazaar/data-integrity' {
  export class DataIntegrityProof {
    constructor(options: { signer: unknown; cryptosuite: unknown });
  }
}

declare module '@digitalbazaar/eddsa-rdfc-2022-cryptosuite' {
  export const cryptosuite: unknown;
}

declare module '@digitalbazaar/ed25519-multikey' {
  interface Multikey {
    publicKeyMultibase: string;
    signer: () => unknown;
    export: (options: {
      publicKey?: boolean;
      secretKey?: boolean;
    }) => Promise<{ publicKeyMultibase: string; secretKeyMultibase: string }>;
  }
  export function generate(options: { controller?: string }): Promise<Multikey>;
  export function from(key: Record<string, unknown>): Promise<Multikey>;
}

declare module 'jsonld-signatures' {
  const signatures: {
    sign: (document: unknown, options: unknown) => Promise<unknown>;
    purposes: { AssertionProofPurpose: new () => unknown };
  };
  export default signatures;
}
