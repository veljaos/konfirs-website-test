// Potvrda o završenoj obuci.
//
// A plain, formal document: one page, no ornament, nothing that looks like a
// diploma. What makes it worth anything is the qualified signature that goes
// on it afterwards, not the drawing. So this template is quiet on purpose,
// and leaves the lower third clear for the signature a reader's PDF viewer
// will show.
//
// Everything variable arrives in `sys.inputs.data` as JSON. A field that is
// missing is left out rather than printed empty: a line reading "Broj:" with
// nothing after it looks like a mistake, because it is one.
//
// The sentence about finishing is a field rather than fixed text, because
// Serbian puts the holder's gender in the participle and we do not ask
// anybody their gender to print a certificate. The default is the bracketed
// form official documents use; Veljko can write his own.

#let data = json(bytes(sys.inputs.at("data", default: "{}")))
#let field(key, fallback: none) = data.at(key, default: fallback)

#set document(
  title: "Potvrda o završenoj obuci",
  author: "Konfirs d.o.o. Beograd",
)

#set page(
  paper: "a4",
  margin: (top: 30mm, bottom: 28mm, left: 25mm, right: 25mm),
)

#set text(font: "Outfit", size: 11pt, lang: "sr", fill: rgb("#1a1a1a"))
#set par(leading: 0.75em, justify: false)

#let label-text(body) = text(size: 8.5pt, fill: rgb("#5a5a5a"), tracking: 0.08em, upper(body))

// The letterhead: who issues this, in small type at the top.
#grid(
  columns: (1fr, auto),
  align: (left + top, right + top),
  [
    #text(size: 13pt, weight: "bold")[Konfirs d.o.o. Beograd]
    #linebreak()
    #text(size: 9pt, fill: rgb("#5a5a5a"))[
      #field("issuerAddress", fallback: "") \
      PIB #field("issuerPib", fallback: "") · MB #field("issuerMb", fallback: "")
    ]
  ],
  [
    #label-text("Broj")
    #linebreak()
    #text(size: 11pt, weight: "bold")[#field("number", fallback: "")]
  ],
)

#v(18mm)

#align(center)[
  #text(size: 20pt, weight: "bold")[Potvrda]
  #linebreak()
  #v(1mm)
  #text(size: 11pt, fill: rgb("#5a5a5a"))[o završenoj #field("kindWord", fallback: "obuci")]
]

#v(14mm)

#text(size: 11pt)[Potvrđuje se da je]

#v(3mm)
#text(size: 17pt, weight: "bold")[#field("holderName", fallback: "")]

#v(5mm)
#text(size: 11pt)[
  #field("completedPhrase", fallback: "završio(la) obuku pod nazivom")
]

#v(2mm)
#text(size: 13pt, weight: "bold")[#field("trainingTitle", fallback: "")]

#v(6mm)

#let rows = (
  if field("hours") != none { ("Trajanje", [#field("hours") časova]) },
  if field("finishedOn") != none { ("Datum završetka", [#field("finishedOn")]) },
  if field("score") != none { ("Rezultat testa", [#field("score")%]) },
).filter(row => row != none)

#if rows.len() > 0 [
  #table(
    columns: (38mm, 1fr),
    stroke: none,
    inset: (x: 0pt, y: 3pt),
    ..rows.map(row => (label-text(row.at(0)), row.at(1))).flatten()
  )
]

#if field("topics") != none and field("topics").len() > 0 [
  #v(6mm)
  #label-text("Sadržaj")
  #v(2mm)
  #for topic in field("topics") [
    · #topic \
  ]
]

#v(1fr)

#grid(
  columns: (1fr, 34mm),
  align: (left + bottom, right + bottom),
  [
    #text(size: 9pt, fill: rgb("#5a5a5a"))[
      Ova potvrda je potpisana kvalifikovanim elektronskim potpisom. \
      Verodostojnost se proverava na #field("verifyUrl", fallback: "")
    ]
    #v(8mm)
    #line(length: 62mm, stroke: 0.5pt + rgb("#9a9a9a"))
    #v(1mm)
    #text(size: 10pt)[#field("signatureName", fallback: "")]
    #linebreak()
    #text(size: 9pt, fill: rgb("#5a5a5a"))[#field("signatureTitle", fallback: "")]
  ],
  [
    #if field("qr") != none [
      #image(field("qr"), width: 28mm)
    ]
  ],
)
