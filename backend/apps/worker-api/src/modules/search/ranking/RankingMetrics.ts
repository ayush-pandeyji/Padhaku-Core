/**
 * Diagnostic metrics capturing ranking execution details.
 */
export interface RankingMetrics {
  totalItemsRanked: number;
  strategyName: string;
  version: string;
  latencyMs: number;
}
