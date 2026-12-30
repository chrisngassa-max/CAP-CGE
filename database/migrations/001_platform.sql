BEGIN;
CREATE TABLE IF NOT EXISTS app_accounts(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),auth_user_id text UNIQUE NOT NULL,display_name text NOT NULL DEFAULT 'Étudiant',role text NOT NULL DEFAULT 'student' CHECK(role IN ('student','admin')),active boolean NOT NULL DEFAULT false,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS app_kv(key text PRIMARY KEY,value jsonb NOT NULL,updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS app_audit(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,account_id uuid REFERENCES app_accounts(id),action text NOT NULL,resource text,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS app_rate_limits(key text PRIMARY KEY,count int NOT NULL,window_start timestamptz NOT NULL);
CREATE INDEX IF NOT EXISTS app_audit_created ON app_audit(created_at DESC);
CREATE TABLE IF NOT EXISTS app_business_tasks(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),title text NOT NULL CHECK(length(title) BETWEEN 1 AND 200),completed boolean NOT NULL DEFAULT false,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS app_agent_credentials(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),name text NOT NULL,secret_hash text UNIQUE NOT NULL,owner_id uuid NOT NULL REFERENCES app_accounts(id),active boolean NOT NULL DEFAULT true,expires_at timestamptz NOT NULL DEFAULT now()+interval '30 days',created_at timestamptz NOT NULL DEFAULT now());
COMMIT;
