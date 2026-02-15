export interface WheelOption {
  label: string
  color: string
}

export interface SavedWheel {
  id: string
  name: string
  options: WheelOption[]
  createdAt: number
}

export interface SpinRecord {
  wheelName: string
  result: string
  wasHappy: boolean | null
  timestamp: number
}

export const PALETTE = [
  '#e94560', '#0f3460', '#533483', '#2ecc71', '#e67e22',
  '#3498db', '#9b59b6', '#1abc9c', '#e74c3c', '#f39c12',
  '#2980b9', '#8e44ad', '#16a085', '#c0392b', '#d35400',
  '#27ae60', '#2c3e50', '#7f8c8d', '#f1c40f', '#1a5276',
]
