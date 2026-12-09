/** What a section needs to know about an uploaded image. */
export interface MediaLike {
  url?: string | null;
  alt?: string | null;
  width?: number | null;
  height?: number | null;
}

export interface LinkLike {
  label?: string | null;
  href?: string | null;
  /** Opens in a new tab: another product, not another page of this site. */
  external?: boolean;
  /** Name this click is counted under, for the aggregate counter. */
  event?: string;
}
