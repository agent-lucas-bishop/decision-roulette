import { useState } from 'react'
import { PALETTE } from '../types'
import styles from './QuickDecision.module.css'

interface Props {
  onGo: (options: { label: string; color: string }[]) => void
}

export default function QuickDecision({ onGo }: Props) {
  const [a, setA] = useState('')
  const [b, setB] = useState('')

  const go = () => {
    if (a.trim() && b.trim()) {
      onGo([
        { label: a.trim(), color: PALETTE[0] },
        { label: b.trim(), color: PALETTE[1] },
      ])
    }
  }

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>⚡ Quick Decision</h3>
      <div className={styles.row}>
        <input
          className={styles.input}
          value={a}
          onChange={e => setA(e.target.value)}
          placeholder="Option A"
          onKeyDown={e => e.key === 'Enter' && go()}
        />
        <span className={styles.vs}>vs</span>
        <input
          className={styles.input}
          value={b}
          onChange={e => setB(e.target.value)}
          placeholder="Option B"
          onKeyDown={e => e.key === 'Enter' && go()}
        />
        <button className={styles.goBtn} onClick={go} disabled={!a.trim() || !b.trim()}>
          GO
        </button>
      </div>
    </div>
  )
}
