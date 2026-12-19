CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_strategies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  market TEXT NOT NULL,
  risk_mode TEXT NOT NULL CHECK (risk_mode IN ('Conservative', 'Balanced', 'Degen')),
  confidence_threshold INTEGER NOT NULL CHECK (confidence_threshold BETWEEN 0 AND 100),
  leverage INTEGER NOT NULL CHECK (leverage BETWEEN 1 AND 20),
  margin_sol NUMERIC(20, 9) NOT NULL CHECK (margin_sol > 0),
  take_profit_percent NUMERIC(8, 3) NOT NULL,
  stop_loss_percent NUMERIC(8, 3) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trading_signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  strategy_id UUID NOT NULL REFERENCES ai_strategies(id) ON DELETE CASCADE,
  symbol TEXT NOT NULL,
  side TEXT NOT NULL CHECK (side IN ('LONG', 'SHORT')),
  confidence INTEGER NOT NULL CHECK (confidence BETWEEN 0 AND 100),
  reason TEXT NOT NULL,
  market_price NUMERIC(30, 12) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS futures_positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  strategy_id UUID NOT NULL REFERENCES ai_strategies(id) ON DELETE CASCADE,
  symbol TEXT NOT NULL,
  side TEXT NOT NULL CHECK (side IN ('LONG', 'SHORT')),
  entry_price NUMERIC(30, 12) NOT NULL,
  mark_price NUMERIC(30, 12),
  margin_sol NUMERIC(20, 9) NOT NULL,
  leverage INTEGER NOT NULL CHECK (leverage BETWEEN 1 AND 20),
  unrealized_pnl_sol NUMERIC(20, 9),
  status TEXT NOT NULL CHECK (status IN ('OPEN', 'CLOSING', 'CLOSED', 'LIQUIDATED')),
  opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  closed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_strategies_user_active ON ai_strategies(user_id, active);
CREATE INDEX IF NOT EXISTS idx_trading_signals_strategy_created ON trading_signals(strategy_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_futures_positions_status ON futures_positions(status, opened_at DESC);
