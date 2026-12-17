import * as migration_20261216_105025_initial from './20261216_105025_initial';
import * as migration_20261216_111223_deadline_validity from './20261216_111223_deadline_validity';
import * as migration_20261217_110524_round_six_documents from './20261217_110524_round_six_documents';
import * as migration_20261217_114001_badge_index_unique from './20261217_114001_badge_index_unique';

export const migrations = [
  {
    up: migration_20261216_105025_initial.up,
    down: migration_20261216_105025_initial.down,
    name: '20261216_105025_initial',
  },
  {
    up: migration_20261216_111223_deadline_validity.up,
    down: migration_20261216_111223_deadline_validity.down,
    name: '20261216_111223_deadline_validity',
  },
  {
    up: migration_20261217_110524_round_six_documents.up,
    down: migration_20261217_110524_round_six_documents.down,
    name: '20261217_110524_round_six_documents',
  },
  {
    up: migration_20261217_114001_badge_index_unique.up,
    down: migration_20261217_114001_badge_index_unique.down,
    name: '20261217_114001_badge_index_unique'
  },
];
