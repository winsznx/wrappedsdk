export interface WrappedSDKConfig {
  readonly contractAddress: string;
  readonly contractName: string;
  readonly network: 'mainnet' | 'testnet';
  readonly hiroApiBase?: string;
}

export interface WrappedUserStats {
  readonly address: string;
  readonly totalTransactions: number;
  readonly contractCallCount: number;
  readonly tokenTransferCount: number;
  readonly totalFeesPaid: number;
  readonly favoriteContract: string | null;
  readonly firstTransactionDate: string | null;
  readonly successRate: number;
}

export interface LiveMetrics extends WrappedUserStats {
  readonly fetchedAt: string;
  readonly elapsedSinceFirst: string | null;
  readonly blockEstimate: number;
}

export interface RawTransaction {
  readonly tx_id: string;
  readonly tx_type: string;
  readonly tx_status: 'success' | 'abort_by_response' | 'abort_by_post_condition' | 'pending';
  readonly fee_rate: string;
  readonly sender_address: string;
  readonly block_height: number;
  readonly burn_block_time: number;
  readonly contract_call?: {
    readonly contract_id: string;
    readonly function_name: string;
  };
  readonly token_transfer?: {
    readonly recipient_address: string;
    readonly amount: string;
  };
}

export interface HiroTransactionResponse {
  readonly limit: number;
  readonly offset: number;
  readonly total: number;
  readonly results: Array<{ readonly tx: RawTransaction }>;
}
