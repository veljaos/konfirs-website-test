import * as migration_20261208_221003_initial from './20261208_221003_initial';

export const migrations = [
  {
    up: migration_20261208_221003_initial.up,
    down: migration_20261208_221003_initial.down,
    name: '20261208_221003_initial'
  },
];
