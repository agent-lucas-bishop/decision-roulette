import { useState } from 'react'
import { WheelOption, PALETTE } from '../types'
import styles from './OptionEditor.module.css'

interface Props {
  options: WheelOption[]
  onChange: (options: WheelOption[]) => void
}

export default function OptionEditor({ options, onChange }: Props) {
  const [input, setInput] = useState('')

  const add = () => {
    const label = input.trim()
    if (!label || options.length >= 20) return
    onChange([...options, { label, color: PALETTE[options.length % PALETTE.length] }])
    setInput('')
  }

  const remove = (i: number) => {
    onChange(options.filter((_, idx) => idx !== i))
  }

  const updateLabel = (i: number, label: string) => {
    const next = [...options]
    next[i] = { ...next[i], label }
    onChange(next)
  }

  return (
    <div className={styles.editor}>
      <div className={styles.inputRow}>
        <input
          className={styles.input}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && add()}
          placeholder="Add an option…"
          maxLength={40}
        />
        <button className={styles.addBtn} onClick={add} disabled={!input.trim() || options.length >= 20}>
          +
        </button>
      </div>
      <div className={styles.list}>
        {options.map((opt, i) => (
          <div key={i} className={styles.item}>
            <span className={styles.dot} style={{ background: opt.color }} />
            <input
              className={styles.labelInput}
              value={opt.label}
              onChange={e => updateLabel(i, e.target.value)}
              maxLength={40}
            />
            <button className={styles.removeBtn} onClick={() => remove(i)}>×</button>
          </div>
        ))}
      </div>
      {options.length >= 20 && <p className={styles.limit}>Maximum 20 options</p>}
    </div>
  )
}
