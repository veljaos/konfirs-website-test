import { withGlobalHistory } from '../history';
import type { GlobalConfig } from 'payload';
import { Academy } from './academy';
import { Billing } from './billing';
import { DocumentSettings } from './documents';
import { CalculatorParameters } from './calculator-parameters';
import { Deadlines } from './deadlines';
import { SiteSettings } from './site-settings';

const all: GlobalConfig[] = [
  SiteSettings,
  CalculatorParameters,
  Deadlines,
  Billing,
  Academy,
  DocumentSettings,
];

export const globals = all.map(withGlobalHistory);
