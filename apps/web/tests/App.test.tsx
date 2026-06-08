import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../src/App';
import { renderWithProviders } from './test-utils';

describe('App', () => {
  it('renders the search panel and the empty state', () => {
    renderWithProviders(<App />);
    expect(screen.getByRole('heading', { name: /search weather/i })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /search by city/i })).toBeInTheDocument();
    expect(screen.getByText(/search for a city to view the forecast/i)).toBeInTheDocument();
  });

  it('searches, selects a city, and shows its weather plus a recent entry', async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />);

    await user.type(screen.getByRole('combobox', { name: /search by city/i }), 'Chicago');
    const option = await screen.findByRole('option', { name: /chicago/i });
    await user.click(option);

    expect(await screen.findByText('80°')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /5-day forecast/i })).toBeInTheDocument();
    expect(
      await screen.findByRole('button', { name: /chicago, illinois, us/i }),
    ).toBeInTheDocument();
  });
});
