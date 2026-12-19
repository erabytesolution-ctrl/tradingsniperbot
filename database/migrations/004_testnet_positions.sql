ALTER TABLE futures_positions
  ALTER COLUMN strategy_id DROP NOT NULL;

CREATE TABLE IF NOT EXISTS futures_approval_requests (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  symbol TEXT NOT NULL,
  side TEXT NOT NULL CHECK (side IN ('LONG', 'SHORT')),
  entry_price NUMERIC(30, 12) NOT NULL,
  margin_sol NUMERIC(20, 9) NOT NULL,
  leverage INTEGER NOT NULL CHECK (leverage BETWEEN 1 AND 20),
  status TEXT NOT NULL CHECK (status IN ('PENDING_APPROVAL', 'TESTNET_OPEN', 'CLOSED', 'REJECTED')),
  execution_mode TEXT NOT NULL CHECK (execution_mode IN ('APPROVAL_ONLY', 'TESTNET_APPROVAL_ONLY')),
  approved_at TIMESTAMPTZ,
  closed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_futures_approval_requests_user_created
  ON futures_approval_requests(user_id, created_at DESC);
