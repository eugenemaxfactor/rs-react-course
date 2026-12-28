import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router';
import { App } from './App';
import { ThemeProvider } from './сontext/ThemeProvider';

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see docs/TASK.md, Feature 8).
describe('App', () => {
  it('renders the starting heading', () => {
    render(
      <BrowserRouter>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </BrowserRouter>,
    );
    expect(screen.getByRole('heading', { name: /watch store/iu })).toBeInTheDocument();
  });
});
