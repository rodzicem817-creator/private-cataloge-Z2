import { createClient, SupabaseClient } from '@supabase/supabase-js'

// Check if values are configured
const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const rawKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const isConfigured = !!(rawUrl && rawKey && 
                     rawUrl !== 'your-project-url-here' &&
                     rawKey !== 'your-anon-key-here')

// Lazy client - only created when actually used
let _client: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (!_client) {
    _client = createClient(
      rawUrl || 'https://placeholder.supabase.co',
      rawKey || 'placeholder'
    )
  }
  return _client
}
