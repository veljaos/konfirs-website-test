import type { Payload } from 'payload';

/**
 * Everything the platform holds about one person, as one object.
 *
 * This is the answer to "what do you have on me", so it is assembled from
 * the tables rather than from a list somebody has to remember to update:
 * the account, what they sent us, what they ordered, what they downloaded.
 * Nothing secret goes in it — no password hash, no TOTP secret, no recovery
 * code hash, no device hash — because a copy of those would weaken the
 * account it describes without telling its owner anything they do not know.
 */
export interface PersonalData {
  exportedAt: string;
  account: Record<string, unknown>;
  inquiries: Record<string, unknown>[];
  orders: Record<string, unknown>[];
  subscriptions: Record<string, unknown>[];
  withdrawals: Record<string, unknown>[];
  complaints: Record<string, unknown>[];
  events: Record<string, unknown>[];
}

export async function personalData(
  payload: Payload,
  user: { id: number; email: string },
): Promise<PersonalData> {
  const row = (await payload.findByID({
    collection: 'users',
    id: user.id,
    depth: 0,
    overrideAccess: true,
  })) as unknown as Record<string, unknown>;

  const [leads, orders, subscriptions, withdrawals, complaints, events] = await Promise.all([
    payload.find({
      collection: 'leads',
      where: { or: [{ user: { equals: user.id } }, { email: { equals: user.email } }] },
      sort: '-createdAt',
      limit: 500,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'orders',
      where: { user: { equals: user.id } },
      sort: '-createdAt',
      limit: 500,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'subscriptions',
      where: { user: { equals: user.id } },
      sort: '-createdAt',
      limit: 500,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'withdrawals',
      where: { or: [{ user: { equals: user.id } }, { email: { equals: user.email } }] },
      sort: '-createdAt',
      limit: 500,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'complaints',
      where: { or: [{ user: { equals: user.id } }, { email: { equals: user.email } }] },
      sort: '-createdAt',
      limit: 500,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'userEvents',
      where: { user: { equals: user.id } },
      sort: '-at',
      limit: 2000,
      depth: 0,
      overrideAccess: true,
    }),
  ]);

  return {
    exportedAt: new Date().toISOString(),
    account: {
      id: row.id,
      email: row.email,
      name: row.name,
      company: row.company,
      pib: row.pib,
      customerType: row.customerType,
      locale: row.locale,
      roles: row.roles,
      newsletter: row.newsletter,
      newsletterConsentAt: row.newsletterConsentAt,
      eventTrackingConsent: row.eventTrackingConsent,
      eventTrackingConsentAt: row.eventTrackingConsentAt,
      totpEnrolledAt: row.totpEnrolledAt,
      acceptedTexts: row.acceptedTexts,
      deletionRequestedAt: row.deletionRequestedAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    },
    inquiries: leads.docs.map((lead) => plain(lead, LEAD_FIELDS)),
    orders: orders.docs.map((order) => plain(order, ORDER_FIELDS)),
    subscriptions: subscriptions.docs.map((subscription) =>
      plain(subscription, SUBSCRIPTION_FIELDS),
    ),
    withdrawals: withdrawals.docs.map((one) => plain(one, WITHDRAWAL_FIELDS)),
    complaints: complaints.docs.map((one) => plain(one, COMPLAINT_FIELDS)),
    events: events.docs.map((event) => plain(event, EVENT_FIELDS)),
  };
}

const LEAD_FIELDS = [
  'id',
  'kind',
  'site',
  'name',
  'email',
  'company',
  'pib',
  'message',
  'payload',
  'status',
  'answeredAt',
  'createdAt',
];

const WITHDRAWAL_FIELDS = [
  'id',
  'number',
  'name',
  'email',
  'address',
  'statement',
  'reason',
  'statedAt',
  'state',
  'amount',
  'returnedOn',
];

const COMPLAINT_FIELDS = [
  'number',
  'name',
  'email',
  'receivedAt',
  'orderNumber',
  'what',
  'description',
  'demand',
  'state',
  'decision',
  'answer',
  'proposal',
  'answeredAt',
  'solution',
  'solvedAt',
];

const ORDER_FIELDS = [
  'id',
  'proformaNumber',
  'amount',
  'currency',
  'status',
  'validUntil',
  'paidAt',
  'buyer',
  'right',
  'acceptedTexts',
  'createdAt',
];

const SUBSCRIPTION_FIELDS = ['id', 'status', 'validFrom', 'validUntil', 'createdAt'];

const EVENT_FIELDS = ['id', 'kind', 'site', 'path', 'at'];

/** The named fields of one row, and nothing else that happens to be on it. */
function plain(row: object, fields: string[]): Record<string, unknown> {
  const source = row as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const field of fields) {
    if (source[field] !== undefined && source[field] !== null) out[field] = source[field];
  }
  return out;
}
