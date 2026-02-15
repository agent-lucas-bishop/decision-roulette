import { WheelOption } from '../types'
import styles from './GutCheck.module.css'

interface Props {
  result: WheelOption
  onHappy: () => void
  onNotHappy: () => void
  onClose: () => void
}

export default function GutCheck({ result, onHappy, onNotHappy, onClose }: Props) {
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.resultBadge} style={{ background: result.color }}>
          {result.label}
        </div>
        <h2 className={styles.title}>The wheel has spoken.</h2>
        <p className={styles.subtitle}>
          But here's the real question…
        </p>
        <p className={styles.question}>
          Are you <em>happy</em> with this result?
        </p>
        <div className={styles.buttons}>
          <button className={styles.yesBtn} onClick={onHappy}>
            😊 Yes!
          </button>
          <button className={styles.noBtn} onClick={onNotHappy}>
            😕 Not really…
          </button>
        </div>
        <p className={styles.hint}>
          Your gut reaction reveals your true preference.
        </p>
      </div>
    </div>
  )
}
