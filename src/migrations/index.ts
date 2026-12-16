import * as migration_20261216_105025_initial from './20261216_105025_initial';
import * as migration_20261216_111223_deadline_validity from './20261216_111223_deadline_validity';

export const migrations = [
  {
    up: migration_20261216_105025_initial.up,
    down: migration_20261216_105025_initial.down,
    name: '20261216_105025_initial',
  },
  {
    up: migration_20261216_111223_deadline_validity.up,
    down: migration_20261216_111223_deadline_validity.down,
    name: '20261216_111223_deadline_validity'
  },
];
