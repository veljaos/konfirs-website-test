import { configuredProviderName } from '@/lib/academy/payments/provider';
import { signMock } from '@/lib/academy/payments/mock';

/**
 * The bank's 3-D Secure page, while there is no bank.
 *
 * It exists only when the mock provider is configured, and it is a real page
 * with two buttons: pay, or cancel. Pressing one posts the signed callback
 * exactly as a gateway would, then sends the holder back to the return
 * address. That is what lets the whole card flow — checkout, 3-D Secure,
 * callback, confirmation, refund — be built and tested before a bank says
 * yes to anything.
 */
export async function GET(request: Request): Promise<Response> {
  if (configuredProviderName() !== 'mock') return new Response('Not found', { status: 404 });

  const url = new URL(request.url);
  const reference = url.searchParams.get('ref') ?? '';
  const order = url.searchParams.get('order') ?? '';
  const amount = url.searchParams.get('amount') ?? '0';
  const back = url.searchParams.get('vrati') ?? '/';

  const page = `<!doctype html>
<html lang="sr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Potvrda plaćanja</title>
<style>
 body{font-family:system-ui,sans-serif;margin:0;display:grid;place-items:center;min-height:100vh;background:#f5f5f4}
 .card{background:#fff;padding:2rem;border-radius:12px;max-width:26rem;width:100%;box-shadow:0 1px 3px rgba(0,0,0,.1)}
 h1{font-size:1.1rem;margin:0 0 .5rem}
 p{color:#555;margin:.25rem 0 1.25rem}
 button{font:inherit;padding:.65rem 1.1rem;border-radius:8px;border:1px solid #d6d3d1;background:#fff;cursor:pointer}
 button.pay{background:#2E7D4F;border-color:#2E7D4F;color:#fff}
 .row{display:flex;gap:.75rem}
</style></head>
<body><div class="card">
<h1>Lažna 3-D Secure strana</h1>
<p>Ovo nije banka. Stoji ovde dok se ne uključi pravi davalac usluge. Iznos: ${escapeHtml(amount)} RSD.</p>
<div class="row">
 <button class="pay" data-status="captured">Platite</button>
 <button data-status="cancelled">Odustanite</button>
</div>
<p id="say" role="status"></p>
</div>
<script>
 const data = ${JSON.stringify({ reference, orderId: order, amount: Number(amount) })};
 const back = ${JSON.stringify(back)};
 for (const button of document.querySelectorAll('button')) {
   button.addEventListener('click', async () => {
     const status = button.dataset.status;
     document.getElementById('say').textContent = 'Šalje se...';
     await fetch('/api/akademija/placanje/callback', {
       method: 'POST',
       headers: { 'content-type': 'application/json', 'x-mock-signature': status === 'captured' ? ${JSON.stringify(signMock(JSON.stringify({ reference, orderId: order, status: 'captured', amount: Number(amount) })))} : ${JSON.stringify(signMock(JSON.stringify({ reference, orderId: order, status: 'cancelled', amount: Number(amount) })))} },
       body: JSON.stringify({ ...data, status }),
     }).catch(() => undefined);
     const url = new URL(back, location.origin);
     url.searchParams.set('ref', data.reference);
     url.searchParams.set('order', data.orderId);
     url.searchParams.set('amount', String(data.amount));
     url.searchParams.set('status', status);
     location.assign(url.toString());
   });
 }
</script>
</body></html>`;

  return new Response(page, {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  });
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"]/g, (character) =>
    character === '&'
      ? '&amp;'
      : character === '<'
        ? '&lt;'
        : character === '>'
          ? '&gt;'
          : '&quot;',
  );
}
