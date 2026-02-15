import { SavedWheel } from '../types'
import styles from './SavedWheels.module.css'

interface Props {
  wheels: SavedWheel[]
  onLoad: (w: SavedWheel) => void
  onDelete: (id: string) => void
}

export default function SavedWheels({ wheels, onLoad, onDelete }: Props) {
  if (wheels.length === 0) return null

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>💾 Saved Wheels</h3>
      <div className={styles.list}>
        {wheels.map(w => (
          <div key={w.id} className={styles.item} onClick={() => onLoad(w)}>
            <div className={styles.dots}>
              {w.options.slice(0, 5).map((o, i) => (
                <span key={i} className={styles.dot} style={{ background: o.color }} />
              ))}
            </div>
            <span className={styles.name}>{w.name}</span>
            <span className={styles.count}>{w.options.length} options</span>
            <button className={styles.delBtn} onClick={e => { e.stopPropagation(); onDelete(w.id) }}>×</button>
          </div>
        ))}
      </div>
    </div>
  )
}
