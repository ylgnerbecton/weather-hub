import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { HourlyForecast } from '../src/components/HourlyForecast';
import type { ILocationCandidate } from '../src/types/location';
import { renderWithProviders } from './test-utils';

const chicago: ILocationCandidate = {
  id: '41.8781:-87.6298:US:Illinois:Chicago',
  name: 'Chicago',
  state: 'Illinois',
  country: 'US',
  lat: 41.8781,
  lon: -87.6298,
  label: 'Chicago, Illinois, US',
};

function hourlyList(): HTMLElement {
  return screen.getByRole('list', { name: /hourly forecast/i });
}

describe('HourlyForecast', () => {
  it('loads the first page and then more hours through cursor pagination', async () => {
    renderWithProviders(<HourlyForecast location={chicago} units="imperial" />);

    await waitFor(() => expect(within(hourlyList()).getAllByRole('listitem')).toHaveLength(8));

    await userEvent.click(screen.getByRole('button', { name: /load more hours/i }));

    await waitFor(() => expect(within(hourlyList()).getAllByRole('listitem')).toHaveLength(16));
    expect(screen.getByRole('button', { name: /no more hours/i })).toBeInTheDocument();
  });
});
