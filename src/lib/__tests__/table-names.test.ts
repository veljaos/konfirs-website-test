import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * No table name is longer than Postgres keeps.
 *
 * It keeps 63 characters and cuts the rest without an error, so a site with
 * a longer name works and `pnpm dev` does not: it finds a table it did not
 * expect and stops at a question about a rename. A name grows with the
 * depth of a field, and the history of a collection adds eleven more. The
 * cure is a `dbName` on the field.
 */
describe('the names of the tables', () => {
  it('fit into the 63 characters Postgres keeps', () => {
    const dir = path.join(process.cwd(), 'src/migrations');
    const latest = fs
      .readdirSync(dir)
      .filter((file) => file.endsWith('.json'))
      .sort()
      .at(-1)!;
    const { tables } = JSON.parse(fs.readFileSync(path.join(dir, latest), 'utf8')) as {
      tables: Record<string, { name: string }>;
    };
    const names = Object.values(tables).map((table) => table.name);
    expect(names.length).toBeGreaterThan(100);
    expect(names.filter((name) => name.length > 63)).toEqual([]);
  });
});
