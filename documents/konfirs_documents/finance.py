"""Konfirs Akademija financial documents for one sample purchase.

B2B buyer outside SEF: proforma -> advance invoice on payment -> final invoice after the training.
Buyers on SEF get their invoices through SEF; natural persons get fiscal receipts
from the fiscal system; payment confirmation is an email only. liro-folio renders
all three documents here.
"""
import base64
import json
import os
import subprocess
import sys
from pathlib import Path

REPO = Path(os.environ.get("LIRO_FOLIO_DIR", "../liro-folio"))
HERE = Path(__file__).parent
OUT = HERE / "out"
OUT.mkdir(exist_ok=True)

ACCOUNT = "340-0000011112222-30"  # placeholder, replace with the Akademija's real account
FOOTER = "Konfirs d.o.o. Beograd · Konfirs Akademija · MB: 22026429 · PIB: 114457216 · office@konfirs.com"
SELLER = ["Konfirs d.o.o. Beograd", "Timočka 22", "11118 Beograd-Vračar", "PIB: 114457216",
          "MB: 22026429", f"Tekući račun: {ACCOUNT}", "office@konfirs.com"]
BUYER = ["Lipa Logistika d.o.o. Novi Sad", "Bulevar oslobođenja 112", "21000 Novi Sad",
         "PIB: 112233445", "MB: 21456789"]
COURSE = "Čitanje bilansa za vlasnike"
ATTENDEES = ["Jelena Marković", "Marko Ilić"]
PRICE = 12_000_00  # in para, excluding VAT
VAT = 20

PF_NO, AV_NO, FN_NO = "KA-P-2026-000001", "KA-A-2026-000001", "KA-F-2026-000001"
PF_DATE, PAID_DATE, COURSE_DATE = "01.12.2026.", "03.12.2026.", "10.12.2026."


def rsd(para, cur=False):
    """Serbian money format: 28.800,00"""
    sign = "−" if para < 0 else ""
    whole, frac = divmod(abs(para), 100)
    s = f"{sign}{whole:,}".replace(",", ".") + f",{frac:02d}"
    return s + " RSD" if cur else s


def mod97(ref):
    """Model 97 reference (ISO 7064 MOD 97-10 as NBS uses it): control digits in front."""
    digits = "".join(c for c in ref if c.isdigit())
    return f"{98 - int(digits + '00') % 97:02d}{digits}"


def asset(path, mime="image/svg+xml"):
    return {"mime": mime, "data": base64.b64encode(Path(path).read_bytes()).decode()}


LOGO = asset(HERE.parent / "assets" / "logo-akademija.svg")
COLUMNS = json.loads((REPO / "fixtures/invoice/final.json").read_text())["document"]["columns"]
HISTORY_COLS = [
    {"key": "date", "width": 24, "numeric": True},
    {"key": "basis"},
    {"key": "method", "width": 48, "muted": True},
    {"label": "Iznos (RSD)", "align": "right", "width": 30, "numeric": True},
]

net = PRICE * len(ATTENDEES)
vat = net * VAT // 100
gross = net + vat
REF = mod97("2026000001")


def base(kind, title):
    return {
        "type": kind, "schemaVersion": "1", "locale": {"lang": "sr", "script": "Latn"},
        "issuer": {"name": "Konfirs d.o.o. Beograd", "email": "office@konfirs.com", "logo": {"asset": "logo"}},
        "options": {"pdfStandard": "a-2b"},
        "assets": {"logo": LOGO},
        "document": {"title": title, "footer": FOOTER, "columns": COLUMNS,
                     "parties": [{"label": "Prodavac", "lines": SELLER}, {"label": "Kupac", "lines": BUYER}]},
    }


def course_row(text, sub, qty, unit, unit_price, amount):
    return [{"text": text, "sub": sub}, str(qty), unit, rsd(unit_price), "/", rsd(amount), f"{VAT}%"]


# ------------------------------------------------------------------ predračun
pf = base("invoice.proforma", "Predračun")
d = pf["document"]
d["rows"] = [
    {"label": "Broj predračuna", "lines": [PF_NO], "numeric": True},
    {"key": "issueDate", "lines": [PF_DATE], "numeric": True},
    {"label": "Važi do", "lines": ["08.12.2026."], "numeric": True},
    {"key": "placeOfIssue", "lines": ["Beograd"], "numeric": True},
]
d["items"] = [course_row(f"Obuka: {COURSE}",
                         f"Konfirs Akademija · 3 časa · uživo, Beograd · {COURSE_DATE} · Polaznici: {', '.join(ATTENDEES)}",
                         len(ATTENDEES), "polaznik", PRICE, net)]
d["totals"] = [
    {"label": f"Zbir stavki, stopa {VAT}%", "value": rsd(net)},
    {"label": f"Ukupna osnovica, stopa {VAT}%", "value": rsd(net)},
    {"label": f"Ukupan PDV, stopa {VAT}%", "value": rsd(vat)},
    {"label": "Ukupan iznos predračuna", "value": rsd(gross), "style": "subtotal"},
    {"label": "Iznos za uplatu", "value": rsd(gross, True), "style": "payable"},
]
d["notes"] = [
    "Predračun nije poreska isprava.",
    "Po prijemu uplate šaljemo Vam potvrdu e-poštom i izdajemo avansnu fakturu, a mesta na obuci su potvrđena.",
    f"Pri uplati navedite model 97 i poziv na broj {REF[:2]} {REF[2:]}, kako bismo uplatu odmah povezali sa predračunom.",
]
ips = (f"K:PR|V:01|C:1|R:{ACCOUNT.replace('-', '')}|N:Konfirs d.o.o. Beograd|I:RSD{rsd(gross).replace('.', '')}|"
       f"SF:221|S:Predracun {PF_NO}|RO:97{REF}")
d["payment"] = {
    "kind": "qr", "subtitle": f"Predračun {PF_NO}",
    "rows": [
        {"key": "payee", "lines": ["Konfirs d.o.o. Beograd", "Timočka 22, Beograd"]},
        {"key": "payeeAccount", "lines": [ACCOUNT], "numeric": True},
        {"key": "amount", "lines": [rsd(gross, True)], "numeric": True},
        {"key": "paymentCode", "lines": ["221"], "numeric": True},
        {"key": "modelAndReference", "lines": [f"97 {REF}"], "numeric": True},
        {"key": "paymentPurpose", "lines": [f"Uplata po predračunu {PF_NO}"]},
        {"key": "payer", "lines": [BUYER[0], f"{BUYER[1]}, Novi Sad"]},
    ],
    "qr": {"ips": ips},
}

# ------------------------------------------------------------------ avansna faktura
av = base("invoice.advance", "Avansna faktura")
d = av["document"]
d["rows"] = [
    {"key": "invoiceNumber", "lines": [AV_NO], "numeric": True},
    {"key": "issueDate", "lines": [PAID_DATE], "numeric": True},
    {"label": "Datum prijema avansa", "lines": [PAID_DATE], "numeric": True},
    {"key": "placeOfIssue", "lines": ["Beograd"], "numeric": True},
    {"label": "Predračun", "lines": [f"{PF_NO} od {PF_DATE}"], "numeric": True},
]
d["items"] = [course_row(f"Avans za obuku: {COURSE}",
                         f"Po predračunu {PF_NO} · {len(ATTENDEES)} polaznika · obuka {COURSE_DATE}",
                         1, "usluga", net, net)]
d["totals"] = [
    {"label": f"Osnovica primljenog avansa, stopa {VAT}%", "value": rsd(net)},
    {"label": f"PDV na avans, stopa {VAT}%", "value": rsd(vat)},
    {"label": "Ukupan iznos avansa", "value": rsd(gross, True), "style": "payable"},
]
d["notes"] = [
    "Datum nastanka poreske obaveze je datum prijema avansa.",
    f"PDV je obračunat iz primljenog iznosa ({rsd(gross, True)} sa PDV).",
    "Po održanoj obuci izdajemo konačnu fakturu, u kojoj se primljeni avans odbija.",
    "Faktura je izdata u elektronskom obliku i punovažna je bez potpisa i pečata.",
]
history = {
    "key": "paymentHistory", "columns": HISTORY_COLS,
    "rows": [[PAID_DATE, f"Uplata po predračunu {PF_NO}", "Uplata na račun, izvod 231", rsd(gross)]],
}
d["payment"] = {
    "kind": "received", "subtitle": f"Avansna faktura {AV_NO}",
    "receipt": {"title": "Avans primljen", "date": PAID_DATE},
    "history": dict(history, summary=[{"label": "Ukupan iznos avansa", "value": rsd(gross)},
                                      {"key": "totalPaid", "value": rsd(-gross)}],
                    closing={"key": "remainingDue", "value": rsd(0)}),
}

# ------------------------------------------------------------------ konačna faktura
fn = base("invoice.final", "Konačna faktura")
d = fn["document"]
d["rows"] = [
    {"key": "invoiceNumber", "lines": [FN_NO], "numeric": True},
    {"key": "issueDate", "lines": [COURSE_DATE], "numeric": True},
    {"key": "supplyDate", "lines": [COURSE_DATE], "numeric": True},
    {"key": "placeOfIssue", "lines": ["Beograd"], "numeric": True},
    {"label": "Avansne fakture", "lines": [f"{AV_NO} od {PAID_DATE}"], "numeric": True},
    {"label": "Predračun", "lines": [f"{PF_NO} od {PF_DATE}"], "numeric": True},
]
d["items"] = [course_row(f"Obuka: {COURSE}",
                         f"Konfirs Akademija · 3 časa · održana {COURSE_DATE} u Beogradu · Polaznici: {', '.join(ATTENDEES)}",
                         len(ATTENDEES), "polaznik", PRICE, net)]
d["totals"] = [
    {"label": f"Zbir stavki, stopa {VAT}%", "value": rsd(net)},
    {"label": f"Ukupna osnovica, stopa {VAT}%", "value": rsd(net)},
    {"label": f"Ukupan PDV, stopa {VAT}%", "value": rsd(vat)},
    {"label": "Ukupan iznos fakture", "value": rsd(gross), "style": "subtotal"},
    {"label": "Umanjenje za avans", "style": "group"},
    {"label": f"Osnovica po avansu, stopa {VAT}%", "value": rsd(-net)},
    {"label": f"PDV po avansu, stopa {VAT}%", "value": rsd(-vat)},
    {"label": f"Ukupna osnovica umanjena za avans, stopa {VAT}%", "value": rsd(0), "style": "rule"},
    {"label": f"Ukupan PDV umanjen za avans, stopa {VAT}%", "value": rsd(0)},
    {"label": "Iznos za uplatu", "value": rsd(0, True), "style": "payable"},
]
d["notes"] = [
    "Datum nastanka poreske obaveze je datum prometa usluge.",
    f"Faktura je u celosti plaćena avansom po avansnoj fakturi {AV_NO}.",
    "Faktura je izdata u elektronskom obliku i punovažna je bez potpisa i pečata.",
]
d["payment"] = {
    "kind": "received", "subtitle": f"Konačna faktura {FN_NO}",
    "receipt": {"title": "Plaćeno", "date": PAID_DATE},
    "history": {"key": "paymentHistory", "columns": HISTORY_COLS,
                "rows": [[PAID_DATE, f"Avans po avansnoj fakturi {AV_NO}", "Uplata na račun, izvod 231", rsd(gross)]],
                "summary": [{"label": "Ukupan iznos fakture", "value": rsd(gross)},
                            {"key": "totalPaid", "value": rsd(-gross)}],
                "closing": {"key": "remainingDue", "value": rsd(0)}},
}

DOCS = {"predracun": pf, "avansna-faktura": av, "konacna-faktura": fn}


def render(name, doc):
    src = OUT / f"{name}.json"
    src.write_text(json.dumps(doc, ensure_ascii=False, indent=2))
    r = subprocess.run(["node", "packages/cli/dist/main.js", "render", str(src), "--out", str(OUT / f"{name}.pdf")],
                       cwd=REPO, capture_output=True, text=True)
    print(name, "ok" if r.returncode == 0 else r.stdout + r.stderr)


if __name__ == "__main__":
    only = sys.argv[1:]
    for name, doc in DOCS.items():
        if not only or name in only:
            render(name, doc)
