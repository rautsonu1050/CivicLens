import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { SearchBar } from '../SearchBar.jsx';

describe('SearchBar', () => {
  it('shows clear button when value is present and triggers onClear', async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();

    render(
      <SearchBar value="pothole" onChange={() => {}} onClear={onClear} />
    );

    const clearBtn = screen.getByRole('button', { name: 'Clear search' });
    await user.click(clearBtn);
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('hides clear button when value is empty', () => {
    render(<SearchBar value="" onChange={() => {}} />);
    expect(
      screen.queryByRole('button', { name: 'Clear search' })
    ).not.toBeInTheDocument();
  });
});