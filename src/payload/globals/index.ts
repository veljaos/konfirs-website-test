import type { GlobalConfig } from 'payload';
import { Billing } from './billing';
import { CalculatorParameters } from './calculator-parameters';
import { Deadlines } from './deadlines';
import { SiteSettings } from './site-settings';

export const globals: GlobalConfig[] = [SiteSettings, CalculatorParameters, Deadlines, Billing];
