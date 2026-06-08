import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { WeatherPanel } from '../src/components/WeatherPanel';
import type { ILocationCandidate } from '../src/types/location';
import { server } from './mocks/server';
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

function noop(): void {}

describe('WeatherPanel', () => {
  it('shows the empty state when no location is selected', () => {
    renderWithProviders(<WeatherPanel location={null} units="imperial" onUnitsChange={noop} />);
    expect(screen.getByText(/search for a city to view the forecast/i)).toBeInTheDocument();
  });

  it('shows a loading state while fetching', () => {
    renderWithProviders(<WeatherPanel location={chicago} units="imperial" onUnitsChange={noop} />);
    expect(screen.getByText(/loading the latest weather/i)).toBeInTheDocument();
  });

  it('renders current weather and exactly five forecast cards', async () => {
    renderWithProviders(<WeatherPanel location={chicago} units="imperial" onUnitsChange={noop} />);
    expect(await screen.findByText('80°')).toBeInTheDocument();
    expect(screen.getByText('Chicago, Illinois, US')).toBeInTheDocument();
    const forecast = screen.getByRole('list', { name: /5-day forecast/i });
    expect(within(forecast).getAllByRole('listitem')).toHaveLength(5);
  });

  it('shows an error state with a retry control when the request fails', async () => {
    server.use(
      http.get('http://localhost:3001/api/weather', () => new HttpResponse(null, { status: 500 })),
    );
    renderWithProviders(<WeatherPanel location={chicago} units="imperial" onUnitsChange={noop} />);
    expect(await screen.findByText(/could not load the weather/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  it('reports a unit change through the toggle', async () => {
    const onUnitsChange = vi.fn();
    renderWithProviders(
      <WeatherPanel location={chicago} units="imperial" onUnitsChange={onUnitsChange} />,
    );
    await screen.findByText('80°');
    await userEvent.click(screen.getByRole('button', { name: /celsius/i }));
    expect(onUnitsChange).toHaveBeenCalledWith('metric');
  });
});
