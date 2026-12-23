import { RichText } from '@payloadcms/richtext-lexical/react';
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical';
import type { JSXConvertersFunction } from '@payloadcms/richtext-lexical/react';
import { cn } from '@/lib/cn';
import { headingId, nodeText } from '@/lib/blog/toc';
import { publicRichText } from '@/lib/blocks/placeholders';
import { linkChecker } from '@/lib/links/exists';
import { previewing } from '@/lib/payload/queries';
import { requestContext } from '@/lib/request-context';

/**
 * Body text from Payload, with one addition the default renderer does not
 * make: every h2 and h3 gets an id, so the table of contents can link to it
 * and so a reader can send someone a link to one section.
 *
 * The ids are assigned by a counter that lives for one render. Both this
 * component and `tableOfContents` walk the document in order and both ask
 * `headingId`, so the nth heading gets the same id in the list and in the
 * body even when two headings read the same.
 */
export async function Prose({
  content: stored,
  className,
  anchors = true,
}: {
  content: SerializedEditorState | null | undefined;
  className?: string;
  /** Off for a short excerpt, where ids would collide with the page's own. */
  anchors?: boolean;
}) {
  // Here and not at each caller: every article, answer and lesson is drawn by
  // this component, so a paragraph nobody has written yet is left out once.
  const content = publicRichText(stored, await previewing());
  if (!content) return null;

  const seen = new Map<string, number>();
  const { site, locale } = await requestContext();
  const live = await linkChecker(site, locale);

  const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
    ...defaultConverters,
    /**
     * A node type no converter covers. Without this the renderer writes the
     * English words "unknown node" into the page, which a reader would see.
     * We keep whatever text the node carries and drop the rest, and say so in
     * the server log so the missing converter gets written.
     */
    unknown: ({ node }) => {
      const type = (node as { type?: unknown }).type;
      console.warn(
        `Prose: no converter for a "${String(type)}" node; its text was kept and the node dropped.`,
      );
      const text = nodeText(node).trim();
      return text ? <>{text}</> : null;
    },
    /**
     * A link in a sentence, when the page it names is not there.
     *
     * Round 8's rule: the words stay and the link goes. Inside a paragraph
     * that is exactly right, because the sentence still reads and nobody is
     * sent to a 404. A page that is a draft today is published tomorrow and
     * the link comes back on its own.
     */
    link: (args) => {
      const { node, nodesToJSX } = args;
      const children = nodesToJSX({ nodes: node.children });
      const fields = (node as { fields?: { linkType?: string; url?: string } }).fields;
      const url = fields?.linkType === 'custom' ? (fields.url ?? '') : '';
      if (url && live(url) === null) return <>{children}</>;

      const drawn = defaultConverters.link;
      return typeof drawn === 'function' ? drawn(args) : children;
    },
    heading: ({ node, nodesToJSX }) => {
      const children = nodesToJSX({ nodes: node.children });
      const tag = node.tag === 'h1' ? 'h2' : node.tag;
      const Tag = tag as 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
      if (!anchors || (tag !== 'h2' && tag !== 'h3')) return <Tag>{children}</Tag>;
      const text = nodeText(node.children).trim();
      if (!text) return <Tag>{children}</Tag>;
      return (
        <Tag id={headingId(text, seen)} className="scroll-mt-28">
          {children}
        </Tag>
      );
    },
  });

  return (
    <div className={cn('prose-konfirs', className)}>
      <RichText data={content} converters={converters} disableContainer />
    </div>
  );
}
