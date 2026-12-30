import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('shows a heading, description and action, and hides the icon from screen readers', () => {
    render(
      <EmptyState
        icon={<svg data-testid="icon" />}
        title="No invoices yet"
        titleComponent="h2"
        description="They show up here once you send one."
        action={<button>New invoice</button>}
      />
    );
    expect(screen.getByRole('heading', { level: 2, name: 'No invoices yet' })).toBeInTheDocument();
    expect(screen.getByText(/once you send one/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'New invoice' })).toBeInTheDocument();
    expect(screen.getByTestId('icon').closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
