export function microToSTX(microSTX: string | number): number {
  const val = typeof microSTX === 'string' ? parseInt(microSTX, 10) : microSTX;
  if (isNaN(val) || !isFinite(val) || val < 0) return 0;
  return parseFloat((val / 1_000_000).toFixed(6));
}

export function formatElapsed(from: Date, to: Date = new Date()): string {
  const ms = to.getTime() - from.getTime();
  const days = Math.floor(ms / 86_400_000);
  if (days > 365) return `${Math.floor(days / 365)}y ${Math.floor((days % 365) / 30)}m`;
  if (days > 30) return `${Math.floor(days / 30)}mo ${days % 30}d`;
  if (days > 0) return `${days}d`;
  const hours = Math.floor(ms / 3_600_000);
  if (hours > 0) return `${hours}h`;
  return `${Math.floor(ms / 60_000)}m`;
}

export function estimateBlock(burnBlockTime: number): number {
  const STACKS_BLOCK_TIME_SECONDS = 10 * 60;
  const secondsSince = (Date.now() / 1000) - burnBlockTime;
  return Math.max(0, Math.floor(secondsSince / STACKS_BLOCK_TIME_SECONDS));
}
