import { NavLink, Outlet } from 'react-router';

export default function RootLayout() {
  return (
    <>
      <header>
        <h1>Character Catalog</h1>
      </header>

      <nav aria-label="Main navigation">
        <NavLink to="/characters">Characters</NavLink>
        <NavLink to="/about">About</NavLink>
      </nav>

      <Outlet />
    </>
  );
}
