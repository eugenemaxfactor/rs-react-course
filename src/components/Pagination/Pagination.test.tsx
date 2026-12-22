import { render, screen } from '@testing-library/react';
import Pagination from './Pagination';
import userEvent from '@testing-library/user-event';

describe('Pagination', () => {
  it('disables Previous and enables Next on the first page', () => {
    const onPageChange = vi.fn();

    render(<Pagination page={1} totalPages={10} onPageChange={onPageChange} />);

    expect(screen.getByText('Page 1 of 10')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /previous/iu })).toBeDisabled();
    expect(screen.getByRole('button', { name: /next/iu })).not.toBeDisabled();
  });

  it('enables Previous and disables Next on the last page', () => {
    const onPageChange = vi.fn();

    render(<Pagination page={10} totalPages={10} onPageChange={onPageChange} />);

    expect(screen.getByText('Page 10 of 10')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /previous/iu })).not.toBeDisabled();
    expect(screen.getByRole('button', { name: /next/iu })).toBeDisabled();
  });

  it('calls onPageChange when Next is clicked', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination page={1} totalPages={10} onPageChange={onPageChange} />);
    await user.click(screen.getByRole('button', { name: /next/iu }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('calls onPageChange when Previous is clicked', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination page={5} totalPages={10} onPageChange={onPageChange} />);
    await user.click(screen.getByRole('button', { name: /previous/iu }));
    expect(onPageChange).toHaveBeenCalledWith(4);
  });
});
