import path from 'node:path';

/**
 * Where files live on disk. Public media is served straight from the volume;
 * private uploads sit in a sibling directory that no web server points at, so
 * the only way to them is through a route that checks access first.
 */
const root = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.resolve(process.cwd(), 'data/uploads');

export const MEDIA_DIR = path.join(root, 'media');
export const PRIVATE_DIR = path.join(root, 'private');
export const GENERATED_DIR = path.join(root, 'generated');
