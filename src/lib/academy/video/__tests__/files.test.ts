import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type * as Files from '../files';
import { cyrillicVtt, isVtt } from '../captions';

let files: typeof Files;
let root = '';
const GB = 1024 ** 3;

beforeAll(async () => {
  root = await fs.mkdtemp(path.join(os.tmpdir(), 'snimci-'));
  process.env.KONFIRS_VIDEO_DIR = root;
  process.env.PAYLOAD_SECRET = 'test-secret';
  // The machine the tests run on may be nearly full; that is its business.
  vi.spyOn(fs, 'statfs').mockResolvedValue({ bavail: 50, blocks: 100, bsize: GB } as never);
  files = await import('../files');
});

afterAll(async () => {
  await fs.rm(root, { recursive: true, force: true });
});

const NOW = Date.UTC(2027, 0, 11, 9, 0, 0);
const SOON = NOW / 1000 + 60;

describe('the link to a recording', () => {
  const link = (file = 'video.mp4', query = files.signLink('7', 12, SOON)) =>
    `/api/akademija/snimci/7/${file}?${query}`;

  it('opens the files a learner plays, for the person it names', () => {
    for (const file of ['video.mp4', 'poster.jpg', 'sr.vtt', 'sr-cir.vtt', 'en.vtt']) {
      expect(files.readLink(link(file), NOW)).toEqual({ ok: true, id: '7', file, viewer: 12 });
    }
  });

  it('stops working when its time is up', () => {
    expect(files.readLink(link(), SOON * 1000)).toEqual({ ok: false, reason: 'expired' });
  });

  it('cannot be given another recording, another person or a longer life', () => {
    const query = files.signLink('7', 12, SOON);
    expect(files.readLink(`/api/akademija/snimci/8/video.mp4?${query}`, NOW).ok).toBe(false);
    expect(files.readLink(link('video.mp4', query.replace('za=12', 'za=0')), NOW).ok).toBe(false);
    const longer = query.replace(`do=${String(SOON)}`, `do=${String(SOON + 9999)}`);
    expect(files.readLink(link('video.mp4', longer), NOW).ok).toBe(false);
    expect(files.readLink('/api/akademija/snimci/7/video.mp4', NOW).ok).toBe(false);
  });

  it('never opens the original or anything outside the folder', () => {
    for (const file of ['original.part', 'upload.json', '../../../../.env', 'video.new.mp4']) {
      expect(files.readLink(link(file), NOW)).toEqual({ ok: false, reason: 'address' });
    }
  });
});

describe('the upload', () => {
  it('leaves fifteen per cent of the disk free', () => {
    const disk = { free: 20 * GB, total: 100 * GB };
    expect(files.leavesRoom(5 * GB, disk)).toBe(true);
    expect(files.leavesRoom(5 * GB + 1, disk)).toBe(false);
  });

  it('refuses what is not a video and what is over two gigabytes', async () => {
    await expect(files.beginUpload('1', { name: 'a.pdf', size: 10 })).rejects.toThrow('MP4');
    await expect(files.beginUpload('1', { name: 'a.mp4', size: 2 * GB + 1 })).rejects.toThrow(
      'najviše može 2 GB',
    );
  });

  it('goes on from where it stopped, and a piece sent twice changes nothing', async () => {
    const whole = Buffer.from('0123456789abcdef');
    const file = { name: 'čas.mp4', size: whole.length };
    expect(await files.beginUpload('2', file)).toEqual({ received: 0 });
    await files.writeChunk('2', 0, whole.subarray(0, 6));
    await files.writeChunk('2', 0, whole.subarray(0, 6));
    // A browser that is ahead of the disk is told where the disk is.
    expect(await files.writeChunk('2', 12, whole.subarray(12))).toEqual({
      received: 6,
      complete: false,
    });
    // The page was closed and the same file chosen again.
    expect(await files.beginUpload('2', file)).toEqual({ received: 6 });
    expect(await files.writeChunk('2', 6, whole.subarray(6))).toEqual({
      received: 16,
      complete: true,
    });
    expect(await fs.readFile(path.join(root, '2/original.part'))).toEqual(whole);
    // Another file starts over.
    expect(await files.beginUpload('2', { ...file, name: 'drugi.mp4' })).toEqual({ received: 0 });
  });
});

describe('the captions', () => {
  const VTT = [
    'WEBVTT',
    '',
    'NOTE napomena',
    '',
    '1',
    '00:00:01.000 --> 00:00:03.000 align:start',
    '<i>Nije</i> isto: PDV &amp; porez.',
    '',
  ].join('\n');

  it('are made in Cyrillic without touching the times', () => {
    expect(cyrillicVtt(VTT)).toBe(
      VTT.replace('<i>Nije</i> isto: PDV &amp; porez.', '<i>Није</i> исто: ПДВ &amp; порез.'),
    );
  });

  it('are recognised by their first line', () => {
    expect(isVtt(VTT)).toBe(true);
    expect(isVtt('1\n00:00:01,000 --> 00:00:03,000\nTitl')).toBe(false);
  });
});

describe('the encoder', () => {
  it('makes one 720p H.264 file with the index at the front', async () => {
    const { encodeArguments } = await import('../encode');
    const line = encodeArguments('a', 'b').join(' ');
    expect(line).toContain('min(720,ih)');
    expect(line).toContain('-c:v libx264');
    expect(line).toContain('-movflags +faststart');
  });
});
