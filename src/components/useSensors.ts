import { useEffect, useState } from 'react'
import { API } from '../api'

export type Reading = {
  id: string; name: string; zone: string
  supply: number; humidity: number; airflow: number; health: number; status: string
}

// Same simulation as server/sensors.js, used when the API is not reachable.
const assets = [
  ['CH-KTU-01', 'Chiller', 'Plant room', 7], ['AHU-KTU-01', 'Air handling unit', 'Main', 14],
  ['FCU-LAB1', 'Fan coil unit', 'Lab 1', 16], ['FCU-LAB2', 'Fan coil unit', 'Lab 2', 16],
  ['FCU-ADM', 'Fan coil unit', 'Admin', 17]
] as const
let t = 0
function simulate(): Reading[] {
  t += 1
  return assets.map(([id, name, zone, base], i) => {
    const drift = Math.sin((t + i * 7) / 9) * 1.2
    const fault = i === 2 && Math.sin(t / 23) > 0.6
    const health = Math.round(Math.max(40, 96 - (fault ? 38 : 0) - Math.abs(drift) * 3))
    return {
      id, name, zone,
      supply: +(base + drift + (fault ? 3.5 : 0)).toFixed(1),
      humidity: Math.round(52 + Math.cos((t + i) / 6) * 6),
      airflow: Math.round(820 + Math.sin((t + i * 3) / 5) * 60 - (fault ? 180 : 0)),
      health,
      status: health > 80 ? 'Normal' : health > 60 ? 'Watch' : 'Fault predicted'
    }
  })
}

export function useSensors() {
  const [data, setData] = useState<Reading[]>(() => simulate())
  const [source, setSource] = useState<'live' | 'simulated'>('simulated')
  useEffect(() => {
    let timer: number | undefined
    let es: EventSource | undefined
    const local = () => { timer = window.setInterval(() => setData(simulate()), 2000) }
    try {
      es = new EventSource(`${API}/api/sensors/stream`)
      es.onmessage = e => { setSource('live'); setData(JSON.parse(e.data)) }
      es.onerror = () => { es?.close(); if (!timer) { setSource('simulated'); local() } }
    } catch { local() }
    return () => { es?.close(); if (timer) clearInterval(timer) }
  }, [])
  return { data, source }
}

export const healthColor = (h: number) => (h > 80 ? '#1f9d6b' : h > 60 ? '#e08a00' : '#e5484d')
