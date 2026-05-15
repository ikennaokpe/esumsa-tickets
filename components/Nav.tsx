import Link from 'next/link'
import { useRouter } from 'next/router'
import styles from './Nav.module.css'

export default function Nav() {
  const router = useRouter()

  return (
    <nav className={styles.nav}>
      <div className={styles.brand}>
        ESUMSA <span>Dinner &amp; Awards Night</span>
      </div>
      <div className={styles.tabs}>
        <Link href="/admin" className={`${styles.tab} ${router.pathname === '/admin' ? styles.active : ''}`}>
          Admin Portal
        </Link>
        <Link href="/scan" className={`${styles.tab} ${router.pathname === '/scan' ? styles.active : ''}`}>
          Entry Scanner
        </Link>
      </div>
    </nav>
  )
}
