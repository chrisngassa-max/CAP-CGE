BEGIN;
CREATE TABLE IF NOT EXISTS app_accounts(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),auth_user_id text UNIQUE NOT NULL,display_name text NOT NULL DEFAULT 'Étudiant',role text NOT NULL DEFAULT 'student' CHECK(role IN ('student','admin')),active boolean NOT NULL DEFAULT true,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS app_kv(key text PRIMARY KEY,value jsonb NOT NULL,updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS app_audit(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,account_id uuid REFERENCES app_accounts(id),action text NOT NULL,resource text,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS app_rate_limits(key text PRIMARY KEY,count int NOT NULL,window_start timestamptz NOT NULL);
CREATE INDEX IF NOT EXISTS app_audit_created ON app_audit(created_at DESC);
COMMIT;
