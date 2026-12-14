import * as migration_20261214_163151_initial from './20261214_163151_initial';

export const migrations = [
  {
    up: migration_20261214_163151_initial.up,
    down: migration_20261214_163151_initial.down,
    name: '20261214_163151_initial'
  },
];
