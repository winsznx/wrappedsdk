import type { RawTransaction, WrappedUserStats } from './types';
import { isContractCall, isSuccessful } from './guards';
import { microToSTX } from './utils';

export function parseUserStats(address: string, txs: RawTransaction[]): WrappedUserStats {
  if (txs.length === 0) {
    return {
      address, totalTransactions: 0, contractCallCount: 0,
      tokenTransferCount: 0, totalFeesPaid: 0, favoriteContract: null,
      firstTransactionDate: null, successRate: 100,
    };
  }

  const contractCounts = new Map<string, number>();
  let contractCallCount = 0;
  let tokenTransferCount = 0;
  let totalFeesPaid = 0;
  let successCount = 0;
  let earliestTime: number | null = null;

  for (const tx of txs) {
    const fee = microToSTX(tx.fee_rate);
    totalFeesPaid = parseFloat((totalFeesPaid + fee).toFixed(6));

    if (isSuccessful(tx)) successCount++;

    if (isContractCall(tx)) {
      contractCallCount++;
      const id = tx.contract_call.contract_id;
      contractCounts.set(id, (contractCounts.get(id) ?? 0) + 1);
    }

    if (tx.tx_type === 'token_transfer') tokenTransferCount++;

    const t = tx.burn_block_time;
    if (t && (earliestTime === null || t < earliestTime)) earliestTime = t;
  }

  let favoriteContract: string | null = null;
  let maxCount = 0;
  for (const [id, count] of contractCounts) {
    if (count > maxCount) { maxCount = count; favoriteContract = id; }
  }

  return {
    address,
    totalTransactions: txs.length,
    contractCallCount,
    tokenTransferCount,
    totalFeesPaid,
    favoriteContract,
    firstTransactionDate: earliestTime ? new Date(earliestTime * 1000).toISOString() : null,
    successRate: parseFloat(((successCount / txs.length) * 100).toFixed(2)),
  };
}
