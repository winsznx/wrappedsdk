import { StacksMainnet, StacksTestnet } from '@stacks/network';
import {
  makeContractCall,
  broadcastTransaction,
  getAddressFromPrivateKey,
  TransactionVersion,
  AnchorMode,
  PostConditionMode,
} from '@stacks/transactions';
import type { WrappedSDKConfig, WrappedUserStats, LiveMetrics } from './types';
import { fetchAllTransactions } from './api';
import { parseUserStats } from './parser';
import { formatElapsed, estimateBlock } from './utils';
import { ContractError } from './errors';

export class WrappedClient {
  private readonly config: WrappedSDKConfig;
  private readonly hiroApiBase: string;

  constructor(config: WrappedSDKConfig) {
    this.config = config;
    this.hiroApiBase = config.hiroApiBase ??
      (config.network === 'mainnet'
        ? 'https://api.mainnet.hiro.so'
        : 'https://api.testnet.hiro.so');
  }

  private getNetwork() {
    // v6: use coreApiUrl constructor option, not .client.baseUrl
    return this.config.network === 'mainnet'
      ? new StacksMainnet({ url: this.hiroApiBase })
      : new StacksTestnet({ url: this.hiroApiBase });
  }

  async getUserStats(address: string, signal?: AbortSignal): Promise<WrappedUserStats> {
    const txs = await fetchAllTransactions(address, this.hiroApiBase, signal);
    return parseUserStats(address, txs);
  }

  async getLiveState(address: string, signal?: AbortSignal): Promise<LiveMetrics> {
    const stats = await this.getUserStats(address, signal);
    const fetchedAt = new Date().toISOString();

    let elapsedSinceFirst: string | null = null;
    let blockEstimate = 0;

    if (stats.firstTransactionDate) {
      const firstDate = new Date(stats.firstTransactionDate);
      elapsedSinceFirst = formatElapsed(firstDate);
      blockEstimate = estimateBlock(firstDate.getTime() / 1000);
    }

    return { ...stats, fetchedAt, elapsedSinceFirst, blockEstimate };
  }

  async submitAction(functionName: string, privateKey: string): Promise<string> {
    const network = this.getNetwork();
    const version = this.config.network === 'mainnet'
      ? TransactionVersion.Mainnet
      : TransactionVersion.Testnet;

    // Derive sender address for logging / future use
    const _senderAddress = getAddressFromPrivateKey(privateKey, version);

    const tx = await makeContractCall({
      contractAddress: this.config.contractAddress,
      contractName: this.config.contractName,
      functionName,
      functionArgs: [],
      senderKey: privateKey,
      network,
      anchorMode: AnchorMode.Any,
      postConditionMode: PostConditionMode.Deny,
    });

    const result = await broadcastTransaction(tx, network);
    if ('error' in result) {
      throw new ContractError(`Broadcast failed: ${result.error} — ${(result as any).reason ?? ''}`);
    }

    return result.txid;
  }
}
