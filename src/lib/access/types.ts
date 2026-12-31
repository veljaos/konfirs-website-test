/** Who may read a thing. The three levels the brief names, nothing more. */
export const ACCESS_LEVELS = ['public', 'email', 'subscription'] as const;

export type AccessLevel = (typeof ACCESS_LEVELS)[number];

export const ROLES = ['member', 'editor', 'admin'] as const;

export type Role = (typeof ROLES)[number];

export interface SubscriptionLike {
  status: 'pending' | 'active' | 'expired' | 'cancelled';
  validFrom?: string | Date | null;
  validUntil?: string | Date | null;
  /**
   * What it opens. Absent on a row nobody resolved, which then opens the
   * knowledge base, as every subscription did before there were several.
   */
  opens?: readonly Opens[];
}

export const OPENS = ['knowledge', 'documents', 'trainings'] as const;
export type Opens = (typeof OPENS)[number];

export interface ViewerLike {
  id: string | number;
  roles?: Role[] | null;
  /** Subscriptions already resolved for this request. */
  subscriptions?: SubscriptionLike[] | null;
  sites?: string[] | null;
}

export interface ResourceLike {
  access?: AccessLevel | null;
}
