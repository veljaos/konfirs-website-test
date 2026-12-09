import { MockPaymentProvider } from './mock';
import { cardAvailable, configuredProviderName, type PaymentProvider } from './provider';

export * from './provider';
export { signMock, verifyMock } from './mock';

/**
 * The provider in use, or null.
 *
 * Adding a real one is a case in this switch and its keys in the server
 * `.env`. Nothing else in the application knows which gateway is behind the
 * interface, which is the whole point of having one.
 */
export function paymentProvider(): PaymentProvider | null {
  switch (configuredProviderName()) {
    case 'mock':
      return new MockPaymentProvider();
    default:
      return null;
  }
}

export { cardAvailable };
