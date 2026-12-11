import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const isSupabaseConfigured = Boolean(url && publishableKey)

// A chave pública é segura no aplicativo; nunca coloque uma service_role aqui.
export const supabase = isSupabaseConfigured
  ? createClient(url, publishableKey, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null

// O supabase-js para de renovar o login quando a página fica escondida. No app de computador ela passa a ficar
// escondida na bandeja (hooks/useEchoBackgroundRelease.ts), e as notificações dependem do login válido.
if (supabase && typeof window !== 'undefined' && window.electronAPI) {
  const { auth } = supabase
  void auth.initialize().then(() => auth.startAutoRefresh())
}
