import type { RawTransaction, HiroTransactionResponse } from './types';
import { NetworkError } from './errors';

const LIMIT = 50;
const MAX_PAGES = 10;

export async function fetchAllTransactions(
  address: string,
  hiroApiBase: string,
  signal?: AbortSignal,
): Promise<RawTransaction[]> {
  const all: RawTransaction[] = [];

  for (let page = 0; page < MAX_PAGES; page++) {
    const offset = page * LIMIT;
    const url = `${hiroApiBase}/extended/v2/addresses/${address}/transactions?limit=${LIMIT}&offset=${offset}`;
    const res = await fetch(url, { signal });

    if (!res.ok) {
      throw new NetworkError(
        `Hiro API error ${res.status} for address ${address}`,
        res.status,
      );
    }

    const data: HiroTransactionResponse = await res.json();
    all.push(...data.results.map(r => r.tx));

    if (data.results.length < LIMIT) break;
  }

  return all;
}
