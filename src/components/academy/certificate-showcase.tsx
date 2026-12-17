import Image from 'next/image';
import { Award, BadgeCheck, QrCode } from 'lucide-react';
import { Section, SectionHeading, SectionNote } from '@/components/sections/section';

/**
 * The Sertifikat, as the reward rather than as a paragraph about one.
 *
 * The picture is `documents/goldens/sertifikat-sr-Latn.png`: the real
 * document, drawn by the code that draws the ones Veljko signs, with the
 * obviously fake signature the goldens carry. Showing a drawing of a
 * certificate instead would be showing a promise.
 */
const ICONS = [BadgeCheck, QrCode, Award] as const;

export function CertificateShowcase({
  eyebrow,
  heading,
  intro,
  points,
  note,
  anchor,
  alt,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  points: { title: string; text?: string | null }[];
  note?: string | null;
  anchor?: string | null;
  alt: string;
}) {
  return (
    <Section anchor={anchor} tone="sunken">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />
          <ul className="mt-8 flex flex-col gap-5">
            {points.map((point, index) => {
              const Icon = ICONS[index % ICONS.length] ?? BadgeCheck;
              return (
                <li key={point.title} className="flex gap-3">
                  <span className="bg-accent-soft text-accent-text flex size-9 shrink-0 items-center justify-center rounded-full">
                    <Icon aria-hidden strokeWidth={1.5} className="size-4" />
                  </span>
                  <span>
                    <span className="text-ink block font-medium">{point.title}</span>
                    {point.text ? (
                      <span className="text-ink-body mt-1 block text-sm">{point.text}</span>
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <figure className="m-0">
          <Image
            src="/media/akademija/sertifikat-primer.png"
            alt={alt}
            width={1123}
            height={794}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="border-border h-auto w-full rounded-[var(--radius-lg)] border shadow-[0_24px_48px_rgb(20_20_19_/_0.12)]"
          />
        </figure>
      </div>
      {note ? <SectionNote>{note}</SectionNote> : null}
    </Section>
  );
}
