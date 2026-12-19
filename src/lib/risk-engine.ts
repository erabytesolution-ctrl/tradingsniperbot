export type RiskMode = "Conservative" | "Balanced" | "Degen";
export type FuturesSide = "LONG" | "SHORT";

export interface FuturesRiskInput {
  riskMode: RiskMode;
  confidence: number;
  leverage: number;
  marginSol: number;
  side: FuturesSide;
  takeProfitPercent: number;
  stopLossPercent: number;
}

export interface FuturesRiskDecision {
  approved: boolean;
  reason: string;
  effectiveLeverage: number;
  effectiveMarginSol: number;
  effectiveTakeProfitPercent: number;
  effectiveStopLossPercent: number;
}

export function evaluateFuturesRisk(input: FuturesRiskInput): FuturesRiskDecision {
  const limits: Record<RiskMode, { maxLeverage: number; minConfidence: number; maxMarginSol: number }> = {
    Conservative: { maxLeverage: 3, minConfidence: 85, maxMarginSol: 1 },
    Balanced: { maxLeverage: 5, minConfidence: 78, maxMarginSol: 2 },
    Degen: { maxLeverage: 10, minConfidence: 75, maxMarginSol: 3 },
  };
  const limit = limits[input.riskMode];

  if (!Number.isFinite(input.marginSol) || input.marginSol <= 0) {
    return { approved: false, reason: "Margin SOL is invalid", effectiveLeverage: 1, effectiveMarginSol: 0, effectiveTakeProfitPercent: 0, effectiveStopLossPercent: 0 };
  }
  if (input.marginSol > limit.maxMarginSol) {
    return { approved: false, reason: `${input.riskMode} mode allows a maximum ${limit.maxMarginSol} SOL margin`, effectiveLeverage: 1, effectiveMarginSol: 0, effectiveTakeProfitPercent: 0, effectiveStopLossPercent: 0 };
  }
  if (input.confidence < limit.minConfidence) {
    return { approved: false, reason: `Confidence is below the ${limit.minConfidence}% ${input.riskMode} threshold`, effectiveLeverage: 1, effectiveMarginSol: 0, effectiveTakeProfitPercent: 0, effectiveStopLossPercent: 0 };
  }
  if (input.leverage > limit.maxLeverage) {
    return { approved: false, reason: `${input.riskMode} mode allows leverage up to ${limit.maxLeverage}×`, effectiveLeverage: limit.maxLeverage, effectiveMarginSol: input.marginSol, effectiveTakeProfitPercent: input.takeProfitPercent, effectiveStopLossPercent: input.stopLossPercent };
  }
  if (input.stopLossPercent <= 0 || input.stopLossPercent > 25) {
    return { approved: false, reason: "Stop loss must be between 0.01% and 25%", effectiveLeverage: input.leverage, effectiveMarginSol: input.marginSol, effectiveTakeProfitPercent: input.takeProfitPercent, effectiveStopLossPercent: 0 };
  }

  return {
    approved: true,
    reason: `${input.side} meets ${input.riskMode} risk limits`,
    effectiveLeverage: input.leverage,
    effectiveMarginSol: input.marginSol,
    effectiveTakeProfitPercent: input.takeProfitPercent,
    effectiveStopLossPercent: input.stopLossPercent,
  };
}
