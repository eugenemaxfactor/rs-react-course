import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchBar } from './SearchBar';

describe('SearchBar', () => {
  it('updates the city input when the user types', async () => {
    const user = userEvent.setup();
    render(<SearchBar onSearch={() => {}} />);

    const input = screen.getByPlaceholderText('Введите город');

    await user.type(input, 'Berlin');

    expect(input).toHaveValue('Berlin');
  });

  it('sends the trimmed city when the form is submitted', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    const input = screen.getByPlaceholderText('Введите город');
    await user.type(input, '  Berlin  ');
    await user.click(screen.getByRole('button', { name: 'Найти' }));

    expect(onSearch).toHaveBeenCalledWith('Berlin', 'metric');
  });

  it('sends the selected imperial units', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    await user.type(screen.getByPlaceholderText('Введите город'), 'New York');
    await user.selectOptions(screen.getByRole('combobox'), 'imperial');
    await user.click(screen.getByRole('button', { name: 'Найти' }));

    expect(onSearch).toHaveBeenCalledWith('New York', 'imperial');
  });
});
