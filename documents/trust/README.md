# Trust roots

A signature that is intact but not trusted is refused. These are the roots a
Konfirs Akademija document is checked against, taken from the people who
publish them and never from a signed file.

Checking a fingerprint before trusting a root is the whole point, so every
one is written down here. `konfirs_documents/signing.py` loads this folder
and refuses anything that does not chain to it.

## Roots

| File                            | What it is                                                                                                                                      | Where it came from                                                                                          | SHA-256                                                            |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `eid-rs-ca-root.crt`            | **EID RS CA Root**, above `EID RS Sign`, which issues the qualified certificate used in the eUprava cloud                                       | `https://cloud.eid.gov.rs/ca/EID-RS-ROOT-CA.crt`, from the Office for IT and eGovernment's certificate page | `3F1E567AD669BFCB855A8650BFF249BFC66E86FC5C8B863875FC96AF4A0E654B` |
| `posta-srbije-ca-root.crt`      | **Pošta Srbije CA Root** (2019), above `Pošta Srbije CA 1`, which issued the time stamping certificate until December 2026                      | `http://repository.ca.posta.rs/ca-sertifikati/PostaSrbijeCARoot.der`                                        | `22A8F899545A367D5983FC48A5D58477B0FC112CA802F27D41C6B90DAEFABAB7` |
| `posta-srbije-ca-root-2026.crt` | **Pošta Srbije CA Root 2026**, above `Pošta Srbije CA 2`. eUprava's time stamping authority moved to this chain between 14 and 18 December 2026 | `https://www.ca.posta.rs/ca-sertifikati/PostaSrbijeCARoot2026.der`, from the official certificate page      | `54EB0C2C8752028F57F7D507EE86C8664674E45640EB417F3DEB3A2EE23EBDE0` |
| `mup-root-ca-4.crt`             | **MUP Root CA 4**, above `MUP Gradjani CA 4`, which issues the certificate on a Serbian identity card                                           | `http://crl.mup.gov.rs/MUPRootCA4.crt`, linked from the Ministry of the Interior's certification authority  | `6DCA4AB9CABD18E5CB0023054316ABF78C99B531B2E3AA103109AFB9DFA836D4` |

The 2019 Pošta root is kept beside the 2026 one, because signatures made
before the change still chain to it and a document is judged as it was when
it was signed.

The MUP root's published SHA-1 thumbprint is
`0F:5E:03:37:A9:90:9A:39:F4:6E:DA:6B:E8:7D:9C:CD:38:28:60:BF`, and the
downloaded file matches it. The Pošta 2026 root's SHA-256 matches the copy
eUprava embedded in the validation data of the test signature.

## Issuing authorities

These sign nothing by themselves. They are kept here so that a document
still validates when the chain inside it is incomplete, which is the usual
case: a signing tool embeds the signer's certificate and leaves the rest to
whoever is checking.

| File                    | What it is                                                                                    | Where it came from                                                                                                         | SHA-256                                                            |
| ----------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `eid-rs-sign.crt`       | **EID RS Sign**, under the eID root                                                           | `https://cloud.eid.gov.rs/ca/EID-RS-SIGN.crt`                                                                              | `FA15C37A0CEF9D9FFD4C558CDAF8625BCF21EA3183760CDC82879E3B9D1D8C7F` |
| `posta-srbije-ca-2.crt` | **Pošta Srbije CA 2**, under the 2026 Pošta root; issues `RS-GOV TSA-1`                       | `https://www.ca.posta.rs/ca-sertifikati/PostaSrbijeCA2.der`                                                                | `9138F1CF70B0A19A3A55734BC8725A01F8711A1A1850F1CA2F66893D7C622851` |
| `mup-gradjani-ca-4.crt` | **MUP Gradjani CA 4**, under the MUP root; issues the citizen certificate on an identity card | `http://crl.mup.gov.rs/MUPGradjaniCA4.crt` (published SHA-1 `F6:AB:70:E4:35:CA:B7:ED:76:5A:3A:D6:1C:A1:52:A7:EB:EA:5D:02`) | `0E3EFEB4F77F95118D2A2D5870709C924647BBDB801CAFDBE727D3F4DC354566` |

## Adding one

A certificate uploaded in Admin → Podešavanja → Akademija lands beside these
and is logged in the change log. A public CA certificate is fine to commit;
nothing private ever belongs in this folder.
