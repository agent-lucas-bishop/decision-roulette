import { useState, useEffect, useCallback } from 'react'
import confetti from 'canvas-confetti'
import { inject } from '@vercel/analytics'
import Wheel from './components/Wheel'
import OptionEditor from './components/OptionEditor'
import GutCheck from './components/GutCheck'
import GutResult from './components/GutResult'
import QuickDecision from './components/QuickDecision'
import SavedWheels from './components/SavedWheels'
import History from './components/History'
import { WheelOption, SavedWheel, SpinRecord, PALETTE } from './types'
import { loadWheels, saveWheels, loadHistory, addHistory } from './storage'
import { getSharedWheel, buildShareUrl } from './sharing'
import { playWin } from './sound'
import styles from './App.module.css'

inject()

const DEFAULT_OPTIONS: WheelOption[] = [
  { label: 'Pizza', color: PALETTE[0] },
  { label: 'Sushi', color: PALETTE[1] },
  { label: 'Tacos', color: PALETTE[2] },
  { label: 'Burgers', color: PALETTE[3] },
]

export default function App() {
  const [options, setOptions] = useState<WheelOption[]>(DEFAULT_OPTIONS)
  const [wheelName, setWheelName] = useState('My Wheel')
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState<WheelOption | null>(null)
  const [showGutCheck, setShowGutCheck] = useState(false)
  const [gutResult, setGutResult] = useState<{ happy: boolean; choice: string } | null>(null)
  const [saved, setSaved] = useState<SavedWheel[]>(loadWheels)
  const [history, setHistory] = useState<SpinRecord[]>(loadHistory)
  const [copied, setCopied] = useState(false)

  // Load shared wheel from URL
  useEffect(() => {
    const shared = getSharedWheel()
    if (shared) {
      setOptions(shared.options)
      setWheelName(shared.name)
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, [])

  const handleResult = useCallback((option: WheelOption) => {
    setResult(option)
    playWin()
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: [option.color, '#c9a55c', '#fff'],
    })
    setTimeout(() => setShowGutCheck(true), 1500)
  }, [])

  const handleHappy = () => {
    setShowGutCheck(false)
    setGutResult({ happy: true, choice: result!.label })
    const record: SpinRecord = { wheelName, result: result!.label, wasHappy: true, timestamp: Date.now() }
    addHistory(record)
    setHistory(loadHistory())
  }

  const handleNotHappy = () => {
    setShowGutCheck(false)
    setGutResult({ happy: false, choice: result!.label })
    const record: SpinRecord = { wheelName, result: result!.label, wasHappy: false, timestamp: Date.now() }
    addHistory(record)
    setHistory(loadHistory())
  }

  const handleSave = () => {
    if (options.length < 2) return
    const wheel: SavedWheel = {
      id: Date.now().toString(),
      name: wheelName,
      options: [...options],
      createdAt: Date.now(),
    }
    const next = [wheel, ...saved.filter(w => w.name !== wheelName)]
    setSaved(next)
    saveWheels(next)
  }

  const handleLoadWheel = (w: SavedWheel) => {
    setOptions(w.options)
    setWheelName(w.name)
  }

  const handleDeleteWheel = (id: string) => {
    const next = saved.filter(w => w.id !== id)
    setSaved(next)
    saveWheels(next)
  }

  const handleShare = async () => {
    const url = buildShareUrl(wheelName, options)
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      prompt('Share this URL:', url)
    }
  }

  const handleQuickDecision = (opts: WheelOption[]) => {
    setOptions(opts)
    setWheelName('Quick Decision')
  }

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.logo}>Decision Roulette</h1>
        <p className={styles.tagline}>Can't decide? Let fate reveal what you really want.</p>
      </header>

      <main className={styles.main}>
        <Wheel
          options={options}
          onResult={handleResult}
          spinning={spinning}
          setSpinning={setSpinning}
        />

        <section className={styles.controls}>
          <div className={styles.nameRow}>
            <input
              className={styles.nameInput}
              value={wheelName}
              onChange={e => setWheelName(e.target.value)}
              placeholder="Wheel name"
            />
            <button className={styles.saveBtn} onClick={handleSave} disabled={options.length < 2}>
              💾 Save
            </button>
            <button className={styles.shareBtn} onClick={handleShare} disabled={options.length < 2}>
              {copied ? '✓ Copied!' : '🔗 Share'}
            </button>
          </div>

          <OptionEditor options={options} onChange={setOptions} />
        </section>

        <section className={styles.section}>
          <QuickDecision onGo={handleQuickDecision} />
        </section>

        <section className={styles.section}>
          <SavedWheels wheels={saved} onLoad={handleLoadWheel} onDelete={handleDeleteWheel} />
        </section>

        <section className={styles.section}>
          <History records={history} />
        </section>
      </main>

      <footer className={styles.footer}>
        <p>The wheel decides. Your gut reveals. ✨</p>
      </footer>

      {showGutCheck && result && (
        <GutCheck
          result={result}
          onHappy={handleHappy}
          onNotHappy={handleNotHappy}
          onClose={() => setShowGutCheck(false)}
        />
      )}

      {gutResult && (
        <GutResult
          happy={gutResult.happy}
          choice={gutResult.choice}
          onDone={() => { setGutResult(null); setResult(null) }}
        />
      )}
    </div>
  )
}
