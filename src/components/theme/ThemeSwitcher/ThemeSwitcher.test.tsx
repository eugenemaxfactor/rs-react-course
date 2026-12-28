import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ThemeProvider } from '../../../сontext/ThemeProvider';
import { ThemeSwitcher } from './ThemeSwitcher';

afterEach(() => {
  document.documentElement.removeAttribute('data-theme');
});

describe('ThemeSwitcher', () => {
  it('switches the theme and updates the accessible label and icon', () => {
    render(
      <ThemeProvider>
        <ThemeSwitcher />
      </ThemeProvider>,
    );

    const switchButton = screen.getByRole('button', { name: 'Switch to dark mode' });
    const icon = switchButton.querySelector('img');

    expect(switchButton).toHaveAttribute('title', 'Switch to dark mode');
    expect(icon).not.toBeNull();
    const initialIconSource = icon?.getAttribute('src');
    expect(initialIconSource).toBeTruthy();

    fireEvent.click(switchButton);

    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toHaveAttribute(
      'title',
      'Switch to light mode',
    );
    expect(icon?.getAttribute('src')).not.toBe(initialIconSource);
  });
});
