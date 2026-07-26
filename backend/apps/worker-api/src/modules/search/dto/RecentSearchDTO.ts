/**
 * Holds historical search queries executed by a specific authenticated user.
 */
export class RecentSearchDTO {
  public query!: string;
  public searchedAt!: string;
}
