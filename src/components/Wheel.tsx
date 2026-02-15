import { useRef, useEffect, useCallback, useState } from 'react'
import { WheelOption } from '../types'
import { playTick } from '../sound'
import styles from './Wheel.module.css'

interface Props {
  options: WheelOption[]
  onResult: (option: WheelOption, index: number) => void
  spinning: boolean
  setSpinning: (s: boolean) => void
}

export default function Wheel({ options, onResult, spinning, setSpinning }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const angleRef = useRef(0)
  const velocityRef = useRef(0)
  const animRef = useRef(0)
  const lastSegRef = useRef(-1)
  const [size, setSize] = useState(340)

  useEffect(() => {
    const update = () => {
      const w = Math.min(window.innerWidth - 40, 400)
      setSize(Math.max(280, w))
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const draw = useCallback((angle: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const dpr = window.devicePixelRatio || 1
    const s = size
    canvas.width = s * dpr
    canvas.height = s * dpr
    canvas.style.width = `${s}px`
    canvas.style.height = `${s}px`
    ctx.scale(dpr, dpr)

    const cx = s / 2, cy = s / 2, r = s / 2 - 12
    const n = options.length
    const arc = (Math.PI * 2) / n

    ctx.clearRect(0, 0, s, s)

    // Outer rim glow
    ctx.save()
    ctx.shadowColor = 'rgba(201,165,92,0.4)'
    ctx.shadowBlur = 20
    ctx.beginPath()
    ctx.arc(cx, cy, r + 6, 0, Math.PI * 2)
    ctx.strokeStyle = '#c9a55c'
    ctx.lineWidth = 4
    ctx.stroke()
    ctx.restore()

    // Segments
    for (let i = 0; i < n; i++) {
      const startAngle = angle + i * arc
      const endAngle = startAngle + arc

      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, r, startAngle, endAngle)
      ctx.closePath()
      ctx.fillStyle = options[i].color
      ctx.fill()

      // Segment border
      ctx.strokeStyle = 'rgba(0,0,0,0.3)'
      ctx.lineWidth = 1.5
      ctx.stroke()

      // Label
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(startAngle + arc / 2)
      ctx.textAlign = 'right'
      ctx.fillStyle = '#fff'
      ctx.font = `600 ${Math.min(14, 140 / n)}px Inter, sans-serif`
      ctx.shadowColor = 'rgba(0,0,0,0.7)'
      ctx.shadowBlur = 3
      const label = options[i].label.length > 16 ? options[i].label.slice(0, 15) + '…' : options[i].label
      ctx.fillText(label, r - 16, 5)
      ctx.restore()
    }

    // Center hub
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 22)
    grad.addColorStop(0, '#f0e6cc')
    grad.addColorStop(0.7, '#c9a55c')
    grad.addColorStop(1, '#8a7340')
    ctx.beginPath()
    ctx.arc(cx, cy, 20, 0, Math.PI * 2)
    ctx.fillStyle = grad
    ctx.fill()
    ctx.strokeStyle = '#6b5a2e'
    ctx.lineWidth = 2
    ctx.stroke()

    // Metallic rim
    ctx.beginPath()
    ctx.arc(cx, cy, r + 2, 0, Math.PI * 2)
    ctx.strokeStyle = '#c9a55c'
    ctx.lineWidth = 5
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(cx, cy, r + 5, 0, Math.PI * 2)
    ctx.strokeStyle = '#8a7340'
    ctx.lineWidth = 2
    ctx.stroke()

    // Tick marks
    for (let i = 0; i < n; i++) {
      const a = angle + i * arc
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(a)
      ctx.beginPath()
      ctx.moveTo(r - 2, 0)
      ctx.lineTo(r + 4, 0)
      ctx.strokeStyle = '#c9a55c'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.restore()
    }
  }, [options, size])

  const animate = useCallback(() => {
    const friction = 0.985
    velocityRef.current *= friction

    if (velocityRef.current < 0.0005 && spinning) {
      velocityRef.current = 0
      setSpinning(false)

      // Determine result
      const n = options.length
      const arc = (Math.PI * 2) / n
      // Pointer is at top (3π/2 or -π/2)
      let normalized = (-angleRef.current % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)
      const idx = Math.floor(normalized / arc) % n
      onResult(options[idx], idx)
      return
    }

    angleRef.current += velocityRef.current

    // Tick sound
    const n = options.length
    const arc = (Math.PI * 2) / n
    let norm = (-angleRef.current % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)
    const seg = Math.floor(norm / arc)
    if (seg !== lastSegRef.current) {
      lastSegRef.current = seg
      if (velocityRef.current > 0.01) playTick()
    }

    draw(angleRef.current)
    animRef.current = requestAnimationFrame(animate)
  }, [spinning, options, draw, onResult, setSpinning])

  useEffect(() => {
    if (spinning) {
      animRef.current = requestAnimationFrame(animate)
    }
    return () => cancelAnimationFrame(animRef.current)
  }, [spinning, animate])

  useEffect(() => {
    draw(angleRef.current)
  }, [draw])

  const spin = () => {
    if (spinning || options.length < 2) return
    // Random velocity for variety
    velocityRef.current = 0.3 + Math.random() * 0.3
    lastSegRef.current = -1
    setSpinning(true)
  }

  // Touch/drag to spin
  const touchStartRef = useRef<{ y: number; t: number } | null>(null)

  const handleTouchStart = (e: React.TouchEvent) => {
    if (spinning) return
    touchStartRef.current = { y: e.touches[0].clientY, t: Date.now() }
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (spinning || !touchStartRef.current || options.length < 2) return
    const dy = touchStartRef.current.y - e.changedTouches[0].clientY
    const dt = Date.now() - touchStartRef.current.t
    const v = Math.abs(dy) / dt
    if (v > 0.3) {
      velocityRef.current = Math.min(0.6, v * 0.3)
      lastSegRef.current = -1
      setSpinning(true)
    }
    touchStartRef.current = null
  }

  return (
    <div className={styles.container}>
      {/* Pointer */}
      <div className={styles.pointer}>▼</div>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={spin}
      />
      <button
        className={styles.spinBtn}
        onClick={spin}
        disabled={spinning || options.length < 2}
      >
        {spinning ? 'Spinning…' : options.length < 2 ? 'Add options' : 'SPIN'}
      </button>
    </div>
  )
}
