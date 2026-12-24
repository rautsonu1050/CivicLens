import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { DataTable } from '../DataTable.jsx';

const columns = [
  { key: 'id', label: 'ID', sortable: true },
  { key: 'title', label: 'Title' },
];

const rows = [
  { id: 'INC-1', title: 'Pothole on Main St' },
  { id: 'INC-2', title: 'Broken streetlight' },
];

describe('DataTable', () => {
  it('renders rows and handles row click', async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();

    render(<DataTable columns={columns} data={rows} onRowClick={onRowClick} />);

    await user.click(screen.getByText('Pothole on Main St'));
    expect(onRowClick).toHaveBeenCalledWith(rows[0]);
  });

  it('calls onSort when a sortable column header is clicked', async () => {
    const user = userEvent.setup();
    const onSort = vi.fn();

    render(
      <DataTable
        columns={columns}
        data={rows}
        sortBy="id"
        sortDirection="asc"
        onSort={onSort}
      />
    );

    await user.click(screen.getByRole('button', { name: 'ID' }));
    expect(onSort).toHaveBeenCalledWith('id', 'desc');
  });

  it('shows empty state when there is no data', () => {
    render(
      <DataTable
        columns={columns}
        data={[]}
        emptyTitle="Nothing here yet"
      />
    );

    expect(screen.getByText('Nothing here yet')).toBeInTheDocument();
  });
});