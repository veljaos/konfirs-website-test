import type { Access, FieldAccess, Where } from 'payload';
import { SITE_KEYS } from '@/lib/site';
import { isAdmin, isEditor, type Role } from '@/lib/access';

type Viewer = { id: string | number; roles?: Role[] | null; sites?: string[] | null } | null;

const viewerOf = (req: { user?: unknown }): Viewer => (req.user as Viewer) ?? null;

export const anyone: Access = () => true;

export const authenticated: Access = ({ req }) => Boolean(viewerOf(req));

export const adminOnly: Access = ({ req }) => isAdmin(viewerOf(req));

export const editorOrAdmin: Access = ({ req }) => isEditor(viewerOf(req));

export const adminFieldOnly: FieldAccess = ({ req }) => isAdmin(viewerOf(req));

/** The sites an editor may touch. An empty list means every site. */
export function editableSites(viewer: Viewer): string[] {
  if (isAdmin(viewer)) return [...SITE_KEYS];
  const sites = viewer?.sites ?? [];
  return sites.length ? sites : [...SITE_KEYS];
}

/**
 * Writing is for staff, and an editor writes only for their own sites.
 * Returning a `Where` lets Payload apply it to lists as well as to one
 * document, so an editor never sees a button they cannot use.
 */
export const editorForTheirSites: Access = ({ req }) => {
  const viewer = viewerOf(req);
  if (isAdmin(viewer)) return true;
  if (!isEditor(viewer)) return false;
  const sites = viewer?.sites ?? [];
  if (!sites.length) return true;
  return { site: { in: sites } } satisfies Where;
};

/**
 * Public content: everyone sees what is published, staff also see drafts.
 */
export const publishedOrStaff: Access = ({ req }) => {
  if (isEditor(viewerOf(req))) return true;
  return { _status: { equals: 'published' } } satisfies Where;
};

/** A user reads and edits their own row; an admin reads and edits any. */
export const selfOrAdmin: Access = ({ req, id }) => {
  const viewer = viewerOf(req);
  if (!viewer) return false;
  if (isAdmin(viewer)) return true;
  if (id === undefined) return { id: { equals: viewer.id } } satisfies Where;
  return String(id) === String(viewer.id);
};

/** Rows that belong to the signed-in user, by a named relationship field. */
export function ownedByUser(field = 'user'): Access {
  return ({ req }) => {
    const viewer = viewerOf(req);
    if (!viewer) return false;
    if (isAdmin(viewer)) return true;
    return { [field]: { equals: viewer.id } } as Where;
  };
}

/** Nobody through the API. Used where only a server hook may write. */
export const noOne: Access = () => false;
