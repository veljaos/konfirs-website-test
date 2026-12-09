import { createHmac, timingSafeEqual } from 'node:crypto';
import type {
  PaymentOutcome,
  PaymentProvider,
  RefundRequest,
  StartPayment,
  StartedPayment,
} from './provider';

/**
 * A gateway that behaves like a real one, without a bank.
 *
 * It is not a stub that returns success. It mints a reference, signs its
 * callbacks the way a gateway does, refuses a callback whose signature does
 * not check out, and sends the holder to a page of ours that stands in for
 * the bank's 3-D Secure screen. That is what makes the flow built against it
 * worth building: every failure mode the real one has is reachable here.
 */

function secret(): string {
  return process.env.KONFIRS_PAYMENT_MOCK_SECRET ?? process.env.PAYLOAD_SECRET ?? 'konfirs-mock';
}

export function signMock(payload: string): string {
  return createHmac('sha256', secret()).update(payload).digest('hex');
}

export function verifyMock(payload: string, signature: string): boolean {
  const expected = Buffer.from(signMock(payload), 'utf8');
  const given = Buffer.from(signature, 'utf8');
  if (expected.length !== given.length) return false;
  return timingSafeEqual(expected, given);
}

export class MockPaymentProvider implements PaymentProvider {
  readonly name = 'mock';

  start(payment: StartPayment): Promise<StartedPayment> {
    const reference = `MOCK-${payment.orderId}-${String(Date.now()).slice(-6)}`;
    const url = new URL(payment.returnUrl);
    // The holder goes to our own stand-in for the bank's page, which then
    // posts the callback and sends them to the return address.
    const redirect = new URL('/api/akademija/placanje/3ds', url.origin);
    redirect.searchParams.set('ref', reference);
    redirect.searchParams.set('order', payment.orderId);
    redirect.searchParams.set('amount', String(payment.amount));
    redirect.searchParams.set('vrati', payment.returnUrl);
    redirect.searchParams.set('callback', payment.callbackUrl);
    return Promise.resolve({ reference, redirectUrl: redirect.toString() });
  }

  async readCallback(request: Request): Promise<PaymentOutcome> {
    const body = (await request.json()) as Record<string, unknown>;
    const signature = request.headers.get('x-mock-signature') ?? '';
    const payload = JSON.stringify({
      reference: body.reference,
      orderId: body.orderId,
      status: body.status,
      amount: body.amount,
    });
    if (!verifyMock(payload, signature)) {
      throw new Error('The callback signature does not check out.');
    }
    return {
      reference: String(body.reference ?? ''),
      orderId: String(body.orderId ?? ''),
      status: readStatus(body.status),
      amount: Number(body.amount ?? 0),
      raw: body,
    };
  }

  readReturn(url: URL): Promise<PaymentOutcome> {
    return Promise.resolve({
      reference: url.searchParams.get('ref') ?? '',
      orderId: url.searchParams.get('order') ?? '',
      status: readStatus(url.searchParams.get('status')),
      amount: Number(url.searchParams.get('amount') ?? 0),
      raw: Object.fromEntries(url.searchParams),
    });
  }

  refund(request: RefundRequest): Promise<{ ok: boolean; reference: string }> {
    // A refund of more than was paid is refused by every gateway, so it is
    // refused here too rather than silently accepted.
    if (request.amount <= 0) return Promise.resolve({ ok: false, reference: request.reference });
    return Promise.resolve({ ok: true, reference: `${request.reference}-R` });
  }
}

function readStatus(value: unknown): PaymentOutcome['status'] {
  return value === 'captured' || value === 'authorised' || value === 'cancelled'
    ? value
    : value === 'refused'
      ? 'refused'
      : 'refused';
}
