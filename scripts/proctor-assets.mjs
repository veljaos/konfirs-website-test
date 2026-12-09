#!/usr/bin/env node
/**
 * The files the watched test needs in the browser, fetched at build time.
 *
 * Face analysis for a proctored test runs in the learner's browser, which
 * means the browser needs MediaPipe's WebAssembly runtime and the face model.
 * Neither is loaded from Google: the site makes no request to a third party
 * on a visitor's behalf, and a test somebody is sitting must not depend on
 * another company's CDN being up.
 *
 * So the runtime is copied out of node_modules and the model is downloaded
 * once, here, with its hash checked. Both land in public/vendor/mediapipe,
 * which is not in the repository: 34 MB of generated binary does not belong
 * in git, and this script is the record of where it came from.
 *
 * Run it with `pnpm proctor:assets`. `pnpm build` runs it first.
 */
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const target = resolve(root, 'public/vendor/mediapipe');

/** The model, pinned by version and by hash. */
const MODEL = {
  url: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
  file: 'face_landmarker.task',
  sha256: '64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff',
};

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

async function copyRuntime() {
  const from = resolve(root, 'node_modules/@mediapipe/tasks-vision/wasm');
  if (!(await exists(from))) {
    throw new Error('@mediapipe/tasks-vision is not installed; run pnpm install first.');
  }
  await mkdir(resolve(target, 'wasm'), { recursive: true });
  await cp(from, resolve(target, 'wasm'), { recursive: true });
  console.log('mediapipe runtime copied');
}

async function fetchModel() {
  const path = resolve(target, MODEL.file);
  if (await exists(path)) {
    const digest = createHash('sha256')
      .update(await readFile(path))
      .digest('hex');
    if (digest === MODEL.sha256) {
      console.log('face model already here');
      return;
    }
    console.log('face model has the wrong hash; fetching it again');
  }

  const response = await fetch(MODEL.url);
  if (!response.ok) throw new Error(`The face model would not download: ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const digest = createHash('sha256').update(bytes).digest('hex');
  if (digest !== MODEL.sha256) {
    // A model that is not the one we pinned does not go on the server: an
    // exam depends on it behaving exactly as it did when it was tested.
    throw new Error(`The face model hash does not match: ${digest}`);
  }
  await mkdir(target, { recursive: true });
  await writeFile(path, bytes);
  console.log(`face model written, ${bytes.length} bytes`);
}

try {
  await copyRuntime();
  await fetchModel();
} catch (error) {
  console.error(String(error instanceof Error ? error.message : error));
  // A build without these files still runs: the watched test records that
  // analysis was unavailable instead of pretending it watched.
  process.exitCode = 0;
}
