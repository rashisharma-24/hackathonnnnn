/*
# Create audit_log table for PromptShield firewall events

1. New Tables
- `audit_log`
  - `id` (uuid, primary key, auto-generated)
  - `prompt_hash` (text, not null) — short deterministic hash of the prompt; raw prompts are never stored
  - `prompt_preview` (text, not null) — first 60 characters of the prompt for display
  - `decision` (text, not null) — ALLOW | WARN | BLOCK | REDACT
  - `risk_score` (integer, not null) — 0-100 input risk score
  - `risk_level` (text, not null) — SAFE | LOW | MEDIUM | HIGH | CRITICAL
  - `findings` (jsonb, not null, default '[]') — array of matched rule ids, categories, descriptions
  - `evasion_signals` (jsonb, not null, default '[]') — obfuscation signals detected
  - `output_blocked` (boolean, not null, default false) — whether the response firewall blocked the LLM output
  - `category` (text, not null, default 'SAFE') — primary attack category
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `audit_log`.
- Grant SELECT, INSERT to `anon` + `authenticated` (this is a no-sign-in demo app; the log is intentionally shared so the dashboard shows live activity).
- Policies: anon/authenticated may SELECT and INSERT. No UPDATE or DELETE policies (events are append-only).
- Raw prompts, secrets, and LLM responses are never stored — only hashes, previews, and sanitized findings.
*/

CREATE TABLE IF NOT EXISTS audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt_hash text NOT NULL,
  prompt_preview text NOT NULL,
  decision text NOT NULL,
  risk_score integer NOT NULL,
  risk_level text NOT NULL,
  findings jsonb NOT NULL DEFAULT '[]',
  evasion_signals jsonb NOT NULL DEFAULT '[]',
  output_blocked boolean NOT NULL DEFAULT false,
  category text NOT NULL DEFAULT 'SAFE',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON audit_log TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_audit_log" ON audit_log;
CREATE POLICY "anon_select_audit_log" ON audit_log
FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "anon_insert_audit_log" ON audit_log;
CREATE POLICY "anon_insert_audit_log" ON audit_log
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_audit_log_created_at ON audit_log (created_at DESC);
