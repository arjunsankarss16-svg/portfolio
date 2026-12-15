import { useEffect, useState } from 'react'
import { API } from '../api'

export type Layer = { id: string; label: string; urn: string }
export type ModelSet = { layers: Layer[]; sensorDbIds: Record<string, number> }
type Config = { aps: boolean; models: Record<string, ModelSet> }

let pending: Promise<Config> | null = null
const offline: Config = { aps: false, models: {} }

export function loadConfig() {
  pending ??= fetch(`${API}/api/config`)
    .then(r => (r.ok ? r.json() : offline))
    .catch(() => offline)
  return pending
}

export function useConfig() {
  const [cfg, setCfg] = useState<Config | null>(null)
  useEffect(() => { loadConfig().then(setCfg) }, [])
  return cfg
}
