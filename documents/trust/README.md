# Trust roots

A signature that is intact but not trusted is refused. These are the two roots
a Konfirs Akademija document is checked against, taken from the people who
publish them.

| File                       | What it is                                                                                                              | Where it came from                                                                                                                                                      | SHA-256 of the certificate                                         |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `eid-rs-ca-root.crt`       | **EID RS CA Root**, the root above `EID RS Sign`, which issues Veljko's qualified certificate                           | `https://cloud.eid.gov.rs/ca/EID-RS-ROOT-CA.crt`, linked from the Office for IT and eGovernment's certificate page `https://cloud.eid.gov.rs/ca/sertifikati_ca_servera` | `3F1E567AD669BFCB855A8650BFF249BFC66E86FC5C8B863875FC96AF4A0E654B` |
| `posta-srbije-ca-root.crt` | **Pošta Srbije CA Root**, the root above `Pošta Srbije CA 1`, which issues the `RS-GOV TSA-2` time stamping certificate | `http://repository.ca.posta.rs/ca-sertifikati/PostaSrbijeCARoot.der`, the address in the authority information access of `Pošta Srbije CA 1`                            | `22A8F899545A367D5983FC48A5D58477B0FC112CA802F27D41C6B90DAEFABAB7` |

Checking a fingerprint before trusting a root is the whole point, so both are
written down here. `konfirs_documents/signing.py` loads this folder and
refuses anything that does not chain to it.

`eid-rs-sign.crt` is the issuing CA under the eID root, from the same page
(`https://cloud.eid.gov.rs/ca/EID-RS-SIGN.crt`, SHA-256
`FA15C37A0CEF9D9FFD4C558CDAF8625BCF21EA3183760CDC82879E3B9D1D8C7F`). It is
kept here because the chain inside the sample did not carry it, and a document
that cannot be chained is refused. It is not a trust root: it signs nothing by
itself, and it is only offered to the validator as a link.
