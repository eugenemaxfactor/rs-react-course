import { useTheme } from '../../../hooks/useTheme';
import styles from './ThemeSwitcher.module.css';
import moonIcon from '../../../../images/moon.svg';
import sunIcon from '../../../../images/sun.svg';

export function ThemeSwitcher() {
  const { theme, toggleTheme } = useTheme();
  const label = theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode';

  return (
    <button
      className={styles.button}
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
    >
      <img
        className={styles.icon}
        src={theme === 'light' ? moonIcon : sunIcon}
        alt=""
        width={20}
        height={20}
      />
    </button>
  );
}
