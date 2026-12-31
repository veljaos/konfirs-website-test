import type { JSONFieldServerComponent } from 'payload';
import { leadRows } from '@/lib/forms/lead-rows';

/** What the visitor answered, question by question, instead of raw JSON. */
export const LeadAnswers: JSONFieldServerComponent = ({ data }) => {
  const said = (data as { payload?: unknown } | undefined)?.payload;
  const rows = said && typeof said === 'object' ? leadRows(said as Record<string, unknown>) : [];
  if (!rows.length) return null;
  return (
    <div className="field-type">
      <div className="field-label">Odgovori</div>
      <dl style={{ margin: 0, border: '1px solid var(--theme-elevation-150)', borderRadius: 4 }}>
        {rows.map((row, at) => (
          <div
            key={`${String(at)}-${row.label}`}
            style={{
              padding: '0.6rem 0.8rem',
              borderTop: at ? '1px solid var(--theme-elevation-100)' : undefined,
            }}
          >
            <dt style={{ color: 'var(--theme-elevation-600)', fontSize: '0.85em' }}>{row.label}</dt>
            <dd style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};
