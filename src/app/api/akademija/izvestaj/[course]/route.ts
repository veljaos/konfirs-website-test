import { isEditor } from '@/lib/access';
import { reportCsv, trainingReport } from '@/lib/academy/report';
import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';

export const dynamic = 'force-dynamic';

/** The report of one training for a spreadsheet. Staff only. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ course: string }> },
): Promise<Response> {
  const viewer = await currentViewer();
  if (!isEditor(viewer)) return new Response(null, { status: 404 });
  const id = Number((await params).course);
  const report = Number.isInteger(id) ? await trainingReport(await payloadClient(), id) : null;
  if (!report) return new Response(null, { status: 404 });
  return new Response(reportCsv(report), {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="obuka-${String(id)}.csv"`,
      'cache-control': 'private, no-store',
    },
  });
}
