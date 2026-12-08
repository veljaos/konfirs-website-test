# certs

Public certificates that a server we call does not send itself. Nothing
here is secret: these are the same files any browser already trusts, kept
in the repository only because Node, unlike a browser, will not go and
fetch a missing one.

## apr-intermediate.pem

`openapi.apr.gov.rs` serves its leaf certificate and nothing else. A
browser repairs that by following the certificate's `Authority Information
Access` link; Node and curl do not, so a plain `fetch` of the APR open data
fails with `unable to get local issuer certificate`.

This is the missing link in the chain:

    C = AE, O = SSL2BUY EMEA LLC,
    CN = SSL2BUY EMEA RSA Domain Validation Secure Server CA
    issued by Sectigo Public Server Authentication Root R46
    valid 31 July 2024 to 30 July 2034

`scripts/apr/import.ts` adds it to Node's own list of roots for that one
request. When APR fixes its chain, or when the certificate is replaced,
delete this file: the importer works without it as soon as the server
sends a complete chain, and says so plainly if it does not.
