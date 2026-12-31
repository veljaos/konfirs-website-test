import { getPayload } from 'payload';
import config from '@payload-config';
import { openingList, printed } from '../../src/lib/opening';

/**
 * `pnpm check:opening` — what is still missing before the site is opened.
 *
 * Exit code 1 while something stands under "bez ovoga ne može", so the
 * deploy of the opening day can ask it too.
 */
const list = await openingList(await getPayload({ config }));
console.log(printed(list));
console.log('');
process.exit(list.some((one) => one.must) ? 1 : 0);
