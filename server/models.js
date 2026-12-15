// Translated APS models. URNs are not secret: a viewer still needs a token from /api/token.
// Override any of them with env vars if the models are re-uploaded.
const BUCKET = 'dXJuOmFkc2sub2JqZWN0czpvcy5vYmplY3Q6MW93M2V3aHMxaHlhenBlenVsa2I2eWZvbGw0bDgzOWtmM2Q0aWk5anpweW52cW9hLWJhc2ljLWFwcC9'
export const models = {
  ktu: {
    layers: [
      { id: 'arch', label: 'Architecture', urn: process.env.APS_URN_KTU_ARCH || BUCKET + 'Qcm9qZWN0MS5ydnQ' },
      { id: 'struct', label: 'Structure', urn: process.env.APS_URN_KTU_STRUCT || BUCKET + 'TdHIucnZ0' },
      { id: 'mep', label: 'MEP', urn: process.env.APS_URN_KTU_MEP || BUCKET + 'NRVAucnZ0' }
    ],
    // Revit dbIds (in the MEP model) that the twin page colours by sensor health.
    sensorDbIds: {}
  }
}
