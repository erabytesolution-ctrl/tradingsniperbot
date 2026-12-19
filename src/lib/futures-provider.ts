export type FuturesExecutionMode = "APPROVAL_ONLY" | "TESTNET_APPROVAL_ONLY";
export type FuturesPositionStatus = "PENDING_APPROVAL" | "TESTNET_OPEN" | "CLOSED";

export interface FuturesApprovalRequest {
  id: string;
  symbol: string;
  side: "LONG" | "SHORT";
  entryPrice: number;
  marginSol: number;
  leverage: number;
  status: FuturesPositionStatus;
  executionMode: FuturesExecutionMode;
  createdAt: number;
}

export interface TestnetExecutionAdapter {
  readonly executionMode: "TESTNET_APPROVAL_ONLY";
  approve(request: FuturesApprovalRequest): Promise<FuturesApprovalRequest>;
  close(request: FuturesApprovalRequest): Promise<FuturesApprovalRequest>;
}

export const testnetExecutionAdapter: TestnetExecutionAdapter = {
  executionMode: "TESTNET_APPROVAL_ONLY",
  async approve(request) {
    return {
      ...request,
      status: "TESTNET_OPEN",
      executionMode: "TESTNET_APPROVAL_ONLY",
    };
  },
  async close(request) {
    return {
      ...request,
      status: "CLOSED",
      executionMode: "TESTNET_APPROVAL_ONLY",
    };
  },
};
