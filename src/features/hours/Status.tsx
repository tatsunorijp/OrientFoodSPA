import { useEffect, useState } from 'react'
import { copy } from '../../data/copy'
import { isOpen } from './hours'
import styles from './Status.module.css'
export function Status({ warningOnly = false }: { warningOnly?: boolean }) {
  const [open, setOpen] = useState(() => isOpen(new Date()))
  useEffect(() => {
    const refresh = () => setOpen(isOpen(new Date()))
    const timer = setInterval(refresh, 15000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  if (warningOnly && open) return null
  return (
    <span className={warningOnly ? styles.warning : styles.status} data-open={open} role="status">
      {open ? copy.openNow : copy.closedNow}
    </span>
  )
}
