import { payloadClient } from '@/lib/payload/client';
import { mayTrustDevice } from '@/lib/auth/device';

/**
 * What the pending login's page needs to know about the account, and
 * nothing more: whether this account may be offered "trust this device".
 * Staff may not, so the checkbox is not even drawn for them.
 */
export async function pendingUserRoles(userId: string): Promise<{ canTrustDevice: boolean }> {
  try {
    const payload = await payloadClient();
    const user = await payload.findByID({
      collection: 'users',
      id: userId,
      depth: 0,
      overrideAccess: true,
    });
    const roles = (user as { roles?: unknown }).roles;
    return { canTrustDevice: mayTrustDevice(Array.isArray(roles) ? (roles as string[]) : []) };
  } catch {
    return { canTrustDevice: false };
  }
}
