export const UNITS = ['imperial', 'metric'] as const;

export type Units = (typeof UNITS)[number];

export const DEFAULT_UNITS: Units = 'imperial';

export function temperatureSymbol(units: Units): string {
  return units === 'imperial' ? 'F' : 'C';
}

export function speedUnit(units: Units): string {
  return units === 'imperial' ? 'mph' : 'm/s';
}
