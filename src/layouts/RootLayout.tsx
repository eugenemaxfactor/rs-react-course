import { Outlet } from 'react-router';
import { Header } from '../components/navigation/Header/Header';

export function RootLayout() {
  return (
    <>
      <Header />

      <main>
        <Outlet />
      </main>
    </>
  );
}
