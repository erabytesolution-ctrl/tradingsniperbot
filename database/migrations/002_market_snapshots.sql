CREATE TABLE IF NOT EXISTS market_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  symbol TEXT NOT NULL,
  price_usd NUMERIC(30, 12) NOT NULL CHECK (price_usd >= 0),
  change_24h NUMERIC(12, 6),
  source TEXT NOT NULL DEFAULT 'coingecko',
  captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_market_snapshots_symbol_captured
  ON market_snapshots(symbol, captured_at DESC);
