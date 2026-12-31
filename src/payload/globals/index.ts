import { withGlobalHistory } from '../history';
import { withGlobalEnglish } from '../english';
import type { GlobalConfig } from 'payload';
import { Academy } from './academy';
import { Billing } from './billing';
import { DocumentSettings } from './documents';
import { CalculatorParameters } from './calculator-parameters';
import { Deadlines } from './deadlines';
import { SearchEngines } from './search-engines';
import { SiteSettings } from './site-settings';
import { StatutoryFigures } from './statutory-figures';
import { Todo } from './todo';
import { Withdrawal } from './withdrawal';

const all: GlobalConfig[] = [
  SearchEngines,
  SiteSettings,
  CalculatorParameters,
  StatutoryFigures,
  Deadlines,
  Billing,
  Withdrawal,
  Academy,
  DocumentSettings,
  Todo,
];

export const globals = all.map(withGlobalEnglish).map(withGlobalHistory);
