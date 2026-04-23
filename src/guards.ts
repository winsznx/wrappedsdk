import type { RawTransaction } from './types';

export function isContractCall(tx: RawTransaction): tx is RawTransaction & {
  readonly contract_call: NonNullable<RawTransaction['contract_call']>;
} {
  return tx.tx_type === 'contract_call' && tx.contract_call != null;
}

export function isTokenTransfer(tx: RawTransaction): tx is RawTransaction & {
  readonly token_transfer: NonNullable<RawTransaction['token_transfer']>;
} {
  return tx.tx_type === 'token_transfer' && tx.token_transfer != null;
}

export function isSuccessful(tx: RawTransaction): boolean {
  return tx.tx_status === 'success';
}
