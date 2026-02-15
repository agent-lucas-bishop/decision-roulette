import { SpinRecord } from '../types'
import styles from './History.module.css'

interface Props {
  records: SpinRecord[]
}

export default function History({ records }: Props) {
  if (records.length === 0) return null

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>📜 Spin History</h3>
      <div className={styles.list}>
        {records.slice(0, 20).map((r, i) => (
          <div key={i} className={styles.item}>
            <span className={styles.result}>{r.result}</span>
            <span className={styles.wheel}>{r.wheelName}</span>
            <span className={styles.reaction}>
              {r.wasHappy === true ? '😊' : r.wasHappy === false ? '💡' : '—'}
            </span>
            <span className={styles.time}>
              {new Date(r.timestamp).toLocaleDateString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
