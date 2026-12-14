import type { SubnetResult } from './subnet'
import { calculateSubnet } from './subnet'

export interface HistoryEntry {
  id: string
  timestamp: number
  result: SubnetResult
}

const KEY = 'netcalc-history-v1'
const SCHEMA_VERSION = 1
const DEFAULT_MAX_ENTRIES = 100

interface HistoryStorage {
  version: number
  entries: HistoryEntry[]
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<HistoryEntry>
  if (typeof candidate.id !== 'string' || typeof candidate.timestamp !== 'number' || !candidate.result) return false
  if (!Number.isFinite(candidate.timestamp)) return false
  const result = candidate.result
  const recalculated = calculateSubnet(result.ipAddress, result.cidrPrefix)
  if (!recalculated.ok) return false
  return Object.entries(recalculated.data).every(([key, expected]) =>
    Object.prototype.hasOwnProperty.call(result, key) &&
    result[key as keyof SubnetResult] === expected,
  )
}

export function loadHistory(): HistoryEntry[] {
  try {
    const value = localStorage.getItem(KEY)
    if (!value) return []
    const parsed: unknown = JSON.parse(value)
    const entries = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && 'entries' in parsed
        ? (parsed as Partial<HistoryStorage>).entries
        : []
    if (!Array.isArray(entries)) return []
    return entries.filter(isHistoryEntry).slice(0, DEFAULT_MAX_ENTRIES)
  } catch {
    return []
  }
}

export function saveHistory(entries: HistoryEntry[]) {
  const storage: HistoryStorage = {
    version: SCHEMA_VERSION,
    entries: entries.filter(isHistoryEntry).slice(0, DEFAULT_MAX_ENTRIES),
  }
  localStorage.setItem(KEY, JSON.stringify(storage))
}

export function addHistory(result: SubnetResult): HistoryEntry[] {
  const entries = loadHistory()
  const existing = entries.filter((entry) =>
    entry.result.ipAddress !== result.ipAddress || entry.result.cidrPrefix !== result.cidrPrefix,
  )
  const entry: HistoryEntry = {
    id: `${result.ipAddress}-${result.cidrPrefix}-${Date.now()}`,
    timestamp: Date.now(),
    result,
  }
  const next = [entry, ...existing].slice(0, DEFAULT_MAX_ENTRIES)
  saveHistory(next)
  return next
}
