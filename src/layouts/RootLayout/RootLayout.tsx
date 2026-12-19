import { NavLink, Outlet } from 'react-router';
import styles from './RootLayout.module.css';

export default function RootLayout() {
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <h1 className={styles.title}>Character Catalog</h1>

        <nav className={styles.navigation} aria-label="Main navigation">
          <NavLink
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.activeLink}` : styles.link
            }
            to="/characters"
          >
            Characters
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.activeLink}` : styles.link
            }
            to="/about"
          >
            About
          </NavLink>
        </nav>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
