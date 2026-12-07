import { Section, SectionHeading } from './section';

/**
 * The heading of a page that has no hero.
 *
 * Every page needs exactly one `h1`, and a page built only from text and
 * question sections has none of its own. Rather than make an editor remember
 * to put a hero on a privacy policy, the renderer adds the document's title
 * here when no hero block is present.
 */
export function PageTitle({ title, intro }: { title: string; intro?: string | null }) {
  if (!title) return null;
  return (
    <Section spacing="tight">
      <SectionHeading heading={title} intro={intro} level={1} />
    </Section>
  );
}
