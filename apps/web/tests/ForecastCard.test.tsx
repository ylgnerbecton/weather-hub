import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ForecastCard } from '../src/components/ForecastCard';
import type { IDailyForecast } from '../src/types/weather';
import { renderWithProviders } from './test-utils';

const day: IDailyForecast = {
  date: '2026-06-08',
  weekday: 'Today',
  minTemp: 69,
  maxTemp: 81,
  condition: 'Clouds',
  description: 'scattered clouds',
  icon: 'cloudy',
};

describe('ForecastCard', () => {
  it('renders the weekday, low and high temperatures, and an accessible summary', () => {
    renderWithProviders(<ForecastCard day={day} />);
    expect(screen.getByText('Today')).toBeInTheDocument();
    expect(screen.getByText('69°')).toBeInTheDocument();
    expect(screen.getByText('81°')).toBeInTheDocument();
    expect(
      screen.getByLabelText(/today: clouds, low 69 degrees, high 81 degrees/i),
    ).toBeInTheDocument();
    expect(screen.getByTitle('Cloudy')).toBeInTheDocument();
  });
});
