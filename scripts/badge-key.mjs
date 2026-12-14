/**
 * Make the issuer's key pair, once.
 *
 * The private half goes into the server's environment as
 * AKADEMIJA_BADGE_KEY and nowhere else; the public half is published in the
 * DID document, which is how anybody checks a badge. Rotating the key means
 * making a new pair and keeping the old public half in the DID document
 * until the badges signed with it have been reissued.
 */
const multikey = await import('@digitalbazaar/ed25519-multikey');
const controller = process.argv[2] ?? 'did:web:akademija.konfirs.com';
const key = await multikey.generate({ controller });
const exported = await key.export({ publicKey: true, secretKey: true });

console.log(`# ${controller}`);
console.log(`AKADEMIJA_BADGE_KEY=${exported.secretKeyMultibase}`);
console.log(`AKADEMIJA_BADGE_PUBLIC_KEY=${exported.publicKeyMultibase}`);
console.log('');
console.log('The private half is a secret. It goes in the server environment,');
console.log('never in the repository and never in a log.');
