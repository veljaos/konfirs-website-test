import * as migration_20261216_105025_initial from './20261216_105025_initial';
import * as migration_20261216_111223_deadline_validity from './20261216_111223_deadline_validity';
import * as migration_20261217_110524_round_six_documents from './20261217_110524_round_six_documents';
import * as migration_20261217_114001_badge_index_unique from './20261217_114001_badge_index_unique';
import * as migration_20261217_120451_round_six_admin from './20261217_120451_round_six_admin';
import * as migration_20261217_120827_settings_log_name from './20261217_120827_settings_log_name';
import * as migration_20261217_123910_round_six_pages from './20261217_123910_round_six_pages';
import * as migration_20261217_132125_search_questions from './20261217_132125_search_questions';
import * as migration_20261217_140000_search_chunks from './20261217_140000_search_chunks';
import * as migration_20261217_145909_round_six_libraries from './20261217_145909_round_six_libraries';
import * as migration_20261217_151358_round_six_academy from './20261217_151358_round_six_academy';
import * as migration_20261218_183246_round_seven from './20261218_183246_round_seven';
import * as migration_20261218_184218_nav_covers from './20261218_184218_nav_covers';
import * as migration_20261218_191242_programs from './20261218_191242_programs';
import * as migration_20261218_192834_ux_round_seven from './20261218_192834_ux_round_seven';
import * as migration_20261218_195136_independence_test from './20261218_195136_independence_test';
import * as migration_20261218_201544_instructors_and_overview from './20261218_201544_instructors_and_overview';
import * as migration_20261218_203923_configurator_and_demo from './20261218_203923_configurator_and_demo';
import * as migration_20261218_204707_command_palette from './20261218_204707_command_palette';
import * as migration_20261219_130142_round_seven_b from './20261219_130142_round_seven_b';
import * as migration_20261219_130150_round_seven_c from './20261219_130150_round_seven_c';
import * as migration_20261219_130155_text_and_price_history from './20261219_130155_text_and_price_history';
import * as migration_20261219_130200_copy_rounds_five_to_seven from './20261219_130200_copy_rounds_five_to_seven';
import * as migration_20261219_130210_copy_round_seven_c from './20261219_130210_copy_round_seven_c';
import * as migration_20261222_170000_copy_round_ten from './20261222_170000_copy_round_ten';
import * as migration_20261223_011959_round_eleven_pictures from './20261223_011959_round_eleven_pictures';
import * as migration_20261223_013429_round_eleven_one_source from './20261223_013429_round_eleven_one_source';
import * as migration_20261223_014800_round_eleven_whatsapp from './20261223_014800_round_eleven_whatsapp';
import * as migration_20261223_020148_round_eleven_videos from './20261223_020148_round_eleven_videos';
import * as migration_20261223_022201_round_eleven_programs from './20261223_022201_round_eleven_programs';
import * as migration_20261223_024423_round_eleven_search from './20261223_024423_round_eleven_search';
import * as migration_20261223_025820_round_eleven_history from './20261223_025820_round_eleven_history';
import * as migration_20261223_031503_round_eleven_statutory from './20261223_031503_round_eleven_statutory';
import * as migration_20261223_033704_round_eleven_documents from './20261223_033704_round_eleven_documents';
import * as migration_20261223_230000_copy_round_eleven from './20261223_230000_copy_round_eleven';
import * as migration_20261224_103016_round_twelve_documents from './20261224_103016_round_twelve_documents';
import * as migration_20261224_104501_round_twelve_english from './20261224_104501_round_twelve_english';
import * as migration_20261224_112025_round_twelve_found from './20261224_112025_round_twelve_found';
import * as migration_20261224_230000_copy_round_twelve from './20261224_230000_copy_round_twelve';
import * as migration_20261231_104430_round_thirteen_prices from './20261231_104430_round_thirteen_prices';
import * as migration_20261231_112506_round_thirteen_connections from './20261231_112506_round_thirteen_connections';
import * as migration_20261231_113801_round_thirteen_people from './20261231_113801_round_thirteen_people';
import * as migration_20261231_114014_round_thirteen_programs from './20261231_114014_round_thirteen_programs';
import * as migration_20261231_114625_round_thirteen_severance from './20261231_114625_round_thirteen_severance';
import * as migration_20261231_120300_round_thirteen_guided_forms from './20261231_120300_round_thirteen_guided_forms';
import * as migration_20261231_122601_round_thirteen_withdrawal from './20261231_122601_round_thirteen_withdrawal';
import * as migration_20261231_130301_round_thirteen_todo from './20261231_130301_round_thirteen_todo';
import * as migration_20261231_134051_round_thirteen_academy from './20261231_134051_round_thirteen_academy';
import * as migration_20261231_145924_round_thirteen_legal from './20261231_145924_round_thirteen_legal';
import * as migration_20261231_160254_round_thirteen_values from './20261231_160254_round_thirteen_values';
import * as migration_20261231_165209_round_thirteen_lesson_amounts from './20261231_165209_round_thirteen_lesson_amounts';
import * as migration_20270131_230000_copy_round_thirteen from './20270131_230000_copy_round_thirteen';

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
    name: '20261217_114001_badge_index_unique',
  },
  {
    up: migration_20261217_120451_round_six_admin.up,
    down: migration_20261217_120451_round_six_admin.down,
    name: '20261217_120451_round_six_admin',
  },
  {
    up: migration_20261217_120827_settings_log_name.up,
    down: migration_20261217_120827_settings_log_name.down,
    name: '20261217_120827_settings_log_name',
  },
  {
    up: migration_20261217_123910_round_six_pages.up,
    down: migration_20261217_123910_round_six_pages.down,
    name: '20261217_123910_round_six_pages',
  },
  {
    up: migration_20261217_132125_search_questions.up,
    down: migration_20261217_132125_search_questions.down,
    name: '20261217_132125_search_questions',
  },
  {
    up: migration_20261217_140000_search_chunks.up,
    down: migration_20261217_140000_search_chunks.down,
    name: '20261217_140000_search_chunks',
  },
  {
    up: migration_20261217_145909_round_six_libraries.up,
    down: migration_20261217_145909_round_six_libraries.down,
    name: '20261217_145909_round_six_libraries',
  },
  {
    up: migration_20261217_151358_round_six_academy.up,
    down: migration_20261217_151358_round_six_academy.down,
    name: '20261217_151358_round_six_academy',
  },
  {
    up: migration_20261218_183246_round_seven.up,
    down: migration_20261218_183246_round_seven.down,
    name: '20261218_183246_round_seven',
  },
  {
    up: migration_20261218_184218_nav_covers.up,
    down: migration_20261218_184218_nav_covers.down,
    name: '20261218_184218_nav_covers',
  },
  {
    up: migration_20261218_191242_programs.up,
    down: migration_20261218_191242_programs.down,
    name: '20261218_191242_programs',
  },
  {
    up: migration_20261218_192834_ux_round_seven.up,
    down: migration_20261218_192834_ux_round_seven.down,
    name: '20261218_192834_ux_round_seven',
  },
  {
    up: migration_20261218_195136_independence_test.up,
    down: migration_20261218_195136_independence_test.down,
    name: '20261218_195136_independence_test',
  },
  {
    up: migration_20261218_201544_instructors_and_overview.up,
    down: migration_20261218_201544_instructors_and_overview.down,
    name: '20261218_201544_instructors_and_overview',
  },
  {
    up: migration_20261218_203923_configurator_and_demo.up,
    down: migration_20261218_203923_configurator_and_demo.down,
    name: '20261218_203923_configurator_and_demo',
  },
  {
    up: migration_20261218_204707_command_palette.up,
    down: migration_20261218_204707_command_palette.down,
    name: '20261218_204707_command_palette',
  },
  {
    up: migration_20261219_130142_round_seven_b.up,
    down: migration_20261219_130142_round_seven_b.down,
    name: '20261219_130142_round_seven_b',
  },
  {
    up: migration_20261219_130150_round_seven_c.up,
    down: migration_20261219_130150_round_seven_c.down,
    name: '20261219_130150_round_seven_c',
  },
  {
    up: migration_20261219_130155_text_and_price_history.up,
    down: migration_20261219_130155_text_and_price_history.down,
    name: '20261219_130155_text_and_price_history',
  },
  {
    up: migration_20261219_130200_copy_rounds_five_to_seven.up,
    down: migration_20261219_130200_copy_rounds_five_to_seven.down,
    name: '20261219_130200_copy_rounds_five_to_seven',
  },
  {
    up: migration_20261219_130210_copy_round_seven_c.up,
    down: migration_20261219_130210_copy_round_seven_c.down,
    name: '20261219_130210_copy_round_seven_c',
  },
  {
    up: migration_20261222_170000_copy_round_ten.up,
    down: migration_20261222_170000_copy_round_ten.down,
    name: '20261222_170000_copy_round_ten',
  },
  {
    up: migration_20261223_011959_round_eleven_pictures.up,
    down: migration_20261223_011959_round_eleven_pictures.down,
    name: '20261223_011959_round_eleven_pictures',
  },
  {
    up: migration_20261223_013429_round_eleven_one_source.up,
    down: migration_20261223_013429_round_eleven_one_source.down,
    name: '20261223_013429_round_eleven_one_source',
  },
  {
    up: migration_20261223_014800_round_eleven_whatsapp.up,
    down: migration_20261223_014800_round_eleven_whatsapp.down,
    name: '20261223_014800_round_eleven_whatsapp',
  },
  {
    up: migration_20261223_020148_round_eleven_videos.up,
    down: migration_20261223_020148_round_eleven_videos.down,
    name: '20261223_020148_round_eleven_videos',
  },
  {
    up: migration_20261223_022201_round_eleven_programs.up,
    down: migration_20261223_022201_round_eleven_programs.down,
    name: '20261223_022201_round_eleven_programs',
  },
  {
    up: migration_20261223_024423_round_eleven_search.up,
    down: migration_20261223_024423_round_eleven_search.down,
    name: '20261223_024423_round_eleven_search',
  },
  {
    up: migration_20261223_025820_round_eleven_history.up,
    down: migration_20261223_025820_round_eleven_history.down,
    name: '20261223_025820_round_eleven_history',
  },
  {
    up: migration_20261223_031503_round_eleven_statutory.up,
    down: migration_20261223_031503_round_eleven_statutory.down,
    name: '20261223_031503_round_eleven_statutory',
  },
  {
    up: migration_20261223_033704_round_eleven_documents.up,
    down: migration_20261223_033704_round_eleven_documents.down,
    name: '20261223_033704_round_eleven_documents',
  },
  {
    up: migration_20261223_230000_copy_round_eleven.up,
    down: migration_20261223_230000_copy_round_eleven.down,
    name: '20261223_230000_copy_round_eleven',
  },
  {
    up: migration_20261224_103016_round_twelve_documents.up,
    down: migration_20261224_103016_round_twelve_documents.down,
    name: '20261224_103016_round_twelve_documents',
  },
  {
    up: migration_20261224_104501_round_twelve_english.up,
    down: migration_20261224_104501_round_twelve_english.down,
    name: '20261224_104501_round_twelve_english',
  },
  {
    up: migration_20261224_112025_round_twelve_found.up,
    down: migration_20261224_112025_round_twelve_found.down,
    name: '20261224_112025_round_twelve_found',
  },
  {
    up: migration_20261224_230000_copy_round_twelve.up,
    down: migration_20261224_230000_copy_round_twelve.down,
    name: '20261224_230000_copy_round_twelve',
  },
  {
    up: migration_20261231_104430_round_thirteen_prices.up,
    down: migration_20261231_104430_round_thirteen_prices.down,
    name: '20261231_104430_round_thirteen_prices',
  },
  {
    up: migration_20261231_112506_round_thirteen_connections.up,
    down: migration_20261231_112506_round_thirteen_connections.down,
    name: '20261231_112506_round_thirteen_connections',
  },
  {
    up: migration_20261231_113801_round_thirteen_people.up,
    down: migration_20261231_113801_round_thirteen_people.down,
    name: '20261231_113801_round_thirteen_people',
  },
  {
    up: migration_20261231_114014_round_thirteen_programs.up,
    down: migration_20261231_114014_round_thirteen_programs.down,
    name: '20261231_114014_round_thirteen_programs',
  },
  {
    up: migration_20261231_114625_round_thirteen_severance.up,
    down: migration_20261231_114625_round_thirteen_severance.down,
    name: '20261231_114625_round_thirteen_severance',
  },
  {
    up: migration_20261231_120300_round_thirteen_guided_forms.up,
    down: migration_20261231_120300_round_thirteen_guided_forms.down,
    name: '20261231_120300_round_thirteen_guided_forms',
  },
  {
    up: migration_20261231_122601_round_thirteen_withdrawal.up,
    down: migration_20261231_122601_round_thirteen_withdrawal.down,
    name: '20261231_122601_round_thirteen_withdrawal',
  },
  {
    up: migration_20261231_130301_round_thirteen_todo.up,
    down: migration_20261231_130301_round_thirteen_todo.down,
    name: '20261231_130301_round_thirteen_todo',
  },
  {
    up: migration_20261231_134051_round_thirteen_academy.up,
    down: migration_20261231_134051_round_thirteen_academy.down,
    name: '20261231_134051_round_thirteen_academy',
  },
  {
    up: migration_20261231_145924_round_thirteen_legal.up,
    down: migration_20261231_145924_round_thirteen_legal.down,
    name: '20261231_145924_round_thirteen_legal',
  },
  {
    up: migration_20261231_160254_round_thirteen_values.up,
    down: migration_20261231_160254_round_thirteen_values.down,
    name: '20261231_160254_round_thirteen_values',
  },
  {
    up: migration_20261231_165209_round_thirteen_lesson_amounts.up,
    down: migration_20261231_165209_round_thirteen_lesson_amounts.down,
    name: '20261231_165209_round_thirteen_lesson_amounts',
  },
  {
    up: migration_20270131_230000_copy_round_thirteen.up,
    down: migration_20270131_230000_copy_round_thirteen.down,
    name: '20270131_230000_copy_round_thirteen'
  },
];
