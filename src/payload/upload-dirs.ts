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

/**
 * Akademija keeps three more directories, all private, all reached only
 * through a route that checks who is asking:
 *  - `academy`: files attached to a lesson, which only an enrolled learner
 *    may download;
 *  - `certificates`: the Potvrde and Sertifikati, before and after signing;
 *  - `proctoring`: camera and screen recordings of a watched test, which are
 *    personal data and are deleted by the retention job.
 */
export const ACADEMY_DIR = path.join(root, 'academy');
export const CERTIFICATE_DIR = path.join(root, 'certificates');
export const PROCTOR_DIR = path.join(root, 'proctoring');

/**
 * The program builds of /programi. They are public, but they are served
 * through a route rather than straight off the volume, so a download can be
 * counted and resumed.
 */
export const PROGRAM_DIR = path.join(root, 'programs');
