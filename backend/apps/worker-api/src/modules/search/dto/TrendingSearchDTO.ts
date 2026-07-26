/**
 * Models trending searches with absolute popularity metrics.
 */
export class TrendingSearchDTO {
  public query!: string;
  public score!: number;
  public relativeGrowthPercentage?: number;
}
