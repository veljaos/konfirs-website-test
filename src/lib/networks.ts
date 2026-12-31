/** The networks a firm may have a page on, and how each is written. */
export const NETWORKS = {
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
  instagram: 'Instagram',
  github: 'GitHub',
} as const;

export type Network = keyof typeof NETWORKS;
