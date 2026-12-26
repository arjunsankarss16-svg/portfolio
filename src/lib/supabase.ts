import { createClient } from '@supabase/supabase-js'

// Public project address and publishable key: both are meant to be in the browser.
// Row Level Security on the `reviews` table decides who can read and change what.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL || 'https://wrooogxqdebehzhotoii.supabase.co',
  import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_fFbzsEy8SgTCyTLg_fPREQ_FRQCpk6p'
)

export type Review = {
  id: string; created_at: string; name: string; company: string | null; role: string | null
  plugin: string | null; rating: number; body: string; status: 'pending' | 'approved' | 'hidden'; featured: boolean
}
