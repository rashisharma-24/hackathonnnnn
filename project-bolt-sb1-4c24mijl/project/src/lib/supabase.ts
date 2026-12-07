/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export interface AuditLogRow {
  id?: string
  prompt_hash: string
  prompt_preview: string
  decision: string
  risk_score: number
  risk_level: string
  findings: Array<{ ruleId: string; category: string; description: string }>
  evasion_signals: string[]
  output_blocked: boolean
  category: string
  created_at?: string
}

export async function logTransaction(row: AuditLogRow): Promise<void> {
  const { error } = await supabase.from('audit_log').insert(row)
  if (error) throw error
}

export async function fetchRecentLogs(limit = 50): Promise<AuditLogRow[]> {
  const { data, error } = await supabase
    .from('audit_log')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return (data ?? []) as AuditLogRow[]
}
