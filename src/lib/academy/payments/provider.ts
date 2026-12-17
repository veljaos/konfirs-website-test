/**
 * Card payment, behind an interface.
 *
 * Veljko is still agreeing electronic payment with his bank, so the provider
 * is not known. What is known is the shape of every Serbian card gateway:
 * you start a payment, the holder is sent to the bank for 3-D Secure, they
 * come back to a return address, and the gateway also calls a callback of its
 * own which is the one that counts. Refunds go the other way.
 *
 * So the interface is that shape and nothing more, the mock implements it for
 * the tests and for the whole flow to be built against, and plugging in the
 * real provider is one file and its keys in the server `.env`.
 *
 * Stripe is deliberately absent: it does not accept Serbian companies.
 */

export interface StartPayment {
  /** Our own order id, which comes back in the callback. */
  orderId: string;
  /** Dinars, with VAT, as the holder will see it. */
  amount: number;
  currency: 'RSD';
  /** What the holder reads on the bank's page. */
  description: string;
  /** Where the holder lands after 3-D Secure. */
  returnUrl: string;
  /** Where the gateway calls us, server to server. */
  callbackUrl: string;
  buyer: { name: string; email: string };
}

export interface StartedPayment {
  /** The gateway's own id for this payment. */
  reference: string;
  /** Where to send the holder. */
  redirectUrl: string;
}

/** What a callback or a return says, once the adapter has read it. */
export interface PaymentOutcome {
  reference: string;
  orderId: string;
  status: 'authorised' | 'captured' | 'refused' | 'cancelled';
  amount: number;
  /** The gateway's own words, kept for the order's history. */
  raw: Record<string, unknown>;
}

export interface RefundRequest {
  reference: string;
  amount: number;
  reason?: string;
}

export interface PaymentProvider {
  /** The name written on the order, so a payment can be traced to a gateway. */
  readonly name: string;
  start(payment: StartPayment): Promise<StartedPayment>;
  /**
   * Read a callback the gateway sent us. It must verify whatever the gateway
   * signs its callbacks with and refuse one that does not check out, because
   * this is the message that grants access.
   */
  readCallback(request: Request): Promise<PaymentOutcome>;
  /** Read the query string the holder came back with. Never grants access. */
  readReturn(url: URL): Promise<PaymentOutcome>;
  refund(request: RefundRequest): Promise<{ ok: boolean; reference: string }>;
}

/**
 * Which provider is configured, if any.
 *
 * `KONFIRS_PAYMENT_PROVIDER=mock` turns the mock on, which is what the tests
 * and the end-to-end run use. Anything else names a real adapter, and until
 * one exists the answer is null and the card option is not drawn.
 */
export function configuredProviderName(): string | null {
  const name = (process.env.KONFIRS_PAYMENT_PROVIDER ?? '').trim();
  return name ? name : null;
}

export function cardAvailable(): boolean {
  return configuredProviderName() !== null;
}

/**
 * The sum the holder was asked for, in dinars with VAT.
 *
 * The order already holds it: `amount` is what the buyer owes, which is what
 * the predračun asked for and what a payment is matched against. It used to
 * hold the figure before tax and VAT was added here, which meant the card
 * was charged one sum and the transfer another.
 */
export function chargedAmount(order: { amount?: number | null }): number {
  return Math.round(Number(order.amount ?? 0));
}
