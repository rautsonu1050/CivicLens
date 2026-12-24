import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { Pagination } from '../Pagination.jsx';

describe('Pagination', () => {
  it('disables previous button on page 1 and calls onPageChange for next', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(
      <Pagination
        currentPage={1}
        totalPages={4}
        totalItems={40}
        pageSize={10}
        onPageChange={onPageChange}
      />
    );

    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('disables next button on the last page', () => {
    render(
      <Pagination
        currentPage={4}
        totalPages={4}
        totalItems={40}
        pageSize={10}
        onPageChange={() => {}}
      />
    );

    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });
});