import styles from './GutResult.module.css'

interface Props {
  happy: boolean
  choice: string
  onDone: () => void
}

export default function GutResult({ happy, choice, onDone }: Props) {
  return (
    <div className={styles.overlay} onClick={onDone}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        {happy ? (
          <>
            <div className={styles.emoji}>🎉</div>
            <h2 className={styles.title}>Perfect!</h2>
            <p className={styles.message}>
              The universe agrees with your heart.<br/>
              Go with <strong>{choice}</strong> — no regrets.
            </p>
          </>
        ) : (
          <>
            <div className={styles.emoji}>💡</div>
            <h2 className={styles.titleInsight}>Interesting…</h2>
            <p className={styles.message}>
              That disappointment just told you everything.<br/>
              You didn't need the wheel — you already knew.
            </p>
            <p className={styles.wisdom}>
              Go with what your gut is telling you.
              The wheel's job was to help you feel it.
            </p>
          </>
        )}
        <button className={styles.doneBtn} onClick={onDone}>
          Got it ✨
        </button>
      </div>
    </div>
  )
}
