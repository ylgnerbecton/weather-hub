import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchPanel } from '../src/components/SearchPanel';
import { renderWithProviders } from './test-utils';

function setup(onSelect = vi.fn()): typeof onSelect {
  renderWithProviders(
    <SearchPanel
      recentSearches={[]}
      selectedLocationId={null}
      onSelect={onSelect}
      onClearRecent={vi.fn()}
    />,
  );
  return onSelect;
}

function searchBox(): HTMLElement {
  return screen.getByRole('combobox', { name: /search by city/i });
}

describe('SearchPanel', () => {
  it('shows city suggestions after typing', async () => {
    setup();
    await userEvent.type(searchBox(), 'Chicago');
    expect(await screen.findByRole('option', { name: /champaign/i })).toBeInTheDocument();
  });

  it('calls onSelect when an option is clicked', async () => {
    const onSelect = setup();
    await userEvent.type(searchBox(), 'Chicago');
    await userEvent.click(await screen.findByRole('option', { name: /champaign/i }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ name: 'Champaign' }));
  });

  it('selects the first result when Enter is pressed', async () => {
    const onSelect = setup();
    await userEvent.type(searchBox(), 'Chicago');
    await screen.findByRole('option', { name: /champaign/i });
    await userEvent.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ name: 'Chicago' }));
  });

  it('moves the active option with the arrow keys', async () => {
    const onSelect = setup();
    await userEvent.type(searchBox(), 'Chicago');
    await screen.findByRole('option', { name: /champaign/i });
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ name: 'Champaign' }));
  });

  it('shows a friendly message when no city matches', async () => {
    setup();
    await userEvent.type(searchBox(), 'Nowhereville');
    expect(await screen.findByText(/no cities found/i)).toBeInTheDocument();
  });
});
