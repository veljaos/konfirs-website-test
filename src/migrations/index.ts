import * as migration_20261209_120408_initial from './20261209_120408_initial';

export const migrations = [
  {
    up: migration_20261209_120408_initial.up,
    down: migration_20261209_120408_initial.down,
    name: '20261209_120408_initial'
  },
];
