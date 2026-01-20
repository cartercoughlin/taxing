import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase credentials. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export interface DonationItem {
  id: string
  user_id: string
  name: string
  category: string
  subcategory: string
  item_type_id: string
  condition: 'excellent' | 'good' | 'fair' | 'poor'
  value: number
  quantity: number
  date_added: string
  created_at?: string
}

export interface UserProfile {
  id: string
  email: string
  first_name: string
  last_name: string
}
