import * as migration_20261216_105025_initial from './20261216_105025_initial';

export const migrations = [
  {
    up: migration_20261216_105025_initial.up,
    down: migration_20261216_105025_initial.down,
    name: '20261216_105025_initial'
  },
];
