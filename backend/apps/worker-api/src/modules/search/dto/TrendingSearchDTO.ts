/**
 * Models trending searches with absolute popularity metrics.
 * 
 * TODO: Hook to background analytics summarizer job in Sprint 2.
 */
export class TrendingSearchDTO {
  public query!: string;
  public score!: number;
  public relativeGrowthPercentage?: number;
}
