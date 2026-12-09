// Sertifikat.
//
// A designed document, landscape, with room for marks: a partner's logo, a
// programme mark, a visible signature image. The final design is Veljko's;
// this is the neutral working template that makes the whole flow run, and it
// is written so that a new design is a new file and not a change to any code.
//
// The accent is Konfirs green by default and can be overridden per template
// through the data, so a programme can have its own colour without a second
// template.

#let data = json(bytes(sys.inputs.at("data", default: "{}")))
#let field(key, fallback: none) = data.at(key, default: fallback)
#let accent = rgb(field("accent", fallback: "#2E7D4F"))

#set document(title: "Sertifikat", author: "Konfirs d.o.o. Beograd")

#set page(
  paper: "a4",
  flipped: true,
  margin: (top: 18mm, bottom: 16mm, left: 20mm, right: 20mm),
  background: place(
    top + left,
    rect(width: 100%, height: 100%, fill: white, stroke: none),
  ),
)

#set text(font: "Outfit", size: 11pt, lang: "sr", fill: rgb("#1a1a1a"))
#set par(leading: 0.7em)

// A thin rule in the accent along the top, and a thicker one at the foot:
// enough to look deliberate, not enough to look like a template.
#place(top + left, dx: -20mm, dy: -18mm, rect(width: 297mm, height: 6mm, fill: accent))

#v(6mm)

#grid(
  columns: (1fr, auto),
  align: (left + top, right + top),
  [
    #text(size: 10pt, tracking: 0.12em, fill: rgb("#5a5a5a"))[KONFIRS AKADEMIJA]
  ],
  [
    #text(size: 9pt, fill: rgb("#5a5a5a"))[Broj #field("number", fallback: "")]
  ],
)

#v(1fr)

#align(center)[
  #text(size: 30pt, weight: "bold", tracking: 0.02em)[Sertifikat]
  #v(2mm)
  #text(size: 11pt, fill: rgb("#5a5a5a"))[dodeljuje se]
  #v(6mm)
  #text(size: 24pt, weight: "bold")[#field("holderName", fallback: "")]
  #v(5mm)
  #text(size: 11pt, fill: rgb("#5a5a5a"))[za uspešno završen program]
  #v(2mm)
  #block(width: 70%)[
    #text(size: 15pt, weight: "bold")[#field("trainingTitle", fallback: "")]
  ]
  #v(3mm)
  #text(size: 10pt, fill: rgb("#5a5a5a"))[
    #if field("hours") != none [#field("hours") časova · ]
    #if field("finishedOn") != none [#field("finishedOn")]
  ]
]

#v(1fr)

#line(length: 100%, stroke: 0.5pt + rgb("#d4d4d4"))
#v(4mm)

#grid(
  columns: (auto, 1fr, auto),
  align: (left + bottom, center + bottom, right + bottom),
  column-gutter: 10mm,
  [
    #stack(
      dir: ltr,
      spacing: 5mm,
      ..(
        if field("qr") != none {
          (
            stack(
              spacing: 1mm,
              image(field("qr"), width: 20mm),
              text(size: 7pt, fill: rgb("#5a5a5a"))[provera],
            ),
          )
        } else { () }
      )
        + (
          if field("marks") != none {
            field("marks").map(mark => image(mark, height: 14mm))
          } else { () }
        )
    )
  ],
  [
    #text(size: 8pt, fill: rgb("#5a5a5a"))[
      Verodostojnost se proverava na #field("verifyUrl", fallback: "")
    ]
  ],
  [
    #if field("signatureImage") != none [
      #image(field("signatureImage"), height: 16mm)
      #v(1mm)
    ] else [
      #v(17mm)
    ]
    #line(length: 60mm, stroke: 0.5pt + rgb("#9a9a9a"))
    #v(1mm)
    #text(size: 10pt)[#field("signatureName", fallback: "")]
    #linebreak()
    #text(size: 9pt, fill: rgb("#5a5a5a"))[#field("signatureTitle", fallback: "")]
  ],
)
