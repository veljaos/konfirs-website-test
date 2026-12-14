"""Certificate numbers that cannot be guessed, enumerated or forged.

ID = Crockford Base32 of the first 75 bits of HMAC-SHA256(secret key, the
certificate's own data), plus one Luhn mod 32 check character. Without the key
nobody can produce a number that matches a certificate's data; the number says
nothing about how many certificates exist; a mistyped character is caught
before the database is asked.
"""
import hashlib
import hmac

ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"  # Crockford: no I, L, O, U


def luhn32(body: str) -> str:
    factor, total = 2, 0
    for ch in reversed(body):
        addend = factor * ALPHABET.index(ch)
        factor = 1 if factor == 2 else 2
        total += addend // 32 + addend % 32
    return ALPHABET[(32 - total % 32) % 32]


def certificate_id(key: bytes, *fields: str, prefix: str = "KA") -> str:
    digest = hmac.new(key, "|".join(fields).encode(), hashlib.sha256).digest()
    bits = int.from_bytes(digest[:10], "big") >> 5  # 75 bits
    body = "".join(ALPHABET[(bits >> (5 * i)) & 31] for i in reversed(range(15)))
    full = body + luhn32(body)
    return prefix + "-" + "-".join(full[i:i + 4] for i in range(0, 16, 4))


def is_well_formed(cid: str) -> bool:
    body = cid.split("-", 1)[1].replace("-", "")
    return len(body) == 16 and all(c in ALPHABET for c in body) and luhn32(body[:-1]) == body[-1]


if __name__ == "__main__":
    demo_key = b"demo-key-not-for-production"
    a = certificate_id(demo_key, "S", "Jelena Marković", "Čitanje bilansa za vlasnike", "2026-12-10")
    b = certificate_id(demo_key, "P", "Veljko Stanojević", "Čitanje bilansa za vlasnike", "2026-12-10")
    print(a, is_well_formed(a)); print(b, is_well_formed(b))
    typo = a[:-2] + ("0" if a[-2] != "0" else "1") + a[-1]
    print(typo, is_well_formed(typo))
