// Predračun, as a PDF.
//
// The same document the page shows, in a file that can be attached to an
// e-mail or filed with the bank statement. It is rendered by Typst rather
// than printed by a browser so that Serbian letters are the letters that
// were typed, the fonts travel inside the file, and nothing depends on a
// browser's print dialogue.
//
// Everything variable arrives in `sys.inputs.data` as JSON, and the IPS code
// arrives beside this file as `qr.svg`. A field that is missing is left out
// rather than printed empty.

#let data = json(bytes(sys.inputs.at("data", default: "{}")))
#let field(key, fallback: none) = data.at(key, default: fallback)
#let lines(key) = field(key, fallback: ())

#set document(title: "Predračun " + field("number", fallback: ""), author: field("payeeName", fallback: ""))
#set page(paper: "a4", margin: (top: 22mm, bottom: 20mm, left: 20mm, right: 20mm))
#set text(font: "Outfit", size: 10pt, lang: "sr", fill: rgb("#1a1a1a"))
#set par(leading: 0.7em)

#let muted(body) = text(fill: rgb("#5a5a5a"), body)
#let label-text(body) = text(size: 8pt, fill: rgb("#5a5a5a"), tracking: 0.08em, upper(body))

#grid(
  columns: (1fr, auto),
  align: (left + top, right + top),
  [
    #text(size: 18pt, weight: "bold")[Predračun #field("number", fallback: "")]
    #linebreak()
    #muted(field("notAnInvoice", fallback: ""))
  ],
  [
    #muted[#field("issuedLabel", fallback: "Izdat") #field("issuedAt", fallback: "")]
    #linebreak()
    #muted[#field("validLabel", fallback: "Plativo do") #field("validUntil", fallback: "")]
  ],
)

#v(8mm)

#grid(
  columns: (1fr, 1fr),
  gutter: 10mm,
  [
    #label-text(field("payeeLabel", fallback: "Prodavac"))
    #v(2mm)
    #for line in lines("payee") [#line \ ]
  ],
  [
    #label-text(field("buyerLabel", fallback: "Kupac"))
    #v(2mm)
    #for line in lines("buyer") [#line \ ]
  ],
)

#v(8mm)
#line(length: 100%, stroke: 0.5pt + rgb("#d4d4d4"))
#v(3mm)

#grid(
  columns: (1fr, auto),
  align: (left, right),
  label-text(field("descriptionLabel", fallback: "Opis")),
  label-text(field("amountLabel", fallback: "Iznos")),
)
#v(2mm)

#for row in lines("rows") [
  #grid(
    columns: (1fr, auto),
    align: (left, right + bottom),
    [
      #row.at("title", default: "")
      #if row.at("note", default: "") != "" [#linebreak() #text(size: 9pt, fill: rgb("#5a5a5a"))[#row.note]]
    ],
    text(weight: if row.at("strong", default: false) { "bold" } else { "regular" })[#row.at("amount", default: "")],
  )
  #v(2mm)
  #line(length: 100%, stroke: 0.3pt + rgb("#e5e5e5"))
  #v(2mm)
]

#v(6mm)

#grid(
  columns: (1fr, auto),
  gutter: 8mm,
  [
    #label-text(field("howToPayLabel", fallback: "Kako da platite"))
    #v(3mm)
    #for pair in lines("payment") [
      #grid(columns: (32mm, 1fr), muted(pair.at("label", default: "")), pair.at("value", default: ""))
      #v(1.5mm)
    ]
  ],
  [
    #if field("hasQr", fallback: false) [
      #image("qr.svg", width: 34mm)
      #v(1mm)
      #align(center)[#text(size: 7.5pt, fill: rgb("#5a5a5a"))[NBS IPS QR]]
    ]
  ],
)

#v(6mm)
#if field("qrNote", fallback: "") != "" [#muted(text(size: 9pt)[#field("qrNote")])]

#v(10mm)
#line(length: 100%, stroke: 0.5pt + rgb("#d4d4d4"))
#v(3mm)
#grid(
  columns: (1fr, auto),
  align: (left, right),
  text(size: 9pt)[#field("signatory", fallback: "")],
  text(size: 9pt, fill: rgb("#5a5a5a"))[#field("contact", fallback: "")],
)
