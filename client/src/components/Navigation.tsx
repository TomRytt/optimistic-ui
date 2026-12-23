import { Link, useLocation } from 'react-router-dom';
import styles from '../styles/navigation.module.css';

const slideUrls: Record<string, string> = {
  '/demo1':
    'https://docs.google.com/presentation/d/1xK9X4cX2GpJ6WbZvNkym-p-BZ5EpxoCdSWKsZUycXf4/edit?slide=id.h1d981fd37db65983_2_0#slide=id.h1d981fd37db65983_2_0',
  '/demo2':
    'https://docs.google.com/presentation/d/1xK9X4cX2GpJ6WbZvNkym-p-BZ5EpxoCdSWKsZUycXf4/edit?slide=id.h1d981fd37db65983_2_6#slide=id.h1d981fd37db65983_2_6',
  '/demo3':
    'https://docs.google.com/presentation/d/1xK9X4cX2GpJ6WbZvNkym-p-BZ5EpxoCdSWKsZUycXf4/edit?slide=id.h1d981fd37db65983_2_14#slide=id.h1d981fd37db65983_2_14',
};

export function Navigation() {
  const { pathname } = useLocation();

  return (
    <nav className={styles.nav}>
      <Link to="/demo1" className={styles.navLink}>
        Demo 1
      </Link>
      <Link to="/demo2" className={styles.navLink}>
        Demo 2
      </Link>
      <Link to="/demo3" className={styles.navLink}>
        Demo 3
      </Link>
      {/* <Link to="/demo4" className={styles.navLink}>
        Demo 4
      </Link> */}
      <a
        href={slideUrls[pathname] ?? slideUrls['/demo1']}
        className={styles.slidesLink}
        target="lecture-slides"
      >
        Back to slides
      </a>
    </nav>
  );
}
