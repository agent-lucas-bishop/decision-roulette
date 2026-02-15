import { SavedWheel, SpinRecord } from './types'

const WHEELS_KEY = 'dr_wheels'
const HISTORY_KEY = 'dr_history'

export function loadWheels(): SavedWheel[] {
  try {
    return JSON.parse(localStorage.getItem(WHEELS_KEY) || '[]')
  } catch { return [] }
}

export function saveWheels(wheels: SavedWheel[]) {
  localStorage.setItem(WHEELS_KEY, JSON.stringify(wheels))
}

export function loadHistory(): SpinRecord[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
  } catch { return [] }
}

export function addHistory(record: SpinRecord) {
  const h = loadHistory()
  h.unshift(record)
  if (h.length > 100) h.length = 100
  localStorage.setItem(HISTORY_KEY, JSON.stringify(h))
}
