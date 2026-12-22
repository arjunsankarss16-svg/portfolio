import type { ModelSet } from '../components/useConfig'

// KTU Translational Research Centre models translated in APS (same app as the KTU dashboard).
// URNs are not secret: a viewer still needs a viewables:read token.
const BUCKET = 'dXJuOmFkc2sub2JqZWN0czpvcy5vYmplY3Q6MW93M2V3aHMxaHlhenBlenVsa2I2eWZvbGw0bDgzOWtmM2Q0aWk5anpweW52cW9hLWJhc2ljLWFwcC9'
export const staticModels: Record<string, ModelSet> = {
  ktu: {
    layers: [
      { id: 'arch', label: 'Architecture', urn: BUCKET + 'Qcm9qZWN0MS5ydnQ' },
      { id: 'struct', label: 'Structure', urn: BUCKET + 'TdHIucnZ0' },
      { id: 'mep', label: 'MEP', urn: BUCKET + 'NRVAucnZ0' }
    ],
    sensorDbIds: {}
  }
}
