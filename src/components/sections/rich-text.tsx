import { RichText } from '@payloadcms/richtext-lexical/react';
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical';
import { Section } from './section';
import { cn } from '@/lib/cn';

export interface RichTextSectionProps {
  variant?: 'default' | 'narrow' | 'callout' | null;
  heading?: string | null;
  content: SerializedEditorState;
  anchor?: string | null;
}

export function RichTextSection({
  variant = 'default',
  heading,
  content,
  anchor,
}: RichTextSectionProps) {
  return (
    <Section anchor={anchor}>
      <div
        className={cn(
          variant === 'narrow' && 'mx-auto',
          variant === 'callout' &&
            'rounded-[var(--radius-lg)] border border-border bg-bg-raised p-6 md:p-8',
        )}
      >
        {heading ? <h2 className="mb-6 text-2xl md:text-3xl">{heading}</h2> : null}
        <div className="prose-konfirs">
          <RichText data={content} />
        </div>
      </div>
    </Section>
  );
}
