import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { headers } from 'next/headers';
import { siteFromHost } from '@/lib/site';

/**
 * Each host its own icon, at the address every browser asks for without
 * being told. The other icons are rewritten in the proxy; Next answers this
 * one itself before a rewrite can reach it.
 */
export async function GET(): Promise<Response> {
  const site = siteFromHost((await headers()).get('host'));
  const icon = await readFile(join(process.cwd(), 'public', 'brand', 'icons', site, 'favicon.ico'));
  return new Response(new Uint8Array(icon), {
    headers: { 'content-type': 'image/x-icon', 'cache-control': 'public, max-age=86400' },
  });
}
