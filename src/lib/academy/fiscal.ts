/**
 * The fiscal receipt, behind an interface.
 *
 * A payment by a private person needs a fiscal receipt delivered
 * electronically. Which ESIR issues it is Veljko's decision and is not made,
 * so v1 is the manual mode: the order says a receipt is needed, Veljko
 * attaches the PDF or types its number in the admin, and the site e-mails it.
 *
 * Access to the training is granted on payment, never on the receipt, so a
 * learner never waits for paperwork.
 */

export interface FiscalReceipt {
  /** The receipt's own number from the ESIR. */
  reference: string;
  /** A link to the receipt, when the ESIR gives one. */
  url?: string | null;
}

export interface FiscalRequest {
  orderId: string;
  amount: number;
  buyer: { name: string; email: string; pib?: string | null };
  items: { label: string; quantity: number; unit: number }[];
}

export interface FiscalProvider {
  readonly name: string;
  /**
   * Whether this provider issues a receipt by itself. The manual provider
   * answers false, and the admin shows the reminder instead.
   */
  readonly automatic: boolean;
  issue(request: FiscalRequest): Promise<FiscalReceipt | null>;
}

/** v1: nothing is issued automatically, and the order says so. */
export class ManualFiscalProvider implements FiscalProvider {
  readonly name = 'manual';
  readonly automatic = false;
  issue(): Promise<FiscalReceipt | null> {
    return Promise.resolve(null);
  }
}

export function fiscalProvider(): FiscalProvider {
  // One case here is all an ESIR integration adds, once Veljko names one.
  return new ManualFiscalProvider();
}

/** Whether an order needs a receipt: a private person paying, not a company. */
export function needsFiscalReceipt(order: { buyer?: { pib?: string | null } | null }): boolean {
  const pib = order.buyer?.pib ?? '';
  return !pib.trim();
}
