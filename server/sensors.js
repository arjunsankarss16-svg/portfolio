// Simulated IoT stream for the twin demo. Mirrors the KTU dashboard's assets.
const assets = [
  { id: 'CH-KTU-01', name: 'Chiller', zone: 'Plant room', base: 7 },
  { id: 'AHU-KTU-01', name: 'Air handling unit', zone: 'Main', base: 14 },
  { id: 'FCU-LAB1', name: 'Fan coil unit', zone: 'Lab 1', base: 16 },
  { id: 'FCU-LAB2', name: 'Fan coil unit', zone: 'Lab 2', base: 16 },
  { id: 'FCU-ADM', name: 'Fan coil unit', zone: 'Admin', base: 17 }
]
let t = 0
export function readings() {
  t += 1
  return assets.map((a, i) => {
    const drift = Math.sin((t + i * 7) / 9) * 1.2
    const fault = i === 2 && Math.sin(t / 23) > 0.6
    const health = Math.round(Math.max(40, 96 - (fault ? 38 : 0) - Math.abs(drift) * 3))
    return {
      ...a,
      supply: +(a.base + drift + (fault ? 3.5 : 0)).toFixed(1),
      humidity: Math.round(52 + Math.cos((t + i) / 6) * 6),
      airflow: Math.round(820 + Math.sin((t + i * 3) / 5) * 60 - (fault ? 180 : 0)),
      health,
      status: health > 80 ? 'Normal' : health > 60 ? 'Watch' : 'Fault predicted'
    }
  })
}
