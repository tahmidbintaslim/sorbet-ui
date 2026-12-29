import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Table, TableColumn } from './Table';

interface TestUser {
  id: number;
  name: string;
  email: string;
}

const testData: TestUser[] = [
  { id: 1, name: 'John Doe', email: 'john@example.com' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com' },
];

const testColumns: TableColumn<TestUser>[] = [
  { id: 'name', header: 'Name', accessor: 'name' },
  { id: 'email', header: 'Email', accessor: 'email' },
];

describe('Table', () => {
  it('renders table with data', () => {
    render(<Table data={testData} columns={testColumns} />);

    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('jane@example.com')).toBeInTheDocument();
  });

  it('renders all variants', () => {
    const variants = ['solid', 'soft', 'outlined', 'ghost', 'plain'] as const;

    variants.forEach((variant) => {
      const { unmount } = render(
        <Table
          data={testData.slice(0, 1)}
          columns={testColumns}
          variant={variant}
          data-testid={`table-${variant}`}
        />
      );
      expect(screen.getByRole('table')).toBeInTheDocument();
      unmount();
    });
  });

  it('renders column headers', () => {
    render(<Table data={testData} columns={testColumns} />);

    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();
  });

  it('renders empty state when no data', () => {
    render(<Table data={[]} columns={testColumns} />);

    expect(screen.getByText('No data available')).toBeInTheDocument();
  });

  it('renders custom empty content', () => {
    render(
      <Table data={[]} columns={testColumns} emptyContent={<div>Custom empty message</div>} />
    );

    expect(screen.getByText('Custom empty message')).toBeInTheDocument();
  });

  it('handles row click', async () => {
    const handleRowClick = vi.fn();
    const user = userEvent.setup();

    render(<Table data={testData} columns={testColumns} onRowClick={handleRowClick} />);

    const rows = screen.getAllByRole('row');
    // rows[0] is header, rows[1] is first data row
    await user.click(rows[1]);

    expect(handleRowClick).toHaveBeenCalledWith(testData[0], 0);
  });

  it('makes clickable rows focusable and activates them with Enter and Space', async () => {
    const handleRowClick = vi.fn();
    const user = userEvent.setup();

    render(<Table data={testData} columns={testColumns} onRowClick={handleRowClick} />);

    const rows = screen.getAllByRole('row');
    // The header row is not clickable; data rows keep their row role and join the tab order.
    expect(rows[0]).not.toHaveAttribute('tabindex');
    expect(rows[1]).toHaveAttribute('tabindex', '0');

    // Tab past the scrollable region to the first row.
    await user.tab();
    await user.tab();
    expect(rows[1]).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(handleRowClick).toHaveBeenLastCalledWith(testData[0], 0);

    await user.tab();
    expect(rows[2]).toHaveFocus();
    await user.keyboard(' ');
    expect(handleRowClick).toHaveBeenLastCalledWith(testData[1], 1);
    expect(handleRowClick).toHaveBeenCalledTimes(2);
  });

  it('does not make rows focusable without onRowClick', () => {
    render(<Table data={testData} columns={testColumns} />);
    const rows = screen.getAllByRole('row');
    expect(rows[1]).not.toHaveAttribute('tabindex');
  });

  it('handles row selection', async () => {
    const handleSelectionChange = vi.fn();
    const user = userEvent.setup();

    render(
      <Table
        data={testData}
        columns={testColumns}
        selectable
        selected={[]}
        onSelectionChange={handleSelectionChange}
        getRowId={(row) => String(row.id)}
      />
    );

    const checkboxes = screen.getAllByRole('checkbox');
    // checkboxes[0] is "select all", checkboxes[1] is first row
    await user.click(checkboxes[1]);

    expect(handleSelectionChange).toHaveBeenCalledWith(['1']);
  });

  it('handles select all', async () => {
    const handleSelectionChange = vi.fn();
    const user = userEvent.setup();

    render(
      <Table
        data={testData}
        columns={testColumns}
        selectable
        selected={[]}
        onSelectionChange={handleSelectionChange}
        getRowId={(row) => String(row.id)}
      />
    );

    const selectAllCheckbox = screen.getAllByRole('checkbox')[0];
    await user.click(selectAllCheckbox);

    expect(handleSelectionChange).toHaveBeenCalledWith(['1', '2', '3']);
  });

  it('renders caption for accessibility', () => {
    render(<Table data={testData} columns={testColumns} caption="Test Table Caption" />);

    expect(screen.getByRole('table')).toHaveAttribute('aria-label', 'Test Table Caption');
  });

  it('renders custom cell content', () => {
    const columnsWithCustomCell: TableColumn<TestUser>[] = [
      {
        id: 'name',
        header: 'Name',
        accessor: 'name',
        cell: (value) => <strong>{String(value)}</strong>,
      },
      { id: 'email', header: 'Email', accessor: 'email' },
    ];

    render(<Table data={testData} columns={columnsWithCustomCell} />);

    const strongElements = screen.getAllByText(/John Doe|Jane Smith|Bob Johnson/);
    expect(strongElements[0].tagName).toBe('STRONG');
  });

  it('applies striped styling class', () => {
    const { container } = render(<Table data={testData} columns={testColumns} striped />);

    expect(container.querySelector('tbody')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    render(<Table data={testData} columns={testColumns} loading />);

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('wraps the table in a focusable, labeled scroll region', () => {
    render(<Table data={[{ id: '1', name: 'A' }]} columns={[{ id: 'name', header: 'Name', accessor: 'name' }]} caption="People" />);
    const region = screen.getByRole('region', { name: 'People' });
    expect(region).toHaveAttribute('tabindex', '0');
  });

  it('names the loading spinner and marks the region busy', () => {
    render(<Table data={testData} columns={testColumns} loading caption="People" />);
    expect(screen.getByRole('progressbar', { name: 'Loading' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'People' })).toHaveAttribute('aria-busy', 'true');
  });

  it('uses aria-label to name the region, so several tables can be told apart', () => {
    render(
      <>
        <Table data={testData} columns={testColumns} aria-label="Customers" />
        <Table data={testData} columns={testColumns} aria-label="Orders" />
      </>
    );
    expect(screen.getByRole('region', { name: 'Customers' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Orders' })).toBeInTheDocument();
    expect(screen.getByRole('table', { name: 'Orders' })).toBeInTheDocument();
  });

  it('uses aria-labelledby to name the region and the table', () => {
    render(
      <>
        <h2 id="users-heading">Users</h2>
        <Table data={testData} columns={testColumns} aria-labelledby="users-heading" />
      </>
    );
    expect(screen.getByRole('region', { name: 'Users' })).toBeInTheDocument();
    expect(screen.getByRole('table', { name: 'Users' })).toBeInTheDocument();
  });

  const firstColumn = () =>
    screen.getAllByRole('row').slice(1).map((row) => within(row).getAllByRole('cell')[0].textContent);

  it('does not fire onRowClick when a row checkbox is ticked', async () => {
    const onRowClick = vi.fn();
    render(<Table data={testData} columns={testColumns} selectable onRowClick={onRowClick} />);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select row 0' }));
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it('goes back to the last page that has rows when the data shrinks', async () => {
    const props = { columns: testColumns, pagination: true, rowsPerPage: 2, rowsPerPageOptions: [2] };
    const { rerender } = render(<Table data={testData} {...props} />);
    await userEvent.click(screen.getByRole('button', { name: /next page/i }));
    expect(screen.getByText('Bob Johnson')).toBeInTheDocument();
    rerender(<Table data={testData.slice(0, 1)} {...props} />);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('passes the index in data, not on the page, to onRowClick', async () => {
    const onRowClick = vi.fn();
    render(
      <Table
        data={testData}
        columns={testColumns}
        pagination
        rowsPerPage={2}
        rowsPerPageOptions={[2]}
        onRowClick={onRowClick}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: /next page/i }));
    await userEvent.click(screen.getByText('Bob Johnson'));
    expect(onRowClick).toHaveBeenCalledWith(testData[2], 2);
  });

  it('sorts on its own when sorting is not controlled', async () => {
    const data = [
      { name: 'b', n: 10 },
      { name: 'a', n: 9 },
      { name: 'c', n: null },
    ];
    render(
      <Table
        data={data}
        columns={[
          { id: 'name', header: 'Name', accessor: 'name' },
          { id: 'n', header: 'Count', accessor: 'n' },
        ]}
        sortable
      />
    );
    expect(firstColumn()).toEqual(['b', 'a', 'c']);
    await userEvent.click(screen.getByRole('button', { name: 'Count' }));
    expect(firstColumn()).toEqual(['a', 'b', 'c']);
    // Numbers compare as numbers, and empty cells stay last in both directions.
    await userEvent.click(screen.getByRole('button', { name: /Count/ }));
    expect(firstColumn()).toEqual(['b', 'a', 'c']);
  });

  it('leaves the row order alone when sorting is controlled', async () => {
    const onSortChange = vi.fn();
    render(<Table data={testData} columns={testColumns} sortable onSortChange={onSortChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Name' }));
    expect(onSortChange).toHaveBeenCalledWith('name', 'asc');
    expect(firstColumn()).toEqual(['John Doe', 'Jane Smith', 'Bob Johnson']);
  });

  it('keeps its own selection when selected is not passed', async () => {
    const onSelectionChange = vi.fn();
    render(
      <Table
        data={testData}
        columns={testColumns}
        selectable
        sortable
        onSelectionChange={onSelectionChange}
      />
    );
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select row 0' }));
    expect(onSelectionChange).toHaveBeenCalledWith(['0']);
    // The selection follows the row, not its position.
    await userEvent.click(screen.getByRole('button', { name: 'Name' }));
    expect(screen.getByRole('row', { name: /John Doe/ })).toHaveClass('Mui-selected');
  });
});
