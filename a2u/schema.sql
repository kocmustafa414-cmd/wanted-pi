BEGIN;
CREATE SCHEMA IF NOT EXISTS wanted_a2u;
REVOKE ALL ON SCHEMA wanted_a2u FROM PUBLIC;
CREATE TABLE IF NOT EXISTS wanted_a2u.payouts (
  id uuid PRIMARY KEY,
  campaign text NOT NULL CHECK (campaign IN ('pilot-1','simulation-1')),
  network text NOT NULL DEFAULT 'Pi Testnet' CHECK(network='Pi Testnet'),
  slot smallint NOT NULL CHECK (slot BETWEEN 1 AND 5),
  recipient_hash char(64) NOT NULL,
  wallet_hash char(64) NOT NULL,
  amount numeric(15,7) NOT NULL DEFAULT 0.001 CHECK(amount=0.001),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN
    ('pending','approved','creating','created','submitting','submitted','completed','review','cancelled')),
  payment_id text UNIQUE, txid text UNIQUE,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (campaign,slot), UNIQUE(campaign,recipient_hash), UNIQUE(campaign,wallet_hash),
  CHECK (status NOT IN ('created','submitting','submitted','completed') OR payment_id IS NOT NULL),
  CHECK (status NOT IN ('submitted','completed') OR txid IS NOT NULL),
  CHECK (campaign <> 'pilot-1' OR status IN ('pending','cancelled'))
);
CREATE UNIQUE INDEX IF NOT EXISTS one_active ON wanted_a2u.payouts(campaign)
  WHERE status IN ('creating','created','submitting','submitted','review');
CREATE TABLE IF NOT EXISTS wanted_a2u.events (
  sequence bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  payout uuid NOT NULL REFERENCES wanted_a2u.payouts(id),
  state text NOT NULL, recorded_at timestamptz NOT NULL DEFAULT now()
);
CREATE OR REPLACE FUNCTION wanted_a2u.log_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 INSERT INTO wanted_a2u.events(payout,state) VALUES (NEW.id,NEW.status);
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS audit_payout ON wanted_a2u.payouts;
CREATE TRIGGER audit_payout AFTER INSERT OR UPDATE ON wanted_a2u.payouts
  FOR EACH ROW EXECUTE FUNCTION wanted_a2u.log_change();
REVOKE ALL ON ALL TABLES IN SCHEMA wanted_a2u FROM PUBLIC;
COMMIT;
